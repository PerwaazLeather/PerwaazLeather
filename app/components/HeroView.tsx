"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { IconItem } from "@/lib/content";
import { catalogHref } from "@/lib/data";
import type { HeroSlide } from "@/lib/types";
import CarouselArrow from "./CarouselArrow";
import ContentIcon from "./ContentIcon";

const AUTOPLAY_MS = 6000;
/** How far a finger must travel sideways (px) to count as a swipe. */
const SWIPE_PX = 50;

// Photos are uploaded at these shapes (see the admin Hero page):
// desktop 3:2, phone 3:4 (optional).
const DESKTOP = { width: 1536, height: 1024 };
const MOBILE = { width: 1080, height: 1440 };

function SlideImage({ slide, first }: { slide: HeroSlide; first: boolean }) {
  const common = {
    alt: slide.imageAlt,
    sizes: "(min-width: 1024px) 70vw, 100vw",
  };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: slide.imageDesktop, ...DESKTOP });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({
    ...common,
    src: slide.imageMobile || slide.imageDesktop,
    ...(slide.imageMobile ? MOBILE : DESKTOP),
  });

  return (
    <picture>
      <source
        media="(min-width: 640px)"
        srcSet={desktop}
        width={DESKTOP.width}
        height={DESKTOP.height}
      />
      <img
        {...rest}
        srcSet={mobile}
        alt={slide.imageAlt}
        loading={first ? "eager" : "lazy"}
        fetchPriority={first ? "high" : "auto"}
        className="w-full object-contain lg:h-full lg:object-cover lg:object-center"
      />
    </picture>
  );
}

/** "Made for a *Global Market*": the part between stars is gold italic. */
function Title({ text }: { text: string }) {
  return text.split("*").map((part, i) =>
    i % 2 ? (
      <em key={i} className="text-gold">
        {part}
      </em>
    ) : (
      part
    ),
  );
}

/** The home page hero. One slide shows on its own; more become a slow carousel. */
export default function HeroView({
  slides,
  features = [],
}: {
  slides: HeroSlide[];
  features?: IconItem[];
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const active = Math.min(index, Math.max(0, count - 1));
  const slide = slides[active];
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const go = (step: number) => setIndex((i) => (Math.min(i, count - 1) + step + count) % count);

  // Swipe left for the next slide, right for the previous one. A mostly vertical
  // move is a page scroll and is left alone.
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || count < 2) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    go(dx < 0 ? 1 : -1);
  };

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [active, count, paused]);

  if (!slide) return null;

  return (
    <section
      id="top"
      aria-roledescription={count > 1 ? "carousel" : undefined}
      aria-label={count > 1 ? "Highlights" : undefined}
      // Hover pauses for a mouse only; on touch, pointerenter fires on every tap.
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onTouchStart={count > 1 ? onTouchStart : undefined}
      onTouchEnd={count > 1 ? onTouchEnd : undefined}
      onTouchCancel={() => (touchStart.current = null)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="group/hero relative isolate touch-pan-y overflow-hidden border-b border-line bg-cream lg:flex lg:min-h-[clamp(520px,42vw,940px)] lg:items-center"
    >
      <div className="container-site relative z-10 pt-9 pb-2 sm:pt-12 lg:py-10">
        <div
          key={`text-${slide.id}`}
          className="max-w-[36rem] lg:max-w-[46%] motion-safe:animate-[fade_600ms_ease-out]"
        >
          {slide.eyebrow && <p className="eyebrow">{slide.eyebrow}</p>}
          <h1 className="mt-3 bg-gradient-to-b from-white to-[#d9cbb8] bg-clip-text font-serif text-h1 text-transparent lg:max-xl:text-[2.6rem]">
            <Title text={slide.title} />
          </h1>
          {slide.subtitle && (
            <p className="mt-4 max-w-[48ch] text-ink/90">{slide.subtitle}</p>
          )}
          <div className="btn-row mt-6">
            {slide.buttonLabel && slide.buttonHref && (
              <Link href={slide.buttonHref} className="btn-gold">
                {slide.buttonLabel}
              </Link>
            )}
            <Link href={catalogHref} className="btn-outline">
              Request Catalog
            </Link>
          </div>
        </div>

        {features.length > 0 && (
          // Four in a row only when the strip is wide enough for every label; otherwise 2 x 2.
          <div className="@container mt-8 lg:max-w-[54%]">
            <ul className="grid grid-cols-2 gap-x-4 gap-y-5 @[46rem]:grid-cols-4 @[46rem]:gap-x-0">
              {features.map(({ icon, title }, i) => (
                <li
                  key={i}
                  className="flex min-w-0 items-center gap-2.5 border-line @[46rem]:px-4 @[46rem]:first:pl-0 @[46rem]:not-last:border-r"
                >
                  <ContentIcon
                    name={icon}
                    className="size-9 shrink-0 text-gold"
                    strokeWidth={1.3}
                  />
                  <span className="min-w-0 text-sm leading-snug">{title}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Photo: under the text on phones and tablets, on the right from 1024px. */}
      <div
        key={`img-${slide.id}`}
        className="relative lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:aspect-[3/2] lg:h-full lg:max-w-[66%] motion-safe:animate-[fade_600ms_ease-out]"
      >
        <SlideImage slide={slide} first={active === 0} />
        {/* Blend the photo's edge into the background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-cream to-transparent lg:inset-y-0 lg:right-auto lg:h-full lg:w-3/5 lg:bg-gradient-to-r lg:from-15%"
        />
      </div>

      {count > 1 && (
        <div
          className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-center lg:left-1/2"
          role="group"
          aria-label="Choose a slide"
        >
          {/* Mouse only: chevrons either side of the dots, where they cover nothing */}
          <CarouselArrow
            side="prev"
            label="Previous slide"
            onClick={() => go(-1)}
            className="relative! top-auto! mr-1 size-10! translate-y-0! group-hover/hero:opacity-100"
          />
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1} of ${count}`}
              aria-current={i === active}
              className="grid size-11 place-items-center"
            >
              <span
                className={`block size-2.5 rounded-full transition-colors ${i === active ? "bg-white" : "bg-gold/50 hover:bg-gold"}`}
              />
            </button>
          ))}
          <CarouselArrow
            side="next"
            label="Next slide"
            onClick={() => go(1)}
            className="relative! top-auto! ml-1 size-10! translate-y-0! group-hover/hero:opacity-100"
          />
        </div>
      )}
    </section>
  );
}
