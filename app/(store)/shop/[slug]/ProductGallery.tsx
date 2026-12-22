"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import CarouselArrow from "@/app/components/CarouselArrow";
import WishlistHeart from "@/app/components/WishlistHeart";

/** How far a finger must travel sideways (px) to count as a swipe. */
const SWIPE_PX = 40;

/**
 * Touch handlers that call onSwipe(+1) for a swipe left and onSwipe(-1) for a swipe right.
 * Mostly vertical moves are ignored, so the page still scrolls (use with touch-pan-y).
 */
function useSwipe(onSwipe: (step: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0];
      start.current = { x: t.clientX, y: t.clientY };
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const s = start.current;
      start.current = null;
      if (!s) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - s.x;
      const dy = t.clientY - s.y;
      if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      onSwipe(dx < 0 ? 1 : -1);
    },
    onTouchCancel: () => {
      start.current = null;
    },
  };
}

export default function ProductGallery({ slug, images, name }: { slug: string; images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const zoomRef = useRef<HTMLDivElement>(null);
  const many = images.length > 1;
  // Swipe the main photo to the next or previous one (stops at the ends).
  const swipe = useSwipe((step) => setActive((i) => Math.min(images.length - 1, Math.max(0, i + step))));

  // Hover zoom: the zoom follows the cursor. The scale itself is applied by CSS
  // and only on devices that can hover, so touch screens are not affected.
  const moveZoom = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = zoomRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.transformOrigin = `${x}% ${y}%`;
  };

  return (
    <div className="space-y-3">
      <div
        {...(many ? swipe : {})}
        className="group/photo relative aspect-square w-full touch-pan-y overflow-hidden rounded-2xl border border-line bg-surface-2"
      >
        <button
          type="button"
          onClick={() => setViewerOpen(true)}
          onMouseMove={moveZoom}
          aria-label={`View ${name} full screen`}
          className="group absolute inset-0 block cursor-zoom-in"
        >
          <div
            ref={zoomRef}
            className="relative h-full w-full transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover:scale-[1.8]"
          >
            {images[active] && (
            <Image
              src={images[active]}
              alt={name}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-contain"
            />
            )}
          </div>
        </button>
        <WishlistHeart slug={slug} name={name} size="large" />
        {many && (
          <>
            <CarouselArrow
              side="prev"
              label="Previous image"
              onClick={() => setActive((i) => Math.max(0, i - 1))}
              disabled={active === 0}
              className="left-3 group-hover/photo:opacity-100"
            />
            <CarouselArrow
              side="next"
              label="Next image"
              onClick={() => setActive((i) => Math.min(images.length - 1, i + 1))}
              disabled={active === images.length - 1}
              className="right-3 group-hover/photo:opacity-100"
            />
          </>
        )}
        {/* Position dots on phones, where the photo is swiped */}
        {many && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5 lg:hidden">
            {images.map((src, i) => (
              <span key={src} className={`block size-2 rounded-full ${i === active ? "bg-gold" : "bg-ink/40"}`} />
            ))}
          </div>
        )}
      </div>

      {many && (
        <ul className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className="relative block aspect-square w-full overflow-hidden rounded-lg border-2 border-transparent bg-surface-2 aria-[current=true]:border-forest"
              >
                <Image src={src} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {viewerOpen && (
        <Viewer
          images={images}
          name={name}
          start={active}
          onClose={(index) => {
            setActive(index);
            setViewerOpen(false);
          }}
        />
      )}
    </div>
  );
}

/** Full-screen image viewer on a black background. Swipe on touch, buttons or arrow keys on desktop. */
function Viewer({
  images,
  name,
  start,
  onClose,
}: {
  images: string[];
  name: string;
  start: number;
  onClose: (index: number) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);
  const indexRef = useRef(start);

  useEffect(() => {
    const dialog = dialogRef.current;
    const track = trackRef.current;
    if (!dialog || !track) return;
    // showModal gives us Esc to close, a focus trap, and returns focus to the thumbnail on close.
    if (!dialog.open) dialog.showModal();
    track.scrollLeft = start * track.clientWidth;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [start]);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.min(Math.max(i, 0), images.length - 1);
    track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
  };
  const swipe = useSwipe((step) => goTo(indexRef.current + step));

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const i = Math.round(track.scrollLeft / track.clientWidth);
    indexRef.current = i;
    setIndex(i);
  };

  const buttonClass =
    "inline-flex h-11 min-w-11 items-center justify-center rounded-full border border-white/40 px-5 text-base font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-30";

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${name} images`}
      onClose={() => onClose(indexRef.current)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") goTo(indexRef.current + 1);
        if (e.key === "ArrowLeft") goTo(indexRef.current - 1);
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-black p-0 text-white backdrop:bg-black"
    >
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3 sm:p-5">
        <p className="text-base font-medium tabular-nums" aria-live="polite">
          {index + 1} / {images.length}
        </p>
        <button type="button" onClick={() => dialogRef.current?.close()} className={buttonClass}>
          Close
        </button>
      </div>

      <div
        ref={trackRef}
        onScroll={onScroll}
        {...swipe}
        className="flex h-full w-full touch-pan-y snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((src, i) => (
          <div key={src} className="relative h-full w-full shrink-0 snap-center snap-always">
            <Image
              src={src}
              alt={`${name}, image ${i + 1} of ${images.length}`}
              fill
              sizes="100vw"
              className="object-contain p-3 pt-20 pb-20 sm:p-8 sm:pt-24 sm:pb-24"
            />
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-10 hidden items-center justify-center gap-3 p-5 sm:flex">
          <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0} className={buttonClass}>
            Previous
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={index === images.length - 1}
            className={buttonClass}
          >
            Next
          </button>
        </div>
      )}
    </dialog>
  );
}
