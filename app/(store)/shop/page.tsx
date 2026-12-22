import type { Metadata } from "next";
import { Suspense } from "react";
import { DEFAULT_FILTERS, ShopFromUrl, ShopView } from "./ShopView";

export const metadata: Metadata = {
  title: "Products | Perwaaz Leather",
  description:
    "Shop buffalo leather watch cases, backpacks, handbags and accessories.",
};

export default function ShopPage() {
  return (
    <main>
      {/* The static shell shows all products; filters from the URL apply once it loads. */}
      <Suspense fallback={<ShopView filters={DEFAULT_FILTERS} />}>
        <ShopFromUrl />
      </Suspense>
    </main>
  );
}
