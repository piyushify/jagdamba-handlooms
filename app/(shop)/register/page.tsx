import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCustomer } from "@/lib/customer-auth";
export const metadata: Metadata = { title: "Create an account" };
export default async function RegisterPage() {
  if (await getCustomer()) redirect("/account");
  return <section className="mx-auto grid min-h-[70vh] max-w-5xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:px-6">
    <div className="hero-wash rounded-[2rem] p-8 sm:p-12"><p className="section-kicker">Jagdamba Handlooms</p><h1 className="mt-4 text-4xl sm:text-5xl">A little closer to the things you love.</h1><p className="mt-4 max-w-sm text-muted">Create an account to make future shopping easier and keep your orders in one place.</p></div>
    <div className="mx-auto w-full max-w-md py-3"><h2 className="text-3xl">Create account</h2><p className="mt-2 text-sm text-muted">A few details and you're ready to go.</p><AuthForm mode="register" /></div>
  </section>;
}
