import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { formatINR } from "@/lib/data";
import { adminCustomerName, adminOrderCounts, adminOrders, ORDERS_PER_PAGE } from "@/lib/server/admin";
import { ORDER_STATUSES } from "@/lib/types";
import { Badge, btn, cell, DataTable, EmptyState, FilterTabs, formatDate, inputCls, orderStatusTone, PageHeader, row, Skeleton } from "../../_ui/ui";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <>
      <PageHeader title="Orders" description="Cash on Delivery and online (Razorpay) orders. Open one to update its status." />
      <Suspense fallback={<Skeleton rows={8} />}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Orders({ searchParams }: { searchParams: PageProps<"/admin/orders">["searchParams"] }) {
  const sp = await searchParams;
  const status = one(sp.status) || "all";
  const q = one(sp.q);
  // Set by the Orders button on the Customers page.
  const customer = /^[0-9a-f-]{36}$/i.test(one(sp.customer)) ? one(sp.customer) : "";
  const [{ orders, total, page }, counts, customerName] = await Promise.all([
    adminOrders({ status, q, customer, page: Math.max(1, Math.floor(Number(one(sp.page))) || 1) }),
    adminOrderCounts(customer),
    customer ? adminCustomerName(customer) : null,
  ]);
  const pages = Math.max(1, Math.ceil(total / ORDERS_PER_PAGE));

  const href = (patch: Record<string, string | number>) => {
    const p = new URLSearchParams();
    const next = { status, q, customer, page: 1, ...patch };
    if (next.status !== "all") p.set("status", String(next.status));
    if (next.q) p.set("q", String(next.q));
    if (next.customer) p.set("customer", String(next.customer));
    if (Number(next.page) > 1) p.set("page", String(next.page));
    const s = p.toString();
    return `/admin/orders${s ? `?${s}` : ""}`;
  };

  const tabs = [
    { key: "all", label: "All" },
    { key: "open", label: "To pack" },
    ...ORDER_STATUSES.map((s) => ({ key: s, label: s })),
  ].map((t) => ({
    href: href({ status: t.key }),
    label: t.label,
    count: counts[t.key as keyof typeof counts],
    active: status === t.key,
  }));

  return (
    <>
      <FilterTabs label="Order status" items={tabs} />

      {customer && (
        <p className="mb-4 flex max-w-none flex-wrap items-center gap-x-3 rounded-md border border-line bg-white px-4 py-1 text-sm">
          <span className="wrap-anywhere">
            Orders of <strong>{customerName ?? "this customer"}</strong>
          </span>
          <Link href={href({ customer: "" })} className="inline-flex min-h-11 items-center font-semibold text-forest underline">
            Show all customers
          </Link>
        </p>
      )}

      <Form action="/admin/orders" className="mb-4 flex max-w-xl gap-2">
        {status !== "all" && <input type="hidden" name="status" value={status} />}
        {customer && <input type="hidden" name="customer" value={customer} />}
        <label htmlFor="order-search" className="sr-only">
          Search orders
        </label>
        <input
          id="order-search"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Order no., name, phone, email or city"
          className={inputCls}
        />
        <button type="submit" className={btn.secondary}>
          Search
        </button>
      </Form>

      {orders.length === 0 ? (
        <EmptyState title={q ? `No orders match “${q}”.` : "No orders here yet."}>
          {q && (
            <Link href={href({ q: "" })} className="font-semibold text-forest underline">
              Clear search
            </Link>
          )}
        </EmptyState>
      ) : (
        <>
          <DataTable
            label="Orders"
            minWidth="min-w-[52rem]"
            columns={[
              { label: "Order" },
              { label: "Customer" },
              { label: "Items", align: "right" },
              { label: "Status" },
              { label: "Payment" },
              { label: "Total", align: "right" },
            ]}
          >
            {orders.map((o) => (
              <tr key={o.id} className={`relative ${row}`}>
                <td className={`${cell} whitespace-nowrap`}>
                  <Link href={`/admin/orders/${o.id}`} className="font-semibold after:absolute after:inset-0">
                    {o.orderNumber}
                  </Link>
                  <span className="block text-xs text-muted">{formatDate(o.createdAt, true)}</span>
                </td>
                <td className={`${cell} min-w-36 wrap-anywhere`}>
                  {o.customerName}
                  <span className="block text-xs text-muted">
                    {o.phone} · {o.city}
                  </span>
                </td>
                <td className={`${cell} text-right tabular-nums`}>{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                <td className={cell}>
                  <Badge tone={orderStatusTone[o.status]}>{o.status}</Badge>
                </td>
                <td className={cell}>
                  <Badge tone={o.paymentStatus === "Paid" ? "green" : o.paymentStatus === "Refunded" ? "grey" : "amber"}>
                    {o.paymentMethod === "Online" ? "Online" : "COD"} · {o.paymentStatus}
                  </Badge>
                </td>
                <td className={`${cell} whitespace-nowrap text-right font-semibold tabular-nums`}>{formatINR(o.total)}</td>
              </tr>
            ))}
          </DataTable>

          {pages > 1 && (
            <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-3">
              <p className="text-sm text-muted">
                Page {page} of {pages} · {total} orders
              </p>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link href={href({ page: page - 1 })} className={btn.secondary}>
                    Previous
                  </Link>
                )}
                {page < pages && (
                  <Link href={href({ page: page + 1 })} className={btn.secondary}>
                    Next
                  </Link>
                )}
              </div>
            </nav>
          )}
        </>
      )}
    </>
  );
}
