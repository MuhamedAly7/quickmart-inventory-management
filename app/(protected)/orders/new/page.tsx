import prisma from "@/lib/prisma";
import NewOrderForm from "./NewOrderForm";

export default async function NewOrderPage() {
  const products = await prisma.product.findMany({
    select: {
      id: true,
      name: true,
      price: true,
      quantity: true,
      status: true,
    },
    orderBy: { name: "asc" },
  });

  return <NewOrderForm products={products} />;
}
