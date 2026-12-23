"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import { slugify } from "@/lib/data";
import type { Category, StoreData } from "@/lib/types";
import { deleteCategory, reorderCategories, saveCategory } from "../../_actions/catalog";
import { SingleImage } from "../../_ui/ImageUploader";
import LivePreview from "../../_ui/LivePreview";
import { useRunAction } from "../../_ui/Toast";
import { actionsCell, Badge, btn, btnSm, Card, cell, DataTable, EmptyState, Field, inputCls, row, Toggle } from "../../_ui/ui";

type Row = Category & { productCount: number };
type Draft = { id?: string; name: string; slug: string; image: string; isActive: boolean };

const blank: Draft = { name: "", slug: "", image: "", isActive: true };

export default function CategoriesManager({ categories, store }: { categories: Row[]; store: StoreData }) {
  const run = useRunAction();
  const [pending, start] = useTransition();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  const edit = (c: Row | null) => {
    setDraft(c ? { id: c.id, name: c.name, slug: c.slug, image: c.image, isActive: c.isActive } : blank);
    setSlugTouched(!!c);
    // The form opens at the top of the page.
    requestAnimationFrame(() => window.scrollTo({ top: 0 }));
  };

  const move = (i: number, dir: -1 | 1) => {
    const ids = categories.map((c) => c.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    start(async () => void (await run(() => reorderCategories(ids), "Order saved")));
  };

  // The home page grid with the draft applied.
  const message = useMemo(() => {
    let list: Category[] = categories.map((c) => ({ ...c }));
    if (draft) {
      const d = { ...draft, name: draft.name || "New category", image: draft.image };
      list = draft.id
        ? list.map((c) => (c.id === draft.id ? { ...c, ...d } : c))
        : [...list, { ...d, id: "draft", slug: d.slug || "new", sortOrder: 999 }];
    }
    return { kind: "categories" as const, store, categories: list.filter((c) => c.isActive) };
  }, [categories, draft, store]);

  const onSave = () => {
    if (!draft) return;
    start(async () => {
      const ok = await run(() => saveCategory(draft), draft.id ? "Category saved" : "Category added");
      if (ok) setDraft(null);
    });
  };

  const onDelete = (c: Row) => {
    const msg = c.productCount
      ? `Delete “${c.name}”? Its ${c.productCount} products stay, but without a category.`
      : `Delete “${c.name}”?`;
    if (!confirm(msg)) return;
    start(async () => {
      const ok = await run(() => deleteCategory(c.id), "Category deleted");
      if (ok && draft?.id === c.id) setDraft(null);
    });
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <div className={draft ? "" : "xl:col-span-2"}>
        {draft ? (
          <Card className="p-4 sm:p-5">
            <h2 className="mb-4 font-semibold">{draft.id ? `Edit ${draft.name || "category"}` : "New category"}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" htmlFor="cf-name">
                <input
                  id="cf-name"
                  value={draft.name}
                  onChange={(e) =>
                    setDraft({ ...draft, name: e.target.value, ...(slugTouched ? {} : { slug: slugify(e.target.value) }) })
                  }
                  className={inputCls}
                />
              </Field>
              <Field label="Web address" htmlFor="cf-slug" hint={`Shop link: /shop?category=${draft.slug || "…"}`}>
                <input
                  id="cf-slug"
                  value={draft.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setDraft({ ...draft, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") });
                  }}
                  className={inputCls}
                />
              </Field>
              <div className="sm:col-span-2">
                <SingleImage
                  label="Photo"
                  hint="Square photo, product on a plain background."
                  value={draft.image}
                  onChange={(image) => setDraft({ ...draft, image })}
                  folder="categories"
                />
              </div>
              <div className="sm:col-span-2">
                <Toggle
                  checked={draft.isActive}
                  onChange={(isActive) => setDraft({ ...draft, isActive })}
                  label="Show on the shop"
                  description="Hiding a category also hides its products."
                />
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={onSave} disabled={pending} className={btn.primary}>
                {pending ? "Saving…" : draft.id ? "Save Changes" : "Add Category"}
              </button>
              <button type="button" onClick={() => setDraft(null)} className={btn.secondary}>
                Cancel
              </button>
            </div>
          </Card>
        ) : (
          <button type="button" onClick={() => edit(null)} className={btn.primary}>
            Add Category
          </button>
        )}
      </div>

      <div className={`min-w-0 xl:col-span-2 ${draft ? "order-2" : "order-1"}`}>
        {categories.length === 0 ? (
          <EmptyState title="No categories yet." />
        ) : (
          <DataTable
            label="Categories, in the order shown on the shop"
            minWidth="min-w-[48rem]"
            columns={[
              { label: "Photo" },
              { label: "Name" },
              { label: "Products", align: "right" },
              { label: "Status" },
              { label: "Order" },
              { label: "Actions", actions: true },
            ]}
          >
            {categories.map((c, i) => (
              <tr key={c.id} className={draft?.id === c.id ? "bg-cream" : row}>
                <td className={cell}>
                  <span className="relative block size-14 overflow-hidden rounded-lg bg-[#f3eee6]">
                    {c.image && <Image src={c.image} alt="" fill sizes="56px" className="object-contain" />}
                  </span>
                </td>
                <td className={`${cell} min-w-36 font-semibold`}>{c.name}</td>
                <td className={`${cell} text-right tabular-nums`}>{c.productCount}</td>
                <td className={cell}>
                  <Badge tone={c.isActive ? "green" : "grey"}>{c.isActive ? "Showing" : "Hidden"}</Badge>
                </td>
                <td className={cell}>
                  <div className="flex gap-1">
                    <button type="button" disabled={pending || i === 0} onClick={() => move(i, -1)} className={btnSm.ghost} aria-label={`Move ${c.name} up`}>
                      Up
                    </button>
                    <button
                      type="button"
                      disabled={pending || i === categories.length - 1}
                      onClick={() => move(i, 1)}
                      className={btnSm.ghost}
                      aria-label={`Move ${c.name} down`}
                    >
                      Down
                    </button>
                  </div>
                </td>
                <td className={actionsCell}>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => edit(c)} className={btnSm.secondary}>
                      Edit
                    </button>
                    <button type="button" disabled={pending} onClick={() => onDelete(c)} className={btnSm.danger}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </div>

      {/* While editing, the preview sits beside the form; otherwise below the table. */}
      <div className={draft ? "order-1" : "order-2 xl:col-span-2"}>
        <LivePreview message={message} title="Home page: Shop by Category" height="min(70vh, 760px)" />
      </div>
    </div>
  );
}
