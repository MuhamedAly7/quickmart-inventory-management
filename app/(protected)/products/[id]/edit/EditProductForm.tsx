"use client";

import { useActionState } from "react";
import { updateProduct } from "@/actions/products";
import { Button } from "@/components/ui/button";
import { Input } from "../../../../../components/ui/input";
import { Label } from "../../../../../components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../../../components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

type FormState = { error?: string; success?: boolean } | undefined;

type Props = {
  product: any;
};

export default function EditProductForm({ product }: Props) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    updateProduct,
    undefined
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/products">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-3xl font-bold">Edit Product</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Update {product.name}</CardTitle>
          <CardDescription>
            Modify the product details. Quantity changes will auto-update
            status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-6">
            <input type="hidden" name="id" value={product.id} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={product.name}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  name="category"
                  defaultValue={product.category || ""}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price *</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  defaultValue={product.price}
                  required
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  defaultValue={product.quantity}
                  required
                  min="0"
                />
              </div>
            </div>

            {state?.error && (
              <p className="text-red-600 text-sm">{state.error}</p>
            )}
            {state?.success && (
              <p className="text-green-600 text-sm">
                Product updated successfully!
              </p>
            )}

            <div className="flex justify-end gap-4">
              <Button variant="outline" asChild>
                <Link href="/products">Cancel</Link>
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Updating..." : "Update Product"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
