import Image from "next/image";
import Link from "next/link";
import { MailIcon } from "./Icons";
import Reveal from "./Reveal";

export default function PartnerBanner() {
  return (
    <section aria-labelledby="partner-title" className="section-y">
      <Reveal className="container-site">
        <div
          className="leather-grain grid items-center overflow-hidden rounded-2xl border border-[#b98a52] lg:grid-cols-[30%_1fr_auto]"
          style={{ backgroundColor: "#5a2a16" }}
        >
          <div className="relative aspect-[3/2] w-full self-stretch sm:aspect-[5/2] lg:aspect-auto lg:min-h-[clamp(11rem,14vw,18rem)]">
            <Image
              src="/images/duzberry/partner-leather-rolls.png"
              alt="Rolls of brown and black leather"
              fill
              sizes="(max-width: 1023px) 100vw, 30vw"
              className="mask-b-from-60% object-cover lg:mask-b-from-100% lg:mask-r-from-60%"
            />
          </div>
          <div className="px-5 pt-4 lg:px-8 lg:py-6">
            <h2 id="partner-title" className="font-serif text-h2 font-medium">
              Need Help Choosing?
            </h2>
            <p className="mt-2 max-w-[50ch]">
              Questions about a size, colour or custom piece? Call, WhatsApp or send us a message and we will help.
            </p>
          </div>
          <div className="px-5 pt-5 pb-6 lg:my-8 lg:border-l lg:border-[#b98a52]/60 lg:px-[clamp(1.5rem,3.5vw,4rem)] lg:py-6">
            <Link href="/contact" className="btn-gold w-full sm:w-auto">
              <MailIcon className="size-5" />
              Contact Us
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
