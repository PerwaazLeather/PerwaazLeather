"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { stockOf } from "@/lib/cart";
import { formatINR } from "@/lib/data";
import type { Category, Product } from "@/lib/types";
import { deleteProduct, setProductFlag, setProductStock } from "../../_actions/catalog";
import { useRunAction } from "../../_ui/Toast";
import { actionsCell, Badge, btnSm, cell, DataTable, EmptyState, inputCls, row, selectCls, Toggle } from "../../_ui/ui";

export default function ProductsList({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [show, setShow] = useState<"all" | "live" | "hidden" | "low">("all");

  const catName = (id: string | null) => categories.find((c) => c.id === id)?.name ?? "No category";
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = products.filter((p) => {
    if (cat !== "all" && (cat === "none" ? p.categoryId : p.categoryId !== cat)) return false;
    if (show === "live" && !p.isActive) return false;
    if (show === "hidden" && p.isActive) return false;
    if (show === "low" && stockOf(p) > p.lowStockAt) return false;
    const hay = `${p.name} ${p.code ?? ""} ${p.slug} ${catName(p.categoryId)}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });

  return (
    <>
      <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] lg:max-w-4xl">
        <div>
          <label htmlFor="p-search" className="sr-only">
            Search products
          </label>
          <input
            id="p-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="p-cat" className="sr-only">
            Category
          </label>
          <select id="p-cat" value={cat} onChange={(e) => setCat(e.target.value)} className={selectCls}>
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value="none">No category</option>
          </select>
        </div>
        <div>
          <label htmlFor="p-show" className="sr-only">
            Show
          </label>
          <select id="p-show" value={show} onChange={(e) => setShow(e.target.value as typeof show)} className={selectCls}>
            <option value="all">All products</option>
            <option value="live">Shown on the shop</option>
            <option value="hidden">Hidden</option>
            <option value="low">Low stock</option>
          </select>
        </div>
      </div>

      <p className="mb-3 text-sm text-muted" aria-live="polite">
        {list.length} of {products.length} products
      </p>

      {list.length === 0 ? (
        <EmptyState title={products.length ? "No products match." : "No products yet."}>
          {!products.length && (
            <Link href="/admin/products/new" className="font-semibold text-forest underline">
              Add your first product
            </Link>
          )}
        </EmptyState>
      ) : (
        <DataTable
          label="Products"
          minWidth="min-w-[58rem]"
          columns={[
            { label: "Product" },
            { label: "Category" },
            { label: "Price", align: "right" },
            { label: "Stock" },
            { label: "On shop" },
            { label: "Featured" },
            { label: "Actions", actions: true },
          ]}
        >
          {list.map((p) => (
            // The stock is in the key so the box shows the new number when an order changes it.
            <ProductRow key={`${p.id}:${p.stock}`} product={p} categoryName={catName(p.categoryId)} />
          ))}
        </DataTable>
      )}
    </>
  );
}

function ProductRow({ product: p, categoryName }: { product: Product; categoryName: string }) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const [stock, setStock] = useState(String(p.stock));
  const total = stockOf(p);
  const image = p.images[0] ?? p.colors.find((c) => c.images[0])?.images[0];

  const flag = (f: "is_active" | "is_featured", v: boolean, msg: string) =>
    start(async () => void (await run(() => setProductFlag(p.id, f, v), msg)));

  return (
    <tr className={row}>
      <td className={cell}>
        <div className="flex min-w-48 items-center gap-3">
          <Link href={`/admin/products/${p.id}`} tabIndex={-1} aria-hidden="true" className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#f3eee6]">
            {image && <Image src={image} alt="" fill sizes="56px" className="object-contain" />}
          </Link>
          <div className="min-w-0">
            <Link href={`/admin/products/${p.id}`} className="line-clamp-2 font-semibold hover:text-leather">
              {p.name}
            </Link>
            <div className="mt-1 flex flex-wrap gap-1 empty:hidden">
              {!p.isActive && <Badge tone="grey">Hidden</Badge>}
              {p.isNew && <Badge tone="blue">New</Badge>}
              {p.colors.length > 0 && <Badge tone="grey">{p.colors.length} colours</Badge>}
            </div>
          </div>
        </div>
      </td>
      <td className={cell}>
        {categoryName}
        {p.code && <span className="block whitespace-nowrap text-xs text-muted">Code {p.code}</span>}
      </td>
      <td className={`${cell} whitespace-nowrap text-right tabular-nums`}>
        <span className="font-semibold">{formatINR(p.price)}</span>
        {p.mrp > p.price && <span className="block text-xs text-muted line-through">{formatINR(p.mrp)}</span>}
      </td>
      <td className={cell}>
        <div className="flex flex-wrap items-center gap-2">
          {p.colors.length === 0 ? (
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                start(async () => void (await run(() => setProductStock(p.id, Number(stock)), "Stock updated")));
              }}
            >
              <label htmlFor={`stock-${p.id}`} className="sr-only">
                Stock of {p.name}
              </label>
              <input
                id={`stock-${p.id}`}
                type="number"
                min={0}
                inputMode="numeric"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="min-h-11 w-20 rounded-md border border-line bg-white px-2 text-base tabular-nums outline-none focus:border-forest focus:ring-2 focus:ring-forest/20 lg:min-h-9"
              />
              {stock !== String(p.stock) && (
                <button type="submit" disabled={pending} className={btnSm.secondary}>
                  Save
                </button>
              )}
            </form>
          ) : (
            <span className="whitespace-nowrap">
              <strong className="tabular-nums">{total}</strong> <span className="text-xs text-muted">across colours</span>
            </span>
          )}
          {total === 0 ? <Badge tone="red">Sold out</Badge> : total <= p.lowStockAt && <Badge tone="amber">Low</Badge>}
        </div>
      </td>
      <td className={cell}>
        <Toggle
          hideLabel
          checked={p.isActive}
          disabled={pending}
          onChange={(v) => flag("is_active", v, v ? "Now on the shop" : "Hidden from the shop")}
          label={`Show ${p.name} on the shop`}
        />
      </td>
      <td className={cell}>
        <Toggle
          hideLabel
          checked={p.featured}
          disabled={pending}
          onChange={(v) => flag("is_featured", v, v ? "Added to Featured" : "Removed from Featured")}
          label={`Feature ${p.name}`}
        />
      </td>
      <td className={actionsCell}>
        <div className="flex gap-2">
          <Link href={`/admin/products/${p.id}`} className={btnSm.secondary}>
            Edit
          </Link>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (!confirm(`Delete “${p.name}”? This can't be undone. Past orders keep their copy.`)) return;
              start(async () => void (await run(() => deleteProduct(p.id), "Product deleted")));
            }}
            className={btnSm.danger}
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}
