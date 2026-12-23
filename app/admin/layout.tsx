import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin | Parwaaz Leather", template: "%s | Admin | Parwaaz Leather" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
