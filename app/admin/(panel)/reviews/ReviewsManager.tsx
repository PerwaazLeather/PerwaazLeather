"use client";

import { useState, useTransition } from "react";
import { StarIcon } from "@/app/components/Icons";
import type { AdminReview } from "@/lib/server/admin";
import { deleteReview, setReviewFeatured, setReviewStatus } from "../../_actions/content";
import { MessagePopup } from "../../_ui/MessagePopup";
import { useRunAction } from "../../_ui/Toast";
import { actionsCell, Badge, btn, btnSm, cell, DataTable, EmptyState, formatDate, row, Toggle } from "../../_ui/ui";

const TABS = [
  { key: "pending", label: "To check" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
] as const;

export default function ReviewsManager({ reviews }: { reviews: AdminReview[] }) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("pending");
  const list = tab === "all" ? reviews : reviews.filter((r) => r.status === tab);
  const count = (k: string) => (k === "all" ? reviews.length : reviews.filter((r) => r.status === k).length);

  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, msg: string) =>
    start(async () => void (await run(fn, msg)));

  return (
    <>
      <div role="tablist" aria-label="Review status" className="-mx-1 mb-4 flex gap-1 overflow-x-auto pb-1 no-scrollbar">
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
        <EmptyState title={tab === "pending" ? "No reviews waiting. All caught up." : "No reviews here."} />
      ) : (
        <DataTable
          label="Reviews"
          minWidth="min-w-[58rem]"
          columns={[
            { label: "Review" },
            { label: "Product" },
            { label: "Customer" },
            { label: "Home page" },
            { label: "Actions", actions: true },
          ]}
        >
          {list.map((r) => (
            <tr key={r.id} className={row}>
              <td className={`${cell} min-w-60`}>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="flex gap-0.5" role="img" aria-label={`${r.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <StarIcon key={n} className={`size-4 ${n <= r.rating ? "text-[#e0a526]" : "text-[#e8dcc4]"}`} />
                    ))}
                  </span>
                  <Badge tone={r.status === "approved" ? "green" : r.status === "rejected" ? "red" : "amber"}>
                    {r.status === "pending" ? "To check" : r.status === "approved" ? "Approved" : "Rejected"}
                  </Badge>
                </div>
                <MessagePopup
                  heading={r.title}
                  title={r.title || `Review by ${r.name}`}
                  meta={[`${r.rating} out of 5 stars`, r.productName, r.name, formatDate(r.createdAt)].filter(Boolean).join(" · ")}
                  text={r.body}
                  actions={
                    <>
                      {r.status !== "approved" && (
                        <button type="button" disabled={pending} onClick={() => act(() => setReviewStatus(r.id, "approved"), "Review approved")} className={btn.primary}>
                          Approve
                        </button>
                      )}
                      {r.status !== "rejected" && (
                        <button type="button" disabled={pending} onClick={() => act(() => setReviewStatus(r.id, "rejected"), "Review rejected")} className={btn.secondary}>
                          Reject
                        </button>
                      )}
                    </>
                  }
                />
              </td>
              <td className={`${cell} min-w-32`}>
                {r.productSlug ? (
                  <a href={`/shop/${r.productSlug}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-forest underline">
                    {r.productName}
                  </a>
                ) : (
                  r.productName
                )}
              </td>
              <td className={`${cell} min-w-36 wrap-anywhere`}>
                {r.name}
                {r.verified && <span className="block text-xs text-muted">Verified buyer</span>}
                {r.contact && (
                  <span className="block text-xs text-muted">
                    {r.verified ? "Order" : "Contact:"} {r.contact}
                  </span>
                )}
                <span className="block text-xs text-muted">{formatDate(r.createdAt)}</span>
              </td>
              <td className={cell}>
                {r.status === "approved" ? (
                  <Toggle
                    hideLabel
                    checked={r.isFeatured}
                    disabled={pending}
                    onChange={(v) => act(() => setReviewFeatured(r.id, v), v ? "Shown on the home page" : "Removed from the home page")}
                    label={`Show the review by ${r.name} on the home page`}
                  />
                ) : (
                  <span className="text-xs text-muted">Approve first</span>
                )}
              </td>
              <td className={actionsCell}>
                <div className="flex gap-2">
                  {r.status !== "approved" && (
                    <button type="button" disabled={pending} onClick={() => act(() => setReviewStatus(r.id, "approved"), "Review approved")} className={btnSm.primary}>
                      Approve
                    </button>
                  )}
                  {r.status !== "rejected" && (
                    <button type="button" disabled={pending} onClick={() => act(() => setReviewStatus(r.id, "rejected"), "Review rejected")} className={btnSm.secondary}>
                      Reject
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => confirm("Delete this review for good?") && act(() => deleteReview(r.id), "Review deleted")}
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
