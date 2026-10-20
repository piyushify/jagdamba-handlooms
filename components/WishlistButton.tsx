"use client";
import { FiHeart } from "react-icons/fi";
import { useCart, useHydrated } from "@/lib/store";

export default function WishlistButton({ slug, className = "" }: { slug: string; className?: string }) {
  const ready = useHydrated();
  const on = useCart((s) => s.wishlist.includes(slug));
  const toggle = useCart((s) => s.toggleWish);
  const active = ready && on;
  return (
    <button onClick={() => toggle(slug)} aria-label={active ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={active}
      className={`grid h-9 w-9 place-items-center rounded-full bg-surface/90 shadow-sm hover:text-accent ${active ? "text-accent" : "text-muted"} ${className}`}>
      <FiHeart size={18} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
