import type { HomeContent } from "@/lib/content";
import CollectionHeading from "./CollectionHeading";
import Reveal from "./Reveal";

/** The leather shades on offer, edited under Pages in the admin. The grain is one shared texture over each colour. */
export default function LeatherColors({ content }: { content: HomeContent["colors"] }) {
  if (content.items.length === 0) return null;
  return (
    <section id="colors" aria-labelledby="colors-title" className="border-b border-line bg-sand/50 py-[clamp(2rem,3.5vw,4rem)]">
      <div className="container-site">
        <CollectionHeading
          id="colors-title"
          title={content.title}
          text={content.text}
          lines={false}
        />
        <Reveal as="ul" stagger className="mt-6 grid grid-cols-4 gap-x-3 gap-y-4 sm:grid-cols-6 lg:grid-cols-12 lg:gap-x-[clamp(0.5rem,1vw,1.25rem)]">
          {content.items.map((c, i) => (
            <li key={i} className="text-center">
              <span
                aria-hidden="true"
                className="leather-grain block aspect-square w-full rounded-xl border border-[#8a6238]"
                style={{ backgroundColor: c.hex }}
              />
              <span className="mt-2 block text-sm leading-tight">{c.name}</span>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
