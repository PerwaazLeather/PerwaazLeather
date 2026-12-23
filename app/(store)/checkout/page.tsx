import type { Metadata } from "next";
import { env } from "@/lib/server/env";
import CheckoutView from "./CheckoutView";

export const metadata: Metadata = {
  title: "Checkout | Parwaaz Leather",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <main>
      <CheckoutView onlinePayment={env.razorpayEnabled} />
    </main>
  );
}
