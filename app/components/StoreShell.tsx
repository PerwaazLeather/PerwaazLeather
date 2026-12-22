import type { ReactNode } from "react";
import { getStoreData } from "@/lib/server/catalog";
import { CartProvider } from "./CartContext";
import Footer from "./Footer";
import MobileTabBar from "./MobileTabBar";
import Navbar from "./Navbar";
import { StoreProvider } from "./StoreContext";
import { WishlistProvider } from "./WishlistContext";

/** The storefront frame: data providers, navbar, footer and tab bar. */
export default async function StoreShell({ children }: { children: ReactNode }) {
  const data = await getStoreData();
  return (
    <StoreProvider value={data}>
      <CartProvider>
        <WishlistProvider>
          {/* .storefront switches on the dark theme in globals.css */}
          <div className="storefront">
            <Navbar />
            {children}
            <Footer store={data.store} categories={data.categories} />
            <MobileTabBar />
          </div>
        </WishlistProvider>
      </CartProvider>
    </StoreProvider>
  );
}
