import { prisma } from "@/lib/prisma";
import { formatCurrency, formatOrderStatus, formatOrderType } from "@/lib/utils";
import { revalidatePath } from "next/cache";

async function createProduct(formData: FormData) {
  "use server";

  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const image = String(formData.get("image") || "").trim();
  const price = Number(formData.get("price") || 0);
  const featured = formData.get("featured") === "on";

  if (!name || !description || !category || !price) return;

  await prisma.product.create({ data: { name, description, category, image: image || null, price, featured, active: true } });
  revalidatePath("/");
  revalidatePath("/admin");
}

async function markPrepared(formData: FormData) {
  "use server";
  const orderId = String(formData.get("orderId") || "");
  if (!orderId) return;
  await prisma.order.update({ where: { id: orderId }, data: { status: "PREPARED" } });
  revalidatePath("/admin");
}

export default async function AdminPage() {
  const [products, orders] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.order.findMany({ include: { items: { include: { product: true } } }, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <main className="section-shell py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="pill mb-3">Admin panel</div>
          <h1 className="text-4xl font-black">Store operations dashboard</h1>
          <p className="mt-2 text-[var(--muted)]">Add products, review incoming orders, and mark them prepared.</p>
        </div>
        <a href="/" className="btn-secondary">Back to storefront</a>
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <section className="glass rounded-[2rem] p-6">
          <h2 className="text-2xl font-black">Add a new product</h2>
          <form action={createProduct} className="mt-5 space-y-3">
            <input name="name" className="field" placeholder="Product name" required />
            <textarea name="description" className="field min-h-24" placeholder="Description" required />
            <input name="category" className="field" placeholder="Category" required />
            <input name="price" className="field" placeholder="Price" type="number" step="0.01" min="0" required />
            <input name="image" className="field" placeholder="Emoji or short icon, e.g. 🍎" />
            <label className="flex items-center gap-3 rounded-2xl bg-white/75 px-4 py-3 font-medium">
              <input name="featured" type="checkbox" /> Feature on homepage
            </label>
            <button type="submit" className="btn-primary w-full">Add product</button>
          </form>
        </section>

        <div className="space-y-6">
          <section className="glass rounded-[2rem] p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-black">Products</h2>
              <span className="rounded-full bg-white px-3 py-2 text-sm font-bold">{products.length} total</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <div key={product.id} className="rounded-3xl bg-white/80 p-4">
                  <div className="flex items-start justify-between">
                    <div className="text-3xl">{product.image ?? "🛒"}</div>
                    {product.featured && <div className="pill">Featured</div>}
                  </div>
                  <div className="mt-3 text-sm uppercase tracking-[0.2em] text-[var(--muted)]">{product.category}</div>
                  <div className="mt-1 text-lg font-bold">{product.name}</div>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{product.description}</p>
                  <div className="mt-3 font-black">{formatCurrency(product.price)}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="glass rounded-[2rem] p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-black">Orders</h2>
              <span className="rounded-full bg-white px-3 py-2 text-sm font-bold">{orders.length} received</span>
            </div>
            <div className="space-y-4">
              {orders.length === 0 && <div className="rounded-3xl border border-dashed border-[var(--border)] p-5 text-[var(--muted)]">No orders yet.</div>}
              {orders.map((order) => (
                <div key={order.id} className="rounded-[1.75rem] bg-white/85 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap gap-2">
                        <span className="pill">{formatOrderType(order.type)}</span>
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-bold text-amber-700">{formatOrderStatus(order.status)}</span>
                      </div>
                      <h3 className="mt-3 text-xl font-black">{order.customerName}</h3>
                      <p className="mt-1 text-sm text-[var(--muted)]">{order.customerPhone} {order.customerEmail ? `• ${order.customerEmail}` : ""}</p>
                      {order.address && <p className="mt-1 text-sm text-[var(--muted)]">{order.address}</p>}
                      {order.note && <p className="mt-1 text-sm text-[var(--muted)]">Note: {order.note}</p>}
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-[var(--muted)]">Order total</div>
                      <div className="text-2xl font-black">{formatCurrency(order.total)}</div>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2 md:grid-cols-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between rounded-2xl bg-[var(--background)] px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{item.product.image ?? "🛍️"}</span>
                          <div>
                            <div className="font-bold">{item.product.name}</div>
                            <div className="text-sm text-[var(--muted)]">Qty {item.quantity}</div>
                          </div>
                        </div>
                        <span className="font-bold">{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  {order.status !== "PREPARED" && (
                    <form action={markPrepared} className="mt-4">
                      <input type="hidden" name="orderId" value={order.id} />
                      <button type="submit" className="btn-primary">Mark prepared</button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
