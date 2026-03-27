import clsx from "clsx";

export function cn(...classes: Array<string | false | null | undefined>) {
  return clsx(classes);
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export function formatOrderType(type: "DELIVERY" | "PICKUP") {
  return type === "DELIVERY" ? "Delivery" : "Pickup";
}

export function formatOrderStatus(status: "PENDING" | "PREPARING" | "PREPARED") {
  return status.charAt(0) + status.slice(1).toLowerCase();
}
