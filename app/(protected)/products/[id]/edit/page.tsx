import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import EditProductForm from "./EditProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  console.log("RAW PARAMS RECEIVED:", params);

  const resolvedParams = await params;
  console.log("RESOLVED PARAMS:", resolvedParams);

  const rawId = resolvedParams.id;
  console.log("Raw ID from URL:", rawId);

  const productId = parseInt(rawId, 10);
  console.log("Parsed productId:", productId, "(isNaN?", isNaN(productId), ")");

  if (isNaN(productId) || productId <= 0) {
    console.log("Invalid ID → forcing 404");
    notFound();
  }

  console.log("Querying product with ID:", productId);

  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  console.log("Query result:", product);

  if (!product) {
    console.log("Product not found in database → forcing 404");
    notFound();
  }

  console.log("Product found → rendering form");

  return <EditProductForm product={product} />;
}
