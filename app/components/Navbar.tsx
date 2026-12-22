"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { categoryHref, formatINR, navLinks, type NavLink } from "@/lib/data";
import type { Category, Product } from "@/lib/types";
import { useCart } from "./CartContext";
import {
  CartIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "./Icons";
import Logo from "./Logo";
import { showsTabBar } from "./MobileTabBar";
import SearchDialog from "./SearchDialog";
import { useStore } from "./StoreContext";
import { useWishlist } from "./WishlistContext";

const iconBtn =
  "size-11 items-center justify-center rounded-full xl:size-12 text-ink transition-colors hover:bg-sand";

const activeLine =
  "aria-[current=page]:text-gold aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:-bottom-0.5 aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-gold-dark";

type MenuItem = { name: string; note: string; href: string; images: string[] };

const countLabel = (n: number) => `${n} ${n === 1 ? "product" : "products"}`;

function menuItems(categories: Category[], products: Product[]): Record<NonNullable<NavLink["menu"]>, MenuItem[]> {
  return {
    products: [
      ...products.map((p) => ({
        name: p.name,
        note: [p.code, formatINR(p.price)].filter(Boolean).join(" · "),
        href: `/shop/${p.slug}`,
        images: p.images.slice(0, 1),
      })),
    ],
    collections: categories.map((c) => ({
      name: c.name,
      note: countLabel(products.filter((p) => p.category === c.slug).length),
      href: categoryHref(c.slug),
      images: c.image ? [c.image] : [],
    })),
  };
}

/** Small product photo; "All Products" gets a 2×2 collage. */
function MenuThumb({ images, className }: { images: string[]; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 overflow-hidden rounded-lg border border-line bg-surface-2 ${className} ${
        images.length > 1 ? "grid-cols-2 gap-px" : ""
      }`}
    >
      {images.map((src) => (
        <span key={src} className="relative">
          <Image src={src} alt="" fill sizes={images.length > 1 ? "32px" : "64px"} className="object-contain" />
        </span>
      ))}
    </span>
  );
}

/** The URL is only known at request time on some routes, so it streams in behind a Suspense fallback. */
export default function Navbar() {
  return (
    <Suspense fallback={<NavbarView pathname="" />}>
      <NavbarWithPath />
    </Suspense>
  );
}

function NavbarWithPath() {
  return <NavbarView pathname={usePathname()} />;
}

function NavbarView({ pathname }: { pathname: string }) {
  const { categories, products } = useStore();
  const menus = menuItems(categories, products);
  const { count, bump } = useCart();
  const wishlist = useWishlist();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  /** Which dropdown is open. */
  const [menu, setMenu] = useState<NavLink["menu"] | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // A link is active on its own page (hash links like /about#process are not).
  const isActive = (href: string) =>
    href.includes("#") ? false : href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Close the mobile menu if the screen grows to desktop size.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Esc closes either menu; a click outside closes the dropdown.
  useEffect(() => {
    if (!menu && !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menu) document.getElementById(`${menu}-button`)?.focus();
      setMenu(null);
      setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (menu && !navRef.current?.contains(e.target as Node)) setMenu(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [menu, open]);

  // Hover opens the dropdown only for a real mouse (touch uses tap), with a
  // short delay on leave so moving onto the panel doesn't close it.
  const onEnter = (e: React.PointerEvent, id: NonNullable<NavLink["menu"]>) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(closeTimer.current);
    setMenu(id);
  };
  const onLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    closeTimer.current = setTimeout(() => setMenu(null), 150);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream/95 backdrop-blur">
      <div className="container-site flex h-(--nav-h) items-center justify-between gap-2">
        <Logo />

        <nav ref={navRef} aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-3 whitespace-nowrap text-[0.95rem] xl:gap-[clamp(1.25rem,1.9vw,2.5rem)] xl:text-[clamp(1rem,0.88rem+0.25vw,1.2rem)] font-bold">
            {navLinks.map((link) =>
              link.menu ? (
                <li
                  key={link.label}
                  className="relative"
                  onPointerEnter={(e) => onEnter(e, link.menu!)}
                  onPointerLeave={onLeave}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMenu(null);
                  }}
                >
                  <Link
                    id={`${link.menu}-button`}
                    href={link.href}
                    className={`relative block py-2 hover:text-gold ${activeLine} ${menu === link.menu ? "text-gold" : ""}`}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    aria-expanded={menu === link.menu}
                    aria-controls={`${link.menu}-menu`}
                    // Click opens the page; hover (mouse) or keyboard focus shows the list.
                    onClick={() => setMenu(null)}
                    onFocus={() => setMenu(link.menu!)}
                  >
                    {link.label}
                  </Link>

                  {menu === link.menu && (
                    // pt-3 bridges the gap so the pointer can travel to the panel
                    <div className="absolute top-full left-1/2 z-10 -translate-x-1/2 pt-3">
                      {/* Four rows show at a time; the rest scroll inside the panel. */}
                      <ul
                        id={`${link.menu}-menu`}
                        className="thin-scrollbar flex max-h-[min(calc(19.75rem+2px),calc(100dvh-var(--nav-h)-1.5rem))] w-[clamp(19rem,22vw,24rem)] max-w-[calc(100vw-2rem)] flex-col gap-1 overflow-x-hidden overflow-y-auto overscroll-contain whitespace-normal rounded-xl border border-line bg-surface p-2 shadow-2xl shadow-black/60"
                      >
                        {menus[link.menu].map((item) => (
                          <li key={item.href} className="min-w-0 shrink-0">
                            <Link
                              href={item.href}
                              onClick={() => setMenu(null)}
                              className="flex h-[4.5rem] min-w-0 items-center gap-3 rounded-lg px-2 transition-colors hover:bg-surface-2 focus-visible:bg-surface-2"
                            >
                              <MenuThumb images={item.images} className="size-13" />
                              <span className="flex min-w-0 flex-col leading-tight">
                                <span className="truncate text-[clamp(0.95rem,0.9rem+0.15vw,1.05rem)] font-bold">{item.name}</span>
                                <span className="mt-1 truncate text-sm font-normal text-muted tabular-nums">{item.note}</span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ) : (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`relative block py-2 hover:text-gold ${activeLine}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center sm:gap-1">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            // Below 768px search and wishlist are in the bottom tab bar and the menu.
            className={`${iconBtn} hidden md:inline-flex`}
            aria-label="Search products"
          >
            <SearchIcon className="size-6" />
          </button>
          <Link
            href="/wishlist"
            className={`${iconBtn} relative hidden md:inline-flex`}
            aria-label={`Wishlist, ${wishlist.count} items`}
          >
            <HeartIcon className="size-6" />
            {wishlist.count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-leather px-1 text-[0.7rem] font-semibold leading-5 text-on-accent tabular-nums">
                {wishlist.count}
              </span>
            )}
          </Link>
          <Link
            href="/account"
            className={`${iconBtn} hidden md:inline-flex`}
            aria-label="My account"
          >
            <UserIcon className="size-6" />
          </Link>
          <Link
            href="/cart"
            // Below 768px the cart lives in the bottom tab bar, except on pages without it.
            className={`${iconBtn} relative ${showsTabBar(pathname) ? "hidden md:inline-flex" : "inline-flex"}`}
            aria-label={`Cart, ${count} items`}
          >
            {/* key={bump} restarts the animation each time something is added */}
            <span key={`icon-${bump}`} className={`inline-flex ${bump ? "motion-safe:animate-[cart-bump_550ms_ease-out]" : ""}`}>
              <CartIcon className="size-6" />
            </span>
            {count > 0 && (
              <span
                key={`badge-${bump}`}
                className={`absolute top-0.5 right-0.5 grid ${bump ? "motion-safe:animate-[badge-pop_450ms_ease-out]" : ""} min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.7rem] leading-5 font-semibold text-on-accent tabular-nums`}
              >
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            className={`${iconBtn} inline-flex lg:hidden`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="max-h-[calc(100dvh-var(--nav-h))] overflow-y-auto overscroll-contain border-t border-line bg-cream lg:hidden"
        >
          <div className="container-site pt-3">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSearchOpen(true);
              }}
              className="flex min-h-12 w-full items-center gap-3 rounded-lg border border-line bg-surface px-4 text-left text-muted"
            >
              <SearchIcon className="size-5" />
              Search products
            </button>
          </div>
          <ul className="container-site flex flex-col py-3 text-base font-medium">
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className="flex min-h-12 items-center border-b border-line/70 aria-[current=page]:text-leather"
                >
                  {link.label}
                </Link>
                {link.menu &&
                  (() => {
                    const items = menus[link.menu];
                    return (
                      <ul className="grid grid-cols-2 gap-2 py-3 sm:grid-cols-3">
                        {items.map((item, i) => (
                          <li
                            key={item.href}
                            className={`min-w-0 ${items.length % 2 === 1 && i === items.length - 1 ? "max-sm:col-span-2" : ""}`}
                          >
                            <Link
                              href={item.href}
                              onClick={() => setOpen(false)}
                              className="flex min-h-14 min-w-0 items-center gap-2.5 rounded-lg border border-line bg-surface p-1.5 pr-2 hover:bg-sand"
                            >
                              <MenuThumb images={item.images} className="size-11" />
                              <span className="flex min-w-0 flex-col leading-tight">
                                <span className="line-clamp-2 text-sm font-bold">{item.name}</span>
                                {link.menu === "products" && item.note && (
                                  <span className="mt-0.5 truncate text-xs font-normal text-muted tabular-nums">
                                    {item.note}
                                  </span>
                                )}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    );
                  })()}
              </li>
            ))}
            <li>
              <Link
                href="/wishlist"
                onClick={() => setOpen(false)}
                aria-current={isActive("/wishlist") ? "page" : undefined}
                className="flex min-h-12 items-center justify-between border-b border-line/70 aria-[current=page]:text-leather"
              >
                <span className="flex items-center gap-2">
                  <HeartIcon className="size-5" />
                  Wishlist
                </span>
                {wishlist.count > 0 && (
                  <span className="grid min-w-6 place-items-center rounded-full bg-leather px-1.5 text-xs font-semibold leading-6 text-on-accent tabular-nums">
                    {wishlist.count}
                  </span>
                )}
              </Link>
            </li>
            <li>
              <Link
                href="/account"
                onClick={() => setOpen(false)}
                aria-current={isActive("/account") ? "page" : undefined}
                className="flex min-h-12 items-center gap-2 border-b border-line/70 aria-[current=page]:text-leather"
              >
                <UserIcon className="size-5" />
                My Account
              </Link>
            </li>
          </ul>
        </nav>
      )}

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
