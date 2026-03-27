import Link from "next/link";
import { Storefront } from "@/components/storefront";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function Home() {
  const products = await prisma.product.findMany({ where: { active: true }, orderBy: [{ featured: "desc" }, { createdAt: "desc" }] });
  const featured = products.filter((product) => product.featured).slice(0, 3);

  return (
    <main className="pb-16">
      <section className="section-shell grid gap-8 px-0 py-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-12">
        <div className="glass overflow-hidden rounded-[2rem] p-8 md:p-10">
          <div className="pill mb-5">Fresh delivery in under 45 minutes</div>
          <h1 className="max-w-2xl text-4xl font-black tracking-tight md:text-6xl">Beautiful grocery shopping for busy homes.</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[var(--muted)] md:text-lg">Shop farm-fresh produce, pantry staples, and deli favorites. Add items to your basket, choose delivery or pickup, and place your order in seconds.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#shop" className="btn-primary">Start shopping</a>
            <Link href="/admin" className="btn-secondary">Open admin panel</Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[{ label: "Products", value: `${products.length}+` }, { label: "Avg basket prep", value: "12 min" }, { label: "Same-day slots", value: "24/7" }].map((stat) => (
              <div key={stat.label} className="rounded-3xl bg-white/70 p-4">
                <div className="text-2xl font-black">{stat.value}</div>
                <div className="text-sm text-[var(--muted)]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          {featured.map((item, index) => (
            <div key={item.id} className={`glass rounded-[1.75rem] p-6 ${index === 0 ? "lg:translate-x-0" : index === 1 ? "lg:translate-x-8" : "lg:translate-x-16"}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="pill mb-3">{item.category}</div>
                  <h2 className="text-2xl font-bold">{item.name}</h2>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.description}</p>
                </div>
                <div className="rounded-full bg-[var(--accent-soft)] px-3 py-2 font-bold text-[var(--accent-strong)]">{formatCurrency(item.price)}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Storefront products={products} />
    </main>
  );
}
