import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const order = await prisma.order.update({ where: { id }, data: { status: "PREPARED" } });
  return NextResponse.json({ order });
}
