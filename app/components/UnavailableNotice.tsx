"use client";

import { useCart } from "./CartContext";

/** Cart entries that can no longer be bought: the product or colour was removed or hidden. */
export default function UnavailableNotice({ keys }: { keys: string[] }) {
  const { remove } = useCart();
  if (keys.length === 0) return null;
  const many = keys.length > 1;
  return (
    <div role="status" className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border border-line bg-surface px-4 py-3 text-sm">
      <p>
        {keys.length} {many ? "products" : "product"} in your cart {many ? "are" : "is"} no longer available and will not be
        part of your order.
      </p>
      <button type="button" onClick={() => keys.forEach(remove)} className="min-h-11 font-semibold text-forest underline underline-offset-2">
        Remove from cart
      </button>
    </div>
  );
}
