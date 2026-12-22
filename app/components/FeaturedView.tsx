"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { HomeContent } from "@/lib/content";
import type { Product } from "@/lib/types";
import CarouselArrow from "./CarouselArrow";
import CollectionHeading from "./CollectionHeading";
import ProductCard from "./ProductCard";
import { useReveal } from "./Reveal";

/** Featured products on the home page: a swipeable row, 2 cards wide on phones and 4 from laptop up. */
export default function FeaturedView({
  products,
  content,
}: {
  products: Product[];
  content: HomeContent["featured"];
}) {
  const featured = products.filter((p) => p.featured).slice(0, 12);
  const trackRef = useRef<HTMLUListElement>(null);
  useReveal(trackRef);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(0);

  // How many screens of cards there are depends on the width of the row.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => {
      if (!el.clientWidth) return; // hidden, e.g. while leaving the page
      const max = el.scrollWidth - el.clientWidth;
      setPages(max > 8 ? Math.ceil(max / el.clientWidth - 0.05) + 1 : 1);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [featured.length]);

  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setPage(max > 0 ? Math.round((el.scrollLeft / max) * (pages - 1)) : 0);
  };
  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({
      left: ((el.scrollWidth - el.clientWidth) * i) / Math.max(1, pages - 1),
      behavior: "smooth",
    });
  };

  // Swipe moves one page (as the dots do). The browser keeps vertical scrolling
  // (touch-pan-y), so a mostly up-down move still scrolls the page.
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    goTo(Math.min(pages - 1, Math.max(0, page + (dx < 0 ? 1 : -1))));
  };

  if (featured.length === 0) return null;
  return (
    <section
      id="featured"
      aria-labelledby="featured-title"
      className="section-y"
    >
      <div className="container-site">
        <CollectionHeading
          id="featured-title"
          title={content.title}
          text="A selection of our best-selling leather products, loved by our customers."
        />

        <div className="group/featured relative">
          <ul
            data-reveal-stagger
            ref={trackRef}
            onScroll={onScroll}
            onTouchStart={pages > 1 ? onTouchStart : undefined}
            onTouchEnd={pages > 1 ? onTouchEnd : undefined}
            onTouchCancel={() => (touchStart.current = null)}
            className="no-scrollbar mt-6 flex touch-pan-y snap-x snap-mandatory gap-3 overflow-x-auto sm:gap-4 lg:mt-8 lg:gap-5"
          >
            {featured.map((p) => (
              <li
                key={p.slug}
                className="w-[calc((100%-0.75rem)/2)] shrink-0 snap-start sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3.75rem)/4)]"
              >
                <ProductCard
                  product={p}
                  sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
                />
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <>
              <CarouselArrow
                side="prev"
                label="Previous products"
                onClick={() => goTo(page - 1)}
                disabled={page === 0}
                className="top-[40%]! left-0 -translate-x-1/2 group-hover/featured:opacity-100"
              />
              <CarouselArrow
                side="next"
                label="More products"
                onClick={() => goTo(page + 1)}
                disabled={page === pages - 1}
                className="top-[40%]! right-0 translate-x-1/2 group-hover/featured:opacity-100"
              />
            </>
          )}
        </div>

        {pages > 1 && (
          <div
            className="mt-3 flex justify-center"
            role="group"
            aria-label="Featured product pages"
          >
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show page ${i + 1} of ${pages}`}
                aria-current={i === page}
                className="grid size-11 place-items-center"
              >
                <span
                  className={`block size-2.5 rounded-full transition-colors ${i === page ? "bg-white" : "bg-gold/50 hover:bg-gold"}`}
                />
              </button>
            ))}
          </div>
        )}

        {content.buttonLabel && (
          <div className="mt-5 text-center">
            <Link href="/shop" className="btn-outline">
              {content.buttonLabel}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
