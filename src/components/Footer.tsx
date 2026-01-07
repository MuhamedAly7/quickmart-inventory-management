export default function Footer() {
  return (
    <footer className="bg-gray-800 text-gray-300 py-4 mt-auto">
      <div className="container mx-auto px-4 text-center text-sm">
        © {new Date().getFullYear()} QuickMart Inventory & Order Management
        System
      </div>
    </footer>
  );
}
