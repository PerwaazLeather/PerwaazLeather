import Image from "next/image";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3" aria-label="Perwaaz Leather home">
      <Image
        src="/images/duzberry/perwaaz-logo.png"
        alt=""
        width={240}
        height={240}
        loading="eager"
        className="size-[clamp(72px,6.4vw,116px)] shrink-0"
      />
      <span className="font-serif text-[clamp(1.3rem,1rem+1.1vw,2.2rem)] lg:max-xl:text-[1.3rem] leading-none font-medium whitespace-nowrap text-ink">
        Perwaaz Leather
      </span>
    </Link>
  );
}
