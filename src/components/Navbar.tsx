"use client";

import Link from "next/link";
import { Button } from "../../components/ui/button";
import { logout } from "@/lib/auth";
import { SessionUser } from "@/lib/auth";
import { LogOut, LayoutDashboard, Package, ShoppingCart } from "lucide-react";

export default function Navbar({ user }: { user: SessionUser }) {
  return (
    <nav className="bg-primary text-primary-foreground shadow-md">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="text-xl font-bold">QuickMart IOMS</div>

        <div className="flex items-center space-x-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 hover:underline"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </Link>

          <Link
            href="/products"
            className="flex items-center gap-2 hover:underline"
          >
            <Package size={20} />
            Products
          </Link>

          <Link
            href="/orders"
            className="flex items-center gap-2 hover:underline"
          >
            <ShoppingCart size={20} />
            Orders
          </Link>

          <form action={logout}>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 text-stone-600"
            >
              <LogOut size={16} />
              Logout ({user.fullName})
            </Button>
          </form>
        </div>
      </div>
    </nav>
  );
}
