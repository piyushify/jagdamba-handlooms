"use client";
import { useState } from "react";
import { FiMapPin, FiTruck } from "react-icons/fi";
import { delivery, rupees } from "@/lib/data";
import { shippingFor } from "@/lib/shipping";

export default function PincodeCheck({ price }: { price: number }) {
  const [pin, setPin] = useState("");
  const [res, setRes] = useState<ReturnType<typeof shippingFor> | "bad" | null>(null);
  const check = () => setRes(shippingFor(pin, price) ?? "bad");
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="flex items-center gap-2"><FiMapPin /> Check delivery</p>
      <form onSubmit={(e) => { e.preventDefault(); check(); }} className="mt-3 flex gap-2">
        <input value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, "").slice(0, 6)); setRes(null); }}
          inputMode="numeric" placeholder="Enter pincode" aria-label="Pincode" className="input" />
        <button className="btn btn-ghost">Check</button>
      </form>
      {res === "bad" && <p className="mt-3 text-sm text-accent">Please enter a valid 6-digit pincode.</p>}
      {res && res !== "bad" && (
        <p className="mt-3 flex items-start gap-2 text-sm text-muted">
          <FiTruck className="mt-0.5 shrink-0" />
          <span>Delivery to {res.zone} in {res.eta}. {res.fee === 0 ? "Free delivery." : `Delivery ${rupees(res.fee)}, free above ${rupees(delivery.freeAbove)}.`}</span>
        </p>
      )}
    </div>
  );
}
