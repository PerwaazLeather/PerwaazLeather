import { DEFAULT_ABOUT } from "@/lib/content";
import CollectionHeading from "./CollectionHeading";
import ContentIcon from "./ContentIcon";
import Reveal from "./Reveal";

export default function WhyChoose() {
  return (
    <section aria-labelledby="why-title" className="border-b border-line bg-surface py-[clamp(2rem,3.5vw,4rem)]">
      <div className="container-site">
        <CollectionHeading
          id="why-title"
          title="Why Choose Perwaaz Leather?"
          text="Genuine leather, honest prices and careful finishing in every piece."
          lines={false}
        />
        <Reveal as="ul" stagger className="mt-7 grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4 lg:gap-x-0 lg:divide-x lg:divide-line">
          {DEFAULT_ABOUT.values.items.map(({ icon, title, text }) => (
            <li key={title} className="flex flex-col gap-3 sm:flex-row sm:gap-4 lg:px-[clamp(1rem,1.8vw,2.5rem)] lg:first:pl-0 lg:last:pr-0">
              <ContentIcon name={icon} className="size-11 shrink-0 text-gold" strokeWidth={1.3} />
              <div>
                <h3 className="text-base font-bold">{title}</h3>
                <p className="mt-0.5 text-sm leading-snug text-ink/85 sm:text-base sm:leading-snug">{text}</p>
              </div>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
