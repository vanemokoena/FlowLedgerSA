"use client";
import { logout } from "./actions";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FileText, Users, Wallet, Waves, BookOpen, LogOut, Building2 } from "lucide-react";
const links = [["/", "Dashboard", LayoutDashboard], ["/invoices", "Invoices", FileText], ["/customers", "Customers", Users], ["/money", "Expenses", Wallet], ["/ledger", "Ledger", BookOpen], ["/profile", "Business profile", Building2]] as const;
export default function Nav({ business }: { business: string }) {
  const path = usePathname();
  if (path === "/login") return null;
  return (
    <nav className="flex gap-1 overflow-x-auto border-slate-200 bg-white p-3 md:w-60 md:flex-col md:border-r">
      <strong className="flex items-center gap-2 p-2 text-lg"><Waves className="rounded-lg bg-teal-700 p-1 text-white" size={30} />FlowLedger</strong>
      {business && <Link href="/profile" className="rounded-lg bg-teal-100 px-3 py-2 text-sm font-bold text-teal-950">{business}</Link>}
      {links.map(([href, label, Icon]) => (
        <Link key={href} href={href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${path === href ? "bg-slate-900 text-teal-300" : "text-slate-600 hover:bg-slate-100"}`}><Icon size={18} />{label}</Link>
      ))}
      <form action={logout} className="md:mt-auto"><button className="ghost w-full"><LogOut size={18} />Log out</button></form>
    </nav>
  );
}
