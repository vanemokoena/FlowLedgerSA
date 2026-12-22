import bcrypt from "bcryptjs";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, Wallet, Users, BookOpen, MessageCircle, Check } from "lucide-react";
import { sql } from "@/lib/db";
import { signIn } from "@/lib/auth";
import Password from "./password";
async function login(f: FormData) {
  "use server";
  const [b] = await sql`select id, password_hash from businesses where email = ${String(f.get("email")).trim().toLowerCase()}`;
  if (!b || !(await bcrypt.compare(String(f.get("password")), b.password_hash))) redirect("/login?error=wrong");
  await signIn(b.id); redirect("/?ok=login");
}
async function register(f: FormData) {
  "use server";
  const password = String(f.get("password"));
  if (password.length < 8) redirect("/login?mode=register&error=short");
  const [b] = await sql`insert into businesses (name, email, password_hash)
    values (${String(f.get("name")).trim()}, ${String(f.get("email")).trim().toLowerCase()}, ${await bcrypt.hash(password, 12)})
    on conflict (email) do nothing returning id`;
  if (!b) redirect("/login?mode=register&error=taken");
  await signIn(b.id); redirect("/?ok=registered");
}
const floating = [[FileText, "left-[8%] top-[10%] -rotate-6"], [Wallet, "right-[12%] top-[8%] rotate-3"], [Users, "right-[6%] top-[52%]"], [BookOpen, "left-[10%] bottom-[10%]"], [MessageCircle, "right-[16%] bottom-[8%] rotate-6"]] as const;
export default async function Page({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const creating = (await searchParams).mode === "register";
  return (<div className="fixed inset-0 z-10 grid overflow-y-auto bg-slate-50 lg:grid-cols-2">
    <section className="relative hidden flex-col justify-center bg-gradient-to-br from-slate-900 via-teal-950 to-teal-700 px-16 text-white lg:flex">
      {floating.map(([Icon, place], i) => <span key={i} className={`absolute rounded-xl border border-white/20 bg-white/10 p-3 ${place}`}><Icon size={22} /></span>)}
      <div className="mx-auto max-w-md space-y-5">
        <p className="text-2xl font-extrabold">Flow<span className="text-teal-300">Ledger</span> SA</p>
        <p className="text-4xl font-bold leading-tight">Get paid on time, every time.</p>
        <p className="text-slate-200">Invoices, reminders and cash flow for South African small businesses.</p>
        <img src="/hero.svg" alt="" className="w-72" />
        <ul className="space-y-2">{["VAT invoices with PDF download", "WhatsApp payment reminders", "A ledger that builds itself"].map(t => <li key={t} className="flex gap-2"><Check size={18} className="text-teal-300" />{t}</li>)}</ul>
      </div>
    </section>
    <section className="flex items-center justify-center p-6">
      <form key={creating ? "register" : "login"} action={creating ? register : login} className="w-full max-w-sm space-y-4 text-sm">
        <h1>{creating ? "Create your account" : "Welcome back"}</h1>
        <p className="text-slate-500">{creating ? "Set up your business in under a minute." : "Sign in to manage your invoices and cash flow."}</p>
        {creating && <label className="block">Business name<input name="name" required /></label>}
        <label className="block">Email<input name="email" type="email" autoComplete="email" required /></label>
        <div>Password<Password /></div>
        <button className="w-full">{creating ? "Create account" : "Sign in"}</button>
        <p className="text-slate-500">{creating ? "Already registered? " : "New here? "}<Link className="font-semibold text-teal-700 underline" href={creating ? "/login" : "/login?mode=register"}>{creating ? "Sign in" : "Create an account"}</Link></p>
      </form>
    </section>
  </div>);
}
