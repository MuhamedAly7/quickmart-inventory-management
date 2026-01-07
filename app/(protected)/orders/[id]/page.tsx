import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../../components/ui/card";
import { Badge } from "../../../../components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../components/ui/table";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>; // ← params is now Promise
}) {
  // Await the params (required in Next.js 15+)
  const { id } = await params;

  console.log("Order details page - Raw ID from params:", id);

  const orderId = parseInt(id, 10);
  console.log("Parsed order ID:", orderId, "(isNaN?", isNaN(orderId), ")");

  if (isNaN(orderId) || orderId <= 0) {
    console.log("Invalid order ID - forcing 404");
    notFound();
  }

  console.log("Querying order with ID:", orderId);

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      staff: { select: { fullName: true } },
      items: {
        include: { product: { select: { name: true, price: true } } },
      },
    },
  });

  console.log("Found order:", order ? "Found" : "Not found");

  if (!order) {
    console.log("Order not found in DB for ID:", orderId);
    notFound();
  }

  const totalValue = order.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/orders">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-3xl font-bold">Order #{order.id}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Badge
              variant={order.type === "sell" ? "default" : "secondary"}
              className="text-lg"
            >
              {order.type.toUpperCase()}
            </Badge>
            <span className="text-muted-foreground">
              by {order.staff.fullName}
            </span>
          </CardTitle>
          <div className="text-sm text-muted-foreground">
            Date: {new Date(order.date).toLocaleString()}
          </div>
          <div className="text-sm">
            {order.type === "sell" ? "Customer" : "Supplier"}:{" "}
            {order.customerName || "N/A"}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.product.name}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>${item.product.price.toFixed(2)}</TableCell>
                  <TableCell>
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="text-right font-bold text-lg">
            Total Value: ${totalValue.toFixed(2)}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
