import Image from "next/image";
import Link from "next/link";
import type { HomeContent } from "@/lib/content";
import ContentIcon from "./ContentIcon";
import Reveal from "./Reveal";

/** Craftsmanship band: the photo runs to the left edge of the screen and fades into the background. */
export default function Craft({ content }: { content: HomeContent["craft"] }) {
  return (
    <section id="craft" aria-labelledby="craft-title" className="relative isolate border-y border-line bg-surface">
      <div className="relative aspect-[3/2] w-full lg:absolute lg:inset-y-0 lg:left-0 lg:-z-10 lg:aspect-auto lg:w-[52%]">
        <Image src={content.image.src} alt={content.image.alt} fill sizes="(max-width: 1023px) 100vw, 52vw" className="object-cover" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-surface to-transparent lg:inset-y-0 lg:right-0 lg:left-auto lg:h-full lg:w-2/5 lg:bg-gradient-to-l"
        />
      </div>

      <div className="container-site">
        <Reveal className="py-8 lg:ml-auto lg:w-[46%] lg:py-[clamp(2.5rem,4vw,5rem)]">
          {content.eyebrow && <p className="eyebrow">{content.eyebrow}</p>}
          <h2 id="craft-title" className="mt-2 max-w-[20ch] font-serif text-h2 font-medium">
            {content.title}
          </h2>
          <p className="mt-3 max-w-[58ch] whitespace-pre-line text-ink/90">{content.text}</p>
          {content.buttonLabel && (
            <Link href="/about" className="btn-outline mt-6">
              {content.buttonLabel}
            </Link>
          )}

          {content.points.length > 0 && (
            <ul className="mt-7 grid grid-cols-3 divide-x divide-line">
              {content.points.map(({ icon, title, text }, i) => (
                <li key={i} className="px-3 first:pl-0 sm:px-6">
                  <ContentIcon name={icon} className="size-9 text-gold sm:size-10" strokeWidth={1.3} />
                  <p className="mt-2 max-w-[16ch] text-sm leading-snug sm:text-base">{title}</p>
                  {text && <p className="mt-1 text-sm leading-snug text-muted">{text}</p>}
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </div>
    </section>
  );
}
