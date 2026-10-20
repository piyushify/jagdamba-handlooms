import { delivery } from "./data";

// Pure function: used in the browser (pincode checker) and on the server (pricing).
export function shippingFor(pincode: string, amount: number) {
  if (!/^[1-9]\d{5}$/.test(pincode)) return null;
  const zone = delivery.zones.find((z) => z.prefixes.some((p) => pincode.startsWith(p))) ?? delivery.rest;
  const free = amount >= delivery.freeAbove;
  return { zone: zone.name, eta: zone.eta, fee: free ? 0 : zone.fee, free };
}
