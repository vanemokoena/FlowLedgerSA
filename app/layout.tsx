import "./globals.css";
import { sql } from "@/lib/db";
import { currentId } from "@/lib/auth";
import { Suspense } from "react";
import Toast from "./toast";
import Nav from "./nav";
export const metadata = { title: "FlowLedger SA" };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const id = await currentId();
  const [b] = id ? await sql`select name from businesses where id = ${id}` : [];
  return (<html lang="en-ZA"><body className="min-h-screen md:flex"><Nav business={b?.name ?? ""} />
    <main className="min-w-0 flex-1 space-y-5 p-4 md:p-8">{children}</main><Suspense><Toast /></Suspense></body></html>);
}
