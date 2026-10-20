import type { Metadata } from "next";
import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { getCustomer } from "@/lib/customer-auth";
import { redirect } from "next/navigation";
export const metadata: Metadata = { title: "Sign in" };
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : "/account";
  if (await getCustomer()) redirect("/account");
  return <section className="mx-auto grid min-h-[70vh] max-w-5xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:px-6">
    <div className="hero-wash rounded-[2rem] p-8 sm:p-12"><p className="section-kicker">Your account</p><h1 className="mt-4 text-4xl sm:text-5xl">Welcome back.</h1><p className="mt-4 max-w-sm text-muted">Sign in to keep your shopping details and orders together.</p><Link href="/track" className="mt-7 inline-flex text-sm font-semibold text-accent underline-offset-4 hover:underline">Track an order without signing in →</Link></div>
    <div className="mx-auto w-full max-w-md py-3"><h2 className="text-3xl">Sign in</h2><p className="mt-2 text-sm text-muted">Use the email and password for your account.</p><AuthForm mode="login" redirectTo={safeNext} /></div>
  </section>;
}
