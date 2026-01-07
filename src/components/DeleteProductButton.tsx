"use client";

import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteProduct } from "@/actions/products";

type Props = {
  productId: number;
  productName: string;
};

export default function DeleteProductButton({ productId, productName }: Props) {
  const handleDelete = async () => {
    if (!confirm(`Delete "${productName}"? This cannot be undone.`)) return;

    const formData = new FormData();
    formData.append("id", productId.toString());

    await deleteProduct(formData);

    // Refresh the page to show updated list (simple way)
    window.location.reload();
  };

  return (
    <Button variant="destructive" size="sm" onClick={handleDelete}>
      <Trash2 className="h-4 w-4 mr-1" /> Delete
    </Button>
  );
}
