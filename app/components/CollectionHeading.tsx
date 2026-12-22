import Reveal from "./Reveal";

/** Centred section title with gold lines on both sides, and a line of text below. */
export default function CollectionHeading({ id, title, text, lines = true }: { id: string; title: string; text?: string; lines?: boolean }) {
  const line = "hidden h-px w-[clamp(4rem,11vw,13rem)] sm:block";
  return (
    <Reveal className="text-center">
      <div className="flex items-center justify-center gap-5 lg:gap-8">
        {lines && <span aria-hidden="true" className={`${line} bg-gradient-to-r from-transparent to-gold`} />}
        <h2 id={id} className="font-serif text-h2 font-medium">
          {title}
        </h2>
        {lines && <span aria-hidden="true" className={`${line} bg-gradient-to-l from-transparent to-gold`} />}
      </div>
      {text && <p className="mx-auto mt-2 max-w-none text-balance text-ink/90">{text}</p>}
    </Reveal>
  );
}
