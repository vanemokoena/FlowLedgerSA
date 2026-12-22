"use client";
import { logout } from "./actions";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FileText, Users, Wallet, Waves, BookOpen, Menu, X, LogOut, Building2 } from "lucide-react";
const links = [["/", "Dashboard", LayoutDashboard], ["/invoices", "Invoices", FileText], ["/customers", "Customers", Users], ["/money", "Expenses", Wallet], ["/ledger", "Ledger", BookOpen], ["/profile", "Business profile", Building2]] as const;
export default function Nav({ business }: { business: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  if (path === "/login") return null;
  return (
    <>
    <div className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white p-3 md:hidden">
      <button type="button" className="ghost" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={20} /></button>
      <strong className="truncate">{business || "FlowLedger"}</strong>
    </div>
    {open && <div className="fixed inset-0 z-30 bg-slate-900/50 md:hidden" onClick={() => setOpen(false)} />}
    <nav className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col gap-1 overflow-y-auto border-r border-slate-200 bg-white p-3 transition-all duration-300 md:visible md:static md:w-60 md:translate-x-0 ${open ? "translate-x-0" : "invisible -translate-x-full"}`}>
      <button type="button" className="ghost self-end md:!hidden" aria-label="Close menu" onClick={() => setOpen(false)}><X size={18} /></button>
      <strong className="flex items-center gap-2 p-2 text-lg"><Waves className="rounded-lg bg-teal-700 p-1 text-white" size={30} />FlowLedger</strong>
      {business && <Link href="/profile" className="rounded-lg bg-teal-100 px-3 py-2 text-sm font-bold text-teal-950">{business}</Link>}
      {links.map(([href, label, Icon]) => (
        <Link key={href} href={href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${path === href ? "bg-slate-900 text-teal-300" : "text-slate-600 hover:bg-slate-100"}`}><Icon size={18} />{label}</Link>
      ))}
      <form action={logout} className="mt-auto pt-3"><button className="ghost w-full"><LogOut size={18} />Log out</button></form>
    </nav>
    </>
  );
}
