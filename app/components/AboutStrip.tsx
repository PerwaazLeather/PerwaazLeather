import Image from "next/image";
import { DEFAULT_ABOUT, type IconName } from "@/lib/content";
import ContentIcon from "./ContentIcon";
import Reveal from "./Reveal";

const stats: { icon: IconName; value: string; label: string }[] = [
  { icon: "factory", value: "500+", label: "Products" },
  { icon: "users", value: "100+", label: "Happy Customers" },
  { icon: "badge", value: "10+", label: "Years Experience" },
];

/** Short company introduction with key numbers. */
export default function AboutStrip() {
  const { eyebrow, title, text, image } = DEFAULT_ABOUT.intro;
  return (
    <section aria-labelledby="about-title" className="pt-[clamp(2rem,3.5vw,4rem)]">
      <Reveal stagger className="container-site grid items-center gap-7 lg:grid-cols-2 lg:gap-[clamp(2.5rem,5vw,6rem)]">
        <Image
          src={image.src}
          alt={image.alt}
          width={1536}
          height={1024}
          sizes="(max-width: 1023px) 100vw, 48vw"
          className="aspect-[3/2] w-full rounded-2xl border border-[#8a6238] object-cover"
        />
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 id="about-title" className="mt-2 max-w-[22ch] font-serif text-h2 font-medium">
            {title}
          </h2>
          <p className="mt-3 text-ink/90">{text}</p>
          <ul className="mt-7 grid grid-cols-3 divide-x divide-line">
            {stats.map(({ icon, value, label }) => (
              <li key={label} className="px-3 first:pl-0 sm:px-6">
                <ContentIcon name={icon} className="size-9 text-gold sm:size-10" strokeWidth={1.3} />
                <p className="mt-2 text-xl leading-tight font-bold text-gold">{value}</p>
                <p className="text-sm leading-snug sm:text-base">{label}</p>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}
