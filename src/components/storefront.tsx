"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { cn, formatCurrency } from "@/lib/utils";
import type { BasketItem, Product } from "@/types/store";

export function Storefront({ products }: { products: Product[] }) {
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [checkoutType, setCheckoutType] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ customerName: "", customerPhone: "", customerEmail: "", address: "", note: "" });

  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map((p) => p.category)))], [products]);
  const [activeCategory, setActiveCategory] = useState("All");

  const visibleProducts = activeCategory === "All" ? products : products.filter((p) => p.category === activeCategory);
  const subtotal = basket.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const serviceFee = basket.length > 0 && checkoutType === "DELIVERY" ? 4.99 : 0;
  const total = subtotal + serviceFee;

  function addToBasket(product: Product) {
    setBasket((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      if (existing) return current.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...current, { product, quantity: 1 }];
    });
  }

  function updateQuantity(productId: string, delta: number) {
    setBasket((current) => current.flatMap((item) => {
      if (item.product.id !== productId) return [item];
      const quantity = item.quantity + delta;
      return quantity <= 0 ? [] : [{ ...item, quantity }];
    }));
  }

  async function placeOrder() {
    setSuccess(null);
    setError(null);
    if (basket.length === 0) return setError("Please add at least one product.");
    if (!form.customerName.trim() || !form.customerPhone.trim()) return setError("Name and phone are required.");
    if (checkoutType === "DELIVERY" && !form.address.trim()) return setError("Delivery address is required.");

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.customerName,
          customerPhone: form.customerPhone,
          customerEmail: form.customerEmail || undefined,
          type: checkoutType,
          address: checkoutType === "DELIVERY" ? form.address : undefined,
          note: form.note || undefined,
          items: basket.map((item) => ({ productId: item.product.id, quantity: item.quantity })),
        }),
      });

      if (!res.ok) throw new Error("Could not place the order.");
      const data = await res.json();
      setSuccess(`Order ${data.order.id.slice(-6).toUpperCase()} placed successfully.`);
      setBasket([]);
      setForm({ customerName: "", customerPhone: "", customerEmail: "", address: "", note: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="shop" className="section-shell grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="pill mb-3">Shop groceries</div>
            <h2 className="text-3xl font-black">Everything you need this week</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button type="button" key={category} onClick={() => setActiveCategory(category)} className={cn("rounded-full px-4 py-2 text-sm font-semibold transition", activeCategory === category ? "bg-[var(--accent-strong)] text-white" : "bg-white/75 border border-[var(--border)]")}>{category}</button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleProducts.map((product, index) => (
            <motion.article key={product.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.35, delay: index * 0.04 }} className="glass rounded-[1.75rem] p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="text-4xl">{product.image ?? "🛒"}</div>
                {product.featured && <div className="pill">Featured</div>}
              </div>
              <div className="mt-4">
                <div className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">{product.category}</div>
                <h3 className="mt-2 text-xl font-bold">{product.name}</h3>
                <p className="mt-2 min-h-16 text-sm leading-6 text-[var(--muted)]">{product.description}</p>
              </div>
              <div className="mt-5 flex items-center justify-between gap-3">
                <div className="text-lg font-black">{formatCurrency(product.price)}</div>
                <button type="button" className="btn-primary" onClick={() => addToBasket(product)}>Add</button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      <aside className="glass sticky top-6 h-fit rounded-[2rem] p-5 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="pill mb-2">Basket</div>
            <h3 className="text-2xl font-black">Ready to checkout</h3>
          </div>
          <div className="rounded-full bg-white px-3 py-2 text-sm font-bold">{basket.reduce((sum, item) => sum + item.quantity, 0)} items</div>
        </div>

        <div className="mt-5 space-y-3">
          <AnimatePresence initial={false}>
            {basket.length === 0 ? <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-3xl border border-dashed border-[var(--border)] p-5 text-sm text-[var(--muted)]">Your basket is empty. Add a few groceries to get started.</motion.div> : basket.map((item) => (
              <motion.div key={item.product.id} layout initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} className="rounded-3xl bg-white/85 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold">{item.product.name}</div>
                    <div className="text-sm text-[var(--muted)]">{formatCurrency(item.product.price)} each</div>
                  </div>
                  <div className="text-2xl">{item.product.image ?? "🛍️"}</div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-white px-2 py-1">
                    <button type="button" className="size-8 rounded-full bg-[var(--accent-soft)]" onClick={() => updateQuantity(item.product.id, -1)}>-</button>
                    <span className="w-6 text-center font-bold">{item.quantity}</span>
                    <button type="button" className="size-8 rounded-full bg-[var(--accent-soft)]" onClick={() => updateQuantity(item.product.id, 1)}>+</button>
                  </div>
                  <div className="font-black">{formatCurrency(item.product.price * item.quantity)}</div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="mt-6 space-y-4 border-t border-[var(--border)] pt-6">
          <div>
            <div className="mb-3 text-sm font-bold uppercase tracking-[0.24em] text-[var(--muted)]">Fulfilment</div>
            <div className="grid grid-cols-2 gap-2">
              {(["DELIVERY", "PICKUP"] as const).map((type) => (
                <button type="button" key={type} className={cn("rounded-2xl px-4 py-3 font-bold transition", checkoutType === type ? "bg-[var(--accent-strong)] text-white" : "border border-[var(--border)] bg-white/80")} onClick={() => setCheckoutType(type)}>{type === "DELIVERY" ? "Delivery" : "Pickup"}</button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <input className="field" placeholder="Full name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
            <input className="field" placeholder="Phone number" value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} />
            <input className="field" placeholder="Email (optional)" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} />
            {checkoutType === "DELIVERY" && <textarea className="field min-h-24" placeholder="Delivery address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />}
            <textarea className="field min-h-24" placeholder="Order note (optional)" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </div>

          <div className="rounded-3xl bg-white/80 p-4 text-sm">
            <div className="flex justify-between"><span className="text-[var(--muted)]">Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            <div className="mt-2 flex justify-between"><span className="text-[var(--muted)]">{checkoutType === "DELIVERY" ? "Delivery fee" : "Pickup fee"}</span><span>{formatCurrency(serviceFee)}</span></div>
            <div className="mt-3 flex justify-between text-lg font-black"><span>Total</span><span>{formatCurrency(total)}</span></div>
          </div>

          {error && <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          {success && <div className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent-strong)]">{success}</div>}

          <button type="button" className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60" disabled={loading} onClick={placeOrder}>{loading ? "Placing order..." : `Place ${checkoutType === "DELIVERY" ? "delivery" : "pickup"} order`}</button>
        </div>
      </aside>
    </section>
  );
}
