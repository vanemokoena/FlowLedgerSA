import "./globals.css";
import Link from "next/link";
export const metadata = { title: "FlowLedger SA" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA"><body className="md:flex min-h-screen">
      <nav className="flex md:flex-col gap-4 overflow-x-auto bg-teal-950 p-4 text-white md:w-52">
        <strong>FlowLedger SA</strong>
        <Link href="/">Dashboard</Link><Link href="/invoices">Invoices</Link>
        <Link href="/customers">Customers</Link><Link href="/money">Expenses</Link>
      </nav>
      <main className="flex-1 min-w-0 space-y-4 p-4 md:p-8">{children}</main>
    </body></html>
  );
}
