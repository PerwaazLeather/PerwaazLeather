"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cartKey, defaultColor, imagesFor, stockOf } from "@/lib/cart";
import { discountPercent, formatINR } from "@/lib/data";
import type { Product } from "@/lib/types";
import { useCart } from "./CartContext";
import { CartIcon, CheckIcon } from "./Icons";
import WishlistHeart from "./WishlistHeart";

type Props = {
  product: Product;
  /** `sizes` for the image; defaults to the 2 → 4 column product grid. */
  sizes?: string;
};

/** Product card: photo, name, price, then Add to Cart and Buy Now. */
export default function ProductCard({ product, sizes = "(max-width: 1023px) 50vw, 25vw" }: Props) {
  const { add, items } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const href = `/shop/${product.slug}`;
  const color = defaultColor(product);
  const key = cartKey(product.slug, color?.id);
  const image = product.images[0] ?? imagesFor(product, color?.id)[0];
  const off = discountPercent(product.price, product.mrp);
  const soldOut = stockOf(product) <= 0;
  // With more than one colour the customer picks it on the product page.
  const pickColour = product.colors.length > 1;

  const handleAdd = () => {
    add(key);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  // Buy Now: make sure it's in the cart (without adding a second one), then go to checkout.
  const handleBuy = () => {
    if (!items[key]) add(key);
    router.push("/checkout");
  };

  const btn =
    "relative z-10 inline-flex min-h-11! min-w-0 items-center justify-center gap-1.5! whitespace-nowrap rounded-md px-2! text-[clamp(0.85rem,0.8rem+0.15vw,0.95rem)] font-bold transition-colors";

  return (
    <article className="@container group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#6d4a2a] bg-surface transition-[translate,border-color,box-shadow] duration-300 ease-out hover:border-gold motion-safe:[@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-xl [@media(hover:hover)]:hover:shadow-black/50">
      <div className="relative aspect-square w-full overflow-hidden bg-surface-2">
        {image && (
          <Image
            src={image}
            alt=""
            fill
            sizes={sizes}
            className={`object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-105 ${
              soldOut ? "opacity-60" : ""
            }`}
          />
        )}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-surface to-transparent" />
        {product.code && (
          <span className="absolute bottom-1.5 left-3 rounded-md bg-linear-to-b from-[#efcf94] to-[#cf9d50] px-2.5 py-0.5 text-xs font-bold text-on-accent sm:left-4">
            {product.code}
          </span>
        )}
        {soldOut && (
          <span className="pointer-events-none absolute inset-x-0 top-0 bg-ink/85 py-1 text-center text-xs font-semibold text-on-accent">
            Out of stock
          </span>
        )}
        {/* Discount badge, hidden on phones where the small card gets crowded;
            the struck-through MRP still shows the discount there. */}
        {off > 0 && !soldOut && (
          <span className="pointer-events-none absolute top-2 left-2 hidden rounded bg-sand px-1.5 py-0.5 text-xs font-semibold text-gold sm:block">
            {off}% OFF
          </span>
        )}
      </div>

      <WishlistHeart slug={product.slug} name={product.name} />

      <div className="flex flex-1 flex-col gap-1 px-2.5 pt-2 pb-3 sm:px-4 sm:pb-4">
        <h3 className="line-clamp-2 font-serif text-[clamp(0.95rem,0.9rem+0.2vw,1.125rem)] leading-snug font-medium">
          {/* Stretched link: the whole card opens the product page */}
          <Link href={href} className="after:absolute after:inset-0 group-hover:text-gold">
            {product.name}
          </Link>
        </h3>

        {/* Price on its own line, then the two buttons in one row. On a narrow (mobile) card
            Add to Cart shrinks to a cart icon so Buy Now has room for its text. */}
        <div className="mt-auto flex flex-col gap-2 pt-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 leading-tight">
            <span className="text-[clamp(1rem,0.95rem+0.2vw,1.2rem)] font-bold whitespace-nowrap tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <span className="text-xs whitespace-nowrap text-muted line-through tabular-nums">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>

          {soldOut ? (
            <span className={`${btn} cursor-not-allowed border border-line bg-sand text-muted`}>Out of Stock</span>
          ) : pickColour ? (
            <Link href={href} className={`btn-gold ${btn}`}>
              Choose Colour
            </Link>
          ) : (
            <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-1.5 @[15rem]:grid-cols-2 @[15rem]:gap-2">
              <button
                type="button"
                onClick={handleAdd}
                aria-label={`Add ${product.name} to cart`}
                className={`btn-outline ${btn} w-11 @[15rem]:w-auto ${added ? "bg-gold/15" : ""}`}
              >
                {added ? (
                  <>
                    <CheckIcon className="size-5 @[15rem]:size-4" strokeWidth={2.4} />
                    <span className="hidden @[15rem]:inline">Added</span>
                  </>
                ) : (
                  <>
                    <CartIcon className="size-5 @[15rem]:hidden" />
                    <span className="hidden @[15rem]:inline">Add to Cart</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleBuy}
                aria-label={`Buy ${product.name} now`}
                className={`btn-gold ${btn}`}
              >
                Buy Now
              </button>
            </div>
          )}
          <span className="sr-only" aria-live="polite">
            {added ? `${product.name} added to cart` : ""}
          </span>
        </div>
      </div>
    </article>
  );
}
