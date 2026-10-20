import type { Metadata } from "next";
import CheckoutForm from "@/components/CheckoutForm";
import { getCustomer } from "@/lib/customer-auth";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const customer = await getCustomer();
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl">Checkout</h1>
      <CheckoutForm customer={customer ? { name: customer.name, email: customer.email } : null} />
    </div>
  );
}
