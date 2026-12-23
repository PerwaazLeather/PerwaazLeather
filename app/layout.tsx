import type { Metadata } from "next";
import { Lato, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Parwaaz Leather | Premium Buffalo Leather Goods",
  description:
    "Shop premium buffalo leather watch cases, backpacks, handbags and accessories, handcrafted in Kanpur, India.",
};

// The storefront frame is in app/(store)/layout.tsx; the admin panel has its own.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${lato.variable} ${sourceSerif.variable}`}>
      <body className="min-h-screen">{children}
      </body>
    </html>
  );
}
