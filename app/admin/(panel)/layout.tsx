import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { logout } from "@/app/admin/actions";
import { site } from "@/lib/data";

export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Panel({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const link = "rounded-full px-4 py-1.5 text-sm hover:bg-soft";
  return (
    <div>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <p className="text-lg">{site.name} · Admin</p>
          <nav className="flex flex-wrap items-center gap-1">
            <Link href="/admin" className={link}>Dashboard</Link>
            <Link href="/admin/orders" className={link}>Orders</Link>
            <Link href="/admin/products" className={link}>Products</Link>
            <Link href="/admin/coupons" className={link}>Coupons</Link>
            <Link href="/" className={link}>View shop</Link>
            <form action={logout}><button className={link}>Log out</button></form>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-8">{children}</div>
    </div>
  );
}
