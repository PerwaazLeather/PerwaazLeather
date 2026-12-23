import Link from "next/link";
import type { ReactNode } from "react";
import { categoryHref, footerLinks, telHref } from "@/lib/data";
import type { Category, StoreSettings } from "@/lib/types";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  MailIcon,
  MapPinIcon,
  MinusIcon,
  PhoneIcon,
  PlusIcon,
  YoutubeIcon,
} from "./Icons";
import Logo from "./Logo";

const socialLinks = (s: StoreSettings) =>
  [
    { label: "Instagram", url: s.instagram, icon: InstagramIcon },
    { label: "LinkedIn", url: s.linkedin, icon: LinkedinIcon },
    { label: "Facebook", url: s.facebook, icon: FacebookIcon },
    { label: "YouTube", url: s.youtube, icon: YoutubeIcon },
  ];

const heading = "mb-3 text-base font-bold";
const link = "inline-flex min-h-9 items-center text-ink/90 hover:text-gold";

type FooterLink = { label: string; href: string };

/** A footer link list: an accordion on phones, an always-open column from 640px up. */
function LinkGroup({ title, links, className = "" }: { title: string; links: FooterLink[]; className?: string }) {
  const list = (
    <ul>
      {links.map((l) => (
        <li key={l.label}>
          <Link href={l.href} className={link}>
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <nav aria-label={title} className={className}>
      <details className="group sm:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-bold [&::-webkit-details-marker]:hidden">
          {title}
          <PlusIcon className="size-5 group-open:hidden" />
          <MinusIcon className="hidden size-5 group-open:block" />
        </summary>
        <div className="pb-3">{list}</div>
      </details>
      <div className="hidden sm:block">
        <h2 className={heading}>{title}</h2>
        {list}
      </div>
    </nav>
  );
}

export type FooterProps = { store: StoreSettings; categories: Category[] };

/** The footer itself, without data loading, so the admin preview can render it too. */
export default function FooterView({ store, categories, year }: FooterProps & { year: ReactNode }) {
  const column = "lg:border-l lg:border-line lg:pl-[clamp(1.5rem,3vw,3.5rem)]";
  const contact = "flex min-h-9 items-center gap-3";
  return (
    <footer id="contact" className="border-t border-line bg-cream text-sm">
      <div className="container-site grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr] lg:py-12">
        <div>
          <Logo />
          <p className="mt-4 max-w-[34ch] text-base text-ink/90">Premium Buffalo Leather Goods, Handcrafted in India.</p>
          <ul className="mt-3 -ml-2.5 flex gap-1">
            {socialLinks(store).map(({ label, url, icon: Icon }) => (
              <li key={label}>
                {url ? (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid size-11 place-items-center rounded-full hover:text-gold"
                  >
                    <Icon className="size-6" />
                  </a>
                ) : (
                  // Becomes a link once the address is set in the store settings.
                  <span aria-hidden="true" className="grid size-11 place-items-center">
                    <Icon className="size-6" />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="divide-y divide-line border-y border-line sm:contents sm:divide-y-0">
          <LinkGroup title="Quick Links" links={footerLinks} className={column} />
          <LinkGroup title="Collections" links={categories.map((c) => ({ label: c.name, href: categoryHref(c.slug) }))} />
        </div>

        <address className={`not-italic ${column}`}>
          <h2 className={heading}>Get in Touch</h2>
          <ul>
            <li>
              <a href={`mailto:${store.email}`} className={`${contact} wrap-anywhere hover:text-gold`}>
                <MailIcon className="size-5 shrink-0 text-gold" />
                {/* If it has to wrap, it breaks before the @. */}
                <span>
                  {store.email.split("@")[0]}
                  <wbr />@{store.email.split("@")[1]}
                </span>
              </a>
            </li>
            <li>
              <a href={telHref(store.phone)} className={`${contact} hover:text-gold`}>
                <PhoneIcon className="size-5 shrink-0 text-gold" />
                {store.phone}
              </a>
            </li>
            <li className={contact}>
              <MapPinIcon className="size-5 shrink-0 text-gold" />
              {store.address}
            </li>
          </ul>
        </address>
      </div>

      {/* Leather strip with a stitched, curved top edge */}
      <div className="leather-grain" style={{ backgroundColor: "#4a2212" }}>
        <svg aria-hidden="true" viewBox="0 0 1440 60" preserveAspectRatio="none" className="block h-[clamp(28px,4vw,72px)] w-full">
          <path d="M0 0H1440V8C1180 14 1000 52 640 48 380 45 200 30 0 36Z" className="fill-cream" />
          <path d="M1440 8C1180 14 1000 52 640 48 380 45 200 30 0 36" fill="none" stroke="#c99a57" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        <p className="mx-auto px-4 pt-2 pb-6 text-center">
          © {year} Parwaaz Leather. All Rights Reserved.
          {store.gstin && <span className="mt-1 block">GSTIN: {store.gstin}</span>}
        </p>
      </div>
    </footer>
  );
}
