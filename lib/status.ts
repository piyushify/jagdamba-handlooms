export const STATUSES = ["PENDING", "PLACED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
export type Status = (typeof STATUSES)[number];
export const statusLabel: Record<Status, string> = {
  PENDING: "Awaiting payment", PLACED: "Order placed", PACKED: "Packed", SHIPPED: "Shipped", DELIVERED: "Delivered", CANCELLED: "Cancelled",
};

export const fmt = (d: Date) => d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
