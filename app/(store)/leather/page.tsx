import type { Metadata } from "next";
import Breadcrumbs from "@/app/components/Breadcrumbs";
import Craft from "@/app/components/Craft";
import LeatherColors from "@/app/components/LeatherColors";
import PartnerBanner from "@/app/components/PartnerBanner";
import { getPageContent } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "Leather & Material | Parwaaz Leather",
  description: "Full grain buffalo leather in a range of shades, used for all Parwaaz Leather products.",
};

export default async function LeatherPage() {
  const { home } = await getPageContent();
  return (
    <main>
      <div className="container-site py-6 lg:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Leather & Material" }]} />
        <h1 className="mt-3 font-serif text-h2 font-medium">Leather &amp; Material</h1>
        <p className="mt-2 text-muted">The buffalo leather we work with, and the shades you can order it in.</p>
      </div>
      <Craft content={home.craft} />
      <LeatherColors content={home.colors} />
      <PartnerBanner />
    </main>
  );
}
