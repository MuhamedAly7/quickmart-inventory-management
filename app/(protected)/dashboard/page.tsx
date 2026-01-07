import prisma from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const totalProducts = await prisma.product.count();

  const lowStock = await prisma.product.count({
    where: { status: "low_stock" },
  });

  const productsForValue = await prisma.product.findMany({
    select: { price: true, quantity: true },
  });
  const totalInventoryValue = productsForValue.reduce(
    (sum, p) => sum + p.price * p.quantity,
    0
  );

  const recentOrders = await prisma.order.findMany({
    take: 5,
    orderBy: { date: "desc" },
    include: { items: { include: { product: true } }, staff: true },
  });

  const totalOrders = await prisma.order.count();

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Total Products</CardTitle>
          </CardHeader>
          <CardContent className="text-4xl font-bold">
            {totalProducts}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Low Stock</CardTitle>
          </CardHeader>
          <CardContent className="text-4xl font-bold text-red-600">
            {lowStock}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inventory Value</CardTitle>
          </CardHeader>
          <CardContent className="text-4xl font-bold">
            ${totalInventoryValue.toFixed(2)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Total Orders</CardTitle>
          </CardHeader>
          <CardContent className="text-4xl font-bold">
            {totalOrders}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <p className="text-center text-gray-500 py-6">No recent orders</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead>Total Value</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>#{order.id}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          order.type === "sell" ? "default" : "secondary"
                        }
                      >
                        {order.type.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(order.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{order.staff.fullName}</TableCell>
                    <TableCell>
                      $
                      {order.items
                        .reduce(
                          (sum, item) =>
                            sum + (item.product?.price ?? 0) * item.quantity,
                          0
                        )
                        .toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/orders/${order.id}`}>View</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
