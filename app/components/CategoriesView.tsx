import Image from "next/image";
import Link from "next/link";
import { categoryHref } from "@/lib/data";
import type { Category } from "@/lib/types";
import CollectionHeading from "./CollectionHeading";
import Reveal from "./Reveal";

/** The collection tiles, also used by the admin preview. */
export default function CategoriesView({
  categories,
  title = "Our Collections",
  text = "A versatile range of premium buffalo leather products for everyday use and gifting.",
  showHeading = true,
}: {
  categories: Category[];
  title?: string;
  text?: string;
  /** false on the Collections page, which has its own page title. */
  showHeading?: boolean;
}) {
  if (categories.length === 0) return null;
  return (
    <section
      id="collections"
      aria-labelledby={showHeading ? "collections-title" : undefined}
      aria-label={showHeading ? undefined : title}
      className={showHeading ? "section-y pb-0!" : ""}
    >
      <div className="container-site">
        {showHeading && <CollectionHeading id="collections-title" title={title} text={text} />}

        {/* Mobile/tablet: 2 columns (odd last tile spans both). Laptop+: 4 columns. */}
        <Reveal as="ul" stagger className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-8 lg:grid-cols-4 lg:gap-[clamp(1rem,1.5vw,2rem)]">
          {categories.map((c, i) => {
            const lastOdd = categories.length % 2 === 1 && i === categories.length - 1;
            return (
              <li key={c.slug} className={lastOdd ? "col-span-2 lg:col-span-1" : ""}>
                <Link
                  href={categoryHref(c.slug)}
                  className={`group relative block overflow-hidden rounded-xl border border-[#8a6238] bg-surface-2 transition-[translate,border-color,box-shadow] duration-300 ease-out hover:border-gold motion-safe:[@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-xl [@media(hover:hover)]:hover:shadow-black/50 ${lastOdd ? "aspect-[2/1] lg:aspect-square" : "aspect-square"}`}
                >
                  {c.image && (
                    <Image
                      src={c.image}
                      alt=""
                      fill
                      sizes={lastOdd ? "(max-width: 1023px) 100vw, 25vw" : "(max-width: 1023px) 50vw, 25vw"}
                      className="object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-105"
                    />
                  )}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pt-12 pb-3 sm:px-5 sm:pb-5">
                    <span className="block font-serif text-lg leading-tight font-medium sm:text-xl">{c.name}</span>
                    <span className="block font-serif text-sm text-ink/90 sm:text-base">Collection</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
