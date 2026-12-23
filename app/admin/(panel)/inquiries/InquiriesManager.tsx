"use client";

import { useState, useTransition } from "react";
import { telHref, whatsappLink } from "@/lib/data";
import type { AdminInquiry } from "@/lib/server/admin";
import { deleteInquiry, setInquiryStatus } from "../../_actions/content";
import { MessagePopup } from "../../_ui/MessagePopup";
import { useRunAction } from "../../_ui/Toast";
import { actionsCell, Badge, btn, btnSm, cell, DataTable, EmptyState, formatDate, row } from "../../_ui/ui";

const TOPICS: Record<string, string> = {
  product: "Product question",
  order: "Help with an order",
  custom: "Custom order",
  other: "Something else",
};

const TABS = [
  { key: "unresolved", label: "New" },
  { key: "resolved", label: "Resolved" },
  { key: "all", label: "All" },
] as const;

export default function InquiriesManager({ inquiries }: { inquiries: AdminInquiry[] }) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("unresolved");
  const list = tab === "all" ? inquiries : inquiries.filter((i) => i.status === tab);
  const count = (k: string) => (k === "all" ? inquiries.length : inquiries.filter((i) => i.status === k).length);

  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, msg: string) =>
    start(async () => void (await run(fn, msg)));

  return (
    <>
      <div role="tablist" aria-label="Inquiry status" className="-mx-1 mb-4 flex gap-1 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-muted aria-selected:border-forest aria-selected:bg-forest aria-selected:text-white"
          >
            {t.label} <span className="tabular-nums opacity-80">{count(t.key)}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState title={tab === "unresolved" ? "No new messages." : "Nothing here."}>
          Messages sent from the Contact page land here.
        </EmptyState>
      ) : (
        <DataTable
          label="Inquiries"
          minWidth="min-w-[58rem]"
          columns={[
            { label: "Customer" },
            { label: "Message" },
            { label: "Received" },
            { label: "Status" },
            { label: "Actions", actions: true },
          ]}
        >
          {list.map((m) => (
            <tr key={m.id} className={row}>
              <td className={`${cell} min-w-60 wrap-anywhere`}>
                <span className="block font-semibold">{m.name}</span>
                {m.phone && <span className="block whitespace-nowrap tabular-nums">{m.phone}</span>}
                {m.email && <span className="block break-all">{m.email}</span>}
              </td>
              <td className={`${cell} min-w-52`}>
                <MessagePopup
                  heading={TOPICS[m.topic] ?? m.topic}
                  title={TOPICS[m.topic] ?? m.topic}
                  meta={[m.name, m.phone, m.email, formatDate(m.createdAt, true)].filter(Boolean).join(" · ")}
                  text={m.message}
                  actions={
                    m.status === "unresolved" && (
                      <button type="button" disabled={pending} onClick={() => act(() => setInquiryStatus(m.id, "resolved"), "Marked resolved")} className={btn.primary}>
                        Mark resolved
                      </button>
                    )
                  }
                />
              </td>
              <td className={`${cell} whitespace-nowrap`}>{formatDate(m.createdAt)}</td>
              <td className={cell}>
                <Badge tone={m.status === "resolved" ? "green" : "amber"}>{m.status === "resolved" ? "Resolved" : "New"}</Badge>
              </td>
              <td className={actionsCell}>
                <div className="flex w-64 flex-wrap gap-2">
                  {m.phone && (
                    <>
                      <a href={telHref(m.phone)} className={btnSm.secondary}>
                        Call
                      </a>
                      <a
                        href={whatsappLink(`91${m.phone}`, `Hi ${m.name}, this is Parwaaz Leather replying to your message.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={btnSm.secondary}
                      >
                        WhatsApp
                      </a>
                    </>
                  )}
                  {m.email && (
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message to Parwaaz Leather")}`} className={btnSm.secondary}>
                      Email
                    </a>
                  )}
                  {m.status === "unresolved" ? (
                    <button type="button" disabled={pending} onClick={() => act(() => setInquiryStatus(m.id, "resolved"), "Marked resolved")} className={btnSm.primary}>
                      Mark resolved
                    </button>
                  ) : (
                    <button type="button" disabled={pending} onClick={() => act(() => setInquiryStatus(m.id, "unresolved"), "Moved back to New")} className={btnSm.secondary}>
                      Reopen
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => confirm("Delete this message?") && act(() => deleteInquiry(m.id), "Message deleted")}
                    className={btnSm.danger}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}
