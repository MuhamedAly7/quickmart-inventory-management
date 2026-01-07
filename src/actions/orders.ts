"use server";

import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createOrder(prevState: unknown, formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const type = formData.get("type") as "sell" | "purchase";
  const customerName = (formData.get("customerName") as string)?.trim() || null;

  // Validation
  if (!type || !["sell", "purchase"].includes(type)) {
    return { error: "Invalid order type" };
  }

  // Collect items dynamically
  const items: { productId: number; quantity: number }[] = [];
  let index = 0;

  while (true) {
    const productIdStr = formData.get(`items[${index}][productId]`) as
      | string
      | null;
    const quantityStr = formData.get(`items[${index}][quantity]`) as
      | string
      | null;

    if (!productIdStr || !quantityStr) break;

    const productId = parseInt(productIdStr);
    const quantity = parseInt(quantityStr);

    if (isNaN(productId) || isNaN(quantity) || quantity <= 0) {
      return { error: `Invalid item at position ${index + 1}` };
    }

    items.push({ productId, quantity });
    index++;
  }

  if (items.length === 0) {
    return { error: "At least one item is required" };
  }

  await prisma.$transaction(async (tx) => {
    console.log(
      `[ORDER TX] Starting - Type: ${type}, Items: ${JSON.stringify(items)}`
    );

    // Create order
    const order = await tx.order.create({
      data: {
        type,
        customerName,
        staffId: user.id,
      },
    });
    console.log(`[ORDER TX] Order created - ID: ${order.id}`);

    for (const item of items) {
      console.log(
        `[ORDER TX] Processing item - productId: ${item.productId}, qty: ${item.quantity}`
      );

      const product = await tx.product.findUnique({
        where: { id: item.productId },
        select: { id: true, name: true, quantity: true, status: true },
      });

      if (!product) {
        console.log(`[ORDER TX] ERROR: Product ${item.productId} not found`);
        throw new Error(`Product ${item.productId} not found`);
      }

      console.log(
        `[ORDER TX] Before update - ${product.name}: qty=${product.quantity}, status=${product.status}`
      );

      let newQuantity = product.quantity;

      if (type === "sell") {
        newQuantity -= item.quantity;
        if (newQuantity < 0) {
          throw new Error(
            `Not enough stock for ${product.name} (avail: ${product.quantity}, req: ${item.quantity})`
          );
        }
      } else {
        newQuantity += item.quantity;
      }

      const newStatus = newQuantity < 1 ? "low_stock" : "normal";

      console.log(
        `[ORDER TX] Will update - new qty=${newQuantity}, new status=${newStatus}`
      );

      // Save order item
      await tx.orderItem.create({
        data: {
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
        },
      });

      // Update product (quantity + status)
      await tx.product.update({
        where: { id: item.productId },
        data: {
          quantity: newQuantity,
          status: newStatus,
        },
      });

      console.log(`[ORDER TX] Product ${item.productId} updated successfully`);
    }

    console.log("[ORDER TX] All items processed - committing transaction");
  });

  // After successful transaction → refresh pages that show products/orders
  revalidatePath("/products");
  revalidatePath("/orders");
  revalidatePath("/dashboard");

  redirect("/orders");
}
