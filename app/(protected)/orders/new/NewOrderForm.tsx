"use client";

import { useActionState, useState } from "react";
import { createOrder } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import { Input } from "../../../../components/ui/input";
import { Label } from "../../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown, Plus, Trash2, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../../components/ui/card";

type Product = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  status: string;
};

type Item = {
  productId: number;
  quantity: number;
  product?: Product;
};

type FormState = { error?: string } | undefined;

type Props = {
  products: Product[];
};

export default function NewOrderForm({ products }: Props) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    createOrder,
    undefined
  );

  const [type, setType] = useState<"sell" | "purchase">("sell");
  const [customerName, setCustomerName] = useState("");
  const [items, setItems] = useState<Item[]>([{ productId: 0, quantity: 1 }]);

  // Define getProductById EARLY (before it's used)
  const getProductById = (id: number) => products.find((p) => p.id === id);

  // Now use it safely
  const isOversell = items.some(
    (item) =>
      type === "sell" &&
      item.productId > 0 &&
      (getProductById(item.productId)?.quantity ?? 0) < item.quantity
  );
  const isMissingProduct = items.some((item) => item.productId === 0);
  const isMissingName = customerName.trim() === "";

  const isFormInvalid = isOversell || isMissingProduct || isMissingName;

  const addItem = () => setItems([...items, { productId: 0, quantity: 1 }]);

  const removeItem = (index: number) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (
    index: number,
    field: "productId" | "quantity",
    value: number
  ) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  // Total value preview
  const totalValue = items.reduce((sum, item) => {
    const prod = getProductById(item.productId);
    return sum + (prod ? prod.price * item.quantity : 0);
  }, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/orders">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <h1 className="text-3xl font-bold">Create New Order</h1>
        </div>
        <div className="text-sm text-muted-foreground">
          Total value:{" "}
          <span className="font-semibold">${totalValue.toFixed(2)}</span>
        </div>
      </div>

      <Card className="shadow-md">
        <CardHeader className="pb-4">
          <CardTitle>Order Information</CardTitle>
          <CardDescription>
            Choose type, enter customer/supplier, and add products. Stock
            updates automatically.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-8">
          <form action={formAction} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="type">Order Type *</Label>
                <Select
                  name="type"
                  value={type}
                  onValueChange={(v) => setType(v as "sell" | "purchase")}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sell">Sell</SelectItem>
                    <SelectItem value="purchase">Purchase</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerName">
                  {type === "sell" ? "Customer" : "Supplier"} Name *
                </Label>
                <Input
                  id="customerName"
                  name="customerName"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={type === "sell" ? "John Doe" : "ABC Supplier"}
                  className="h-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Order Items</h3>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={addItem}
                >
                  <Plus className="h-4 w-4 mr-2" /> Add Item
                </Button>
              </div>

              {items.map((item, index) => (
                <Card key={index} className="p-4 bg-muted/40">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    <div className="md:col-span-5 space-y-2">
                      <Label>Product *</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className="w-full justify-between h-10"
                          >
                            {item.productId
                              ? getProductById(item.productId)?.name ||
                                "Select product..."
                              : "Select product..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                          <Command>
                            <CommandInput
                              placeholder="Search product..."
                              className="h-9"
                            />
                            <CommandList>
                              <CommandEmpty>No product found.</CommandEmpty>
                              <CommandGroup>
                                {products.map((prod) => (
                                  <CommandItem
                                    key={prod.id}
                                    value={prod.name}
                                    onSelect={() =>
                                      updateItem(index, "productId", prod.id)
                                    }
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        item.productId === prod.id
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    {prod.name} (Stock: {prod.quantity},{" "}
                                    {prod.status === "low_stock"
                                      ? "Low"
                                      : "Normal"}
                                    )
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      <input
                        type="hidden"
                        name={`items[${index}][productId]`}
                        value={item.productId}
                      />
                    </div>

                    <div className="md:col-span-3 space-y-2">
                      <Label>Quantity *</Label>
                      <Input
                        type="number"
                        name={`items[${index}][quantity]`}
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(
                            index,
                            "quantity",
                            parseInt(e.target.value) || 1
                          )
                        }
                        min="1"
                        className="h-10"
                        required
                      />
                    </div>

                    <div className="md:col-span-2 flex flex-col justify-end">
                      <div className="text-sm text-muted-foreground">
                        {item.productId > 0
                          ? `$ ${getProductById(item.productId)!.price.toFixed(
                              2
                            )} each`
                          : "-"}
                      </div>
                    </div>

                    <div className="md:col-span-2 flex justify-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(index)}
                        disabled={items.length === 1}
                        className="text-destructive hover:text-destructive/90"
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>

                  {/* Oversell warning */}
                  {type === "sell" &&
                    item.productId > 0 &&
                    item.quantity >
                      (getProductById(item.productId)?.quantity ?? 0) && (
                      <p className="text-red-600 text-sm mt-2">
                        Warning: Not enough stock (available:{" "}
                        {getProductById(item.productId)?.quantity ?? 0},
                        requested: {item.quantity})
                      </p>
                    )}
                </Card>
              ))}
            </div>

            {/* Form feedback */}
            {state?.error && (
              <div className="bg-destructive/10 p-4 rounded-md text-red-700">
                {state.error}
              </div>
            )}

            {/* Submit buttons */}
            <div className="flex justify-end gap-4 pt-4 border-t">
              <Button variant="outline" asChild>
                <Link href="/orders">Cancel</Link>
              </Button>
              <Button
                type="submit"
                disabled={isPending || isFormInvalid}
                // className="min-w-[140px]"
              >
                {isPending ? "Creating..." : "Create Order"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
