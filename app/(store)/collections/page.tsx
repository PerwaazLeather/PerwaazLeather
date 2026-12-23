import type { Metadata } from "next";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import CategoriesView from "@/app/components/CategoriesView";
import { getCatalog } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "Collections | Parwaaz Leather",
  description: "Browse Parwaaz Leather collections: watch cases, backpacks, handbags and accessories in buffalo leather.",
};

/** All collections as tiles; each opens the product list for that collection. */
export default async function CollectionsPage() {
  const { categories } = await getCatalog();
  return (
    <main className="pb-[clamp(2.5rem,4.5vw,4.5rem)]">
      <div className="container-site py-6 lg:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Collections" }]} />
        <h1 className="mt-3 font-serif text-h2 font-medium">Our Collections</h1>
        <p className="mt-2 text-muted">
          A versatile range of premium buffalo leather products for everyday use and gifting.
        </p>
      </div>
      <CategoriesView categories={categories} title="Our Collections" showHeading={false} />
    </main>
  );
}
