import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";

/**
 * Previous / next button for a carousel, shown on laptops and desktops with a mouse only
 * (phones swipe instead). The caller passes the group-hover class that fades it in,
 * plus its position, e.g. "left-3 group-hover/hero:opacity-100".
 * Chevrons here are the one allowed exception to the no-arrows rule (see CLAUDE.md).
 */
export default function CarouselArrow({
  side,
  label,
  onClick,
  disabled = false,
  className = "",
}: {
  side: "prev" | "next";
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const Icon = side === "prev" ? ChevronLeftIcon : ChevronRightIcon;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`absolute top-1/2 z-20 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface/85 text-ink opacity-0 shadow-lg shadow-black/40 backdrop-blur transition-[opacity,color,border-color] duration-200 hover:border-gold hover:text-gold focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-gold disabled:invisible [@media(hover:hover)_and_(min-width:64rem)]:grid ${className}`}
    >
      <Icon className="size-6" strokeWidth={1.8} />
    </button>
  );
}
