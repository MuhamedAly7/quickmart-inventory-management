"use server";

import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function createProduct(prevState: unknown, formData: FormData) {
  const name = (formData.get("name") as string)?.trim() || "";
  const category = (formData.get("category") as string)?.trim() || null;
  const priceRaw = formData.get("price") as string;
  const quantityRaw = formData.get("quantity") as string;

  const price = parseFloat(priceRaw);
  const quantity = parseInt(quantityRaw) || 0;

  // Validation
  const errors: string[] = [];

  if (!name) {
    errors.push("Product name is required");
  } else if (name.length < 3) {
    errors.push("Product name must be at least 3 characters long");
  }

  if (category && category.length < 3) {
    errors.push("Category (if provided) must be at least 3 characters long");
  }

  if (isNaN(price) || price <= 0) {
    errors.push("Price must be a number greater than 0");
  }

  if (errors.length > 0) {
    return { error: errors.join(". ") }; // Show all errors in one message
  }

  // Create product
  await prisma.product.create({
    data: {
      name,
      category: category || null,
      price,
      quantity,
      status: quantity < 10 ? "low_stock" : "normal",
    },
  });

  // Success → redirect
  redirect("/products");
}

export async function updateProduct(prevState: unknown, formData: FormData) {
  const id = parseInt(formData.get("id") as string);
  const name = (formData.get("name") as string)?.trim() || "";
  const category = (formData.get("category") as string)?.trim() || null;
  const price = parseFloat(formData.get("price") as string);
  const quantity = parseInt(formData.get("quantity") as string) || 0;

  const errors: string[] = [];

  if (!name) errors.push("Product name is required");
  else if (name.length < 3)
    errors.push("Product name must be at least 3 characters");

  if (category && category.length < 3)
    errors.push("Category must be at least 3 characters");

  if (isNaN(price) || price <= 0)
    errors.push("Price must be a positive number");

  if (errors.length > 0) {
    return { error: errors.join(". ") };
  }

  console.log("quantity:", quantity);

  await prisma.product.update({
    where: { id },
    data: {
      name,
      category,
      price,
      quantity,
      status: quantity < 1 ? "low_stock" : "normal",
    },
  });

  redirect("/products");
}

export async function deleteProduct(formData: FormData) {
  "use server";

  const id = parseInt(formData.get("id") as string);

  try {
    await prisma.product.delete({
      where: { id },
    });
    // Optional: revalidatePath('/products') if using revalidation
  } catch (error) {
    console.error("Delete failed:", error);
    // For now, since it's client-side confirm, we just log
  }
}
