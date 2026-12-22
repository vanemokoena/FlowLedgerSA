import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { signIn } from "@/lib/auth";
async function login(f: FormData) {
  "use server";
  const [b] = await sql`select id, password_hash from businesses where email = ${String(f.get("email")).toLowerCase()}`;
  if (!b || !(await bcrypt.compare(String(f.get("password")), b.password_hash))) redirect("/login?error=Wrong email or password");
  await signIn(b.id); redirect("/");
}
async function register(f: FormData) {
  "use server";
  const password = String(f.get("password"));
  if (password.length < 8) redirect("/login?error=Use at least 8 characters for the password");
  const [b] = await sql`insert into businesses (name, email, password_hash)
    values (${String(f.get("name"))}, ${String(f.get("email")).toLowerCase()}, ${await bcrypt.hash(password, 12)})
    on conflict (email) do nothing returning id`;
  if (!b) redirect("/login?error=That email is already registered");
  await signIn(b.id); redirect("/");
}
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const fields = (<><input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required /></>);
  return (<div className="grid items-center gap-8 lg:grid-cols-2">
    <section className="rounded-2xl bg-teal-700 p-8 text-white"><h1>Know who owes you, and when it's coming in</h1>
      <p className="mt-2 text-teal-50">Invoices, reminders and cash flow for South African small businesses.</p>
      <img src="/hero.svg" alt="" className="mt-6 w-full max-w-md" /></section>
    <div className="space-y-4">
    {error && <p className="text-red-700">{error}</p>}
    <div className="grid max-w-md gap-4">
      <form action={login} className="panel space-y-2"><h2 className="font-semibold">Log in</h2>{fields}<button>Log in</button></form>
      <form action={register} className="panel space-y-2"><h2 className="font-semibold">Register your business</h2>
        <input name="name" placeholder="Business name" required />{fields}<button>Register</button></form>
    </div>
    </div>
  </div>);
}
