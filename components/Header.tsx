"use client";
import Link from "next/link";
import { FiHeart, FiShoppingBag, FiUser } from "react-icons/fi";
import ThemeToggle from "./ThemeToggle";
import { useCart, useHydrated } from "@/lib/store";
import { site } from "@/lib/data";

const btn = "relative grid h-10 w-10 place-items-center rounded-full border border-line bg-surface hover:border-ink";
const badge = "absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs text-on-accent";

export default function Header() {
  const ready = useHydrated();
  const count = useCart((s) => s.lines.reduce((a, l) => a + l.qty, 0));
  const wish = useCart((s) => s.wishlist.length);
  const setOpen = useCart((s) => s.setOpen);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 text-lg font-semibold tracking-tight sm:text-xl">
          <span className="hidden h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent text-on-accent min-[400px]:grid">J</span>
          <span className="whitespace-nowrap">{site.name}</span>
        </Link>
        <nav className="hidden gap-6 text-muted lg:flex">
          <Link href="/#shop" className="hover:text-ink">Shop</Link>
          <Link href="/track" className="hover:text-ink">Track order</Link>
          <Link href="/#about" className="hover:text-ink">About</Link>
          <Link href="/#contact" className="hover:text-ink">Contact</Link>
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <Link href="/account" aria-label="My account" title="My account" className={`${btn} hidden min-[400px]:grid`}><FiUser size={18} /></Link>
          <Link href="/wishlist" aria-label="Wishlist" className={`${btn} hidden min-[400px]:grid`}>
            <FiHeart size={18} />{ready && wish > 0 && <span className={badge}>{wish}</span>}
          </Link>
          <button onClick={() => setOpen(true)} aria-label="Open cart" className={btn}>
            <FiShoppingBag size={18} />{ready && count > 0 && <span className={badge}>{count}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
