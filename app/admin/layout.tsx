import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin | Perwaaz Leather", template: "%s | Admin | Perwaaz Leather" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
