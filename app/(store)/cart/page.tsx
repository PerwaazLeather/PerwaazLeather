import type { Metadata } from "next";
import CartView from "./CartView";

export const metadata: Metadata = {
  title: "Your Cart | Perwaaz Leather",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <main>
      <CartView />
    </main>
  );
}
