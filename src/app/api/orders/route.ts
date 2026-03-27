import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const orders = await prisma.order.findMany({ include: { items: { include: { product: true } } }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { customerName, customerPhone, customerEmail, type, address, note, items } = body as {
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
    type?: "DELIVERY" | "PICKUP";
    address?: string;
    note?: string;
    items?: Array<{ productId: string; quantity: number }>;
  };

  if (!customerName || !customerPhone || !type || !items?.length) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  if (type === "DELIVERY" && !address) {
    return NextResponse.json({ error: "Address required for delivery." }, { status: 400 });
  }

  const productIds = items.map((item) => item.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds }, active: true } });
  const productMap = new Map(products.map((product) => [product.id, product]));

  const normalizedItems = items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) throw new Error(`Invalid product: ${item.productId}`);
    return { productId: product.id, quantity: Math.max(1, Number(item.quantity) || 1), price: product.price };
  });

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal + (type === "DELIVERY" ? 4.99 : 0);

  const order = await prisma.order.create({
    data: {
      customerName,
      customerPhone,
      customerEmail: customerEmail || null,
      type,
      address: type === "DELIVERY" ? address ?? null : null,
      note: note || null,
      total,
      status: "PENDING",
      items: { create: normalizedItems },
    },
    include: { items: true },
  });

  return NextResponse.json({ order }, { status: 201 });
}
