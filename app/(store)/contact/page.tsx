import type { Metadata } from "next";
import ContactView from "@/app/components/ContactView";
import { getPageContent, getSettings } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "Contact Us | Parwaaz Leather",
  description:
    "Contact Parwaaz Leather for help with a product or an order.",
};

export default async function ContactPage() {
  const [{ contact }, { store }] = await Promise.all([getPageContent(), getSettings()]);
  return <ContactView content={contact} store={store} />;
}
