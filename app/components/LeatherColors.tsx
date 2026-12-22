import CollectionHeading from "./CollectionHeading";
import Reveal from "./Reveal";

const COLORS = [
  { name: "Z Black", hex: "#141416" },
  { name: "Black", hex: "#34312f" },
  { name: "Tan Crunch", hex: "#b8642c" },
  { name: "Blue", hex: "#2c4f8c" },
  { name: "Maroon", hex: "#5f1a2b" },
  { name: "Brown", hex: "#7d5237" },
  { name: "Tan", hex: "#c0651a" },
  { name: "Olive", hex: "#76803f" },
  { name: "Green", hex: "#1f5a3c" },
  { name: "Blood Red", hex: "#871a1a" },
  { name: "Red", hex: "#c01f2e" },
  { name: "Teel", hex: "#1a6470" },
];

/** The leather shades on offer. The grain is one shared texture over each colour. */
export default function LeatherColors() {
  return (
    <section id="colors" aria-labelledby="colors-title" className="border-b border-line bg-sand/50 py-[clamp(2rem,3.5vw,4rem)]">
      <div className="container-site">
        <CollectionHeading
          id="colors-title"
          title="Available Leather Colors"
          text="A wide range of rich and premium leather shades to match your brand and product needs."
          lines={false}
        />
        <Reveal as="ul" stagger className="mt-6 grid grid-cols-4 gap-x-3 gap-y-4 sm:grid-cols-6 lg:grid-cols-12 lg:gap-x-[clamp(0.5rem,1vw,1.25rem)]">
          {COLORS.map((c) => (
            <li key={c.name} className="text-center">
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
