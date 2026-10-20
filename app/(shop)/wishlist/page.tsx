import type { Metadata } from "next";
import WishlistView from "@/components/WishlistView";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Wishlist" };
export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl">Your wishlist</h1>
      <WishlistView products={await getProducts()} />
    </div>
  );
}
