import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Building2 } from "lucide-react";
import { sql, rand } from "@/lib/db";
import { businessId } from "@/lib/auth";
import Banner from "../ui/banner";
async function save(f: FormData) {
  "use server";
  const id = await businessId(), v = (k: string) => String(f.get(k)).trim();
  if (!v("name")) return;
  await sql`update businesses set name = ${v("name")}, address = ${v("address")}, vat_no = ${v("vat_no")} where id = ${id}`;
  revalidatePath("/", "layout");
  redirect("/profile?ok=profile");
}
export default async function Page() {
  const id = await businessId();
  const [b] = await sql`select name, email, address, vat_no from businesses where id = ${id}`;
  const [n] = await sql`select (select count(*) from customers where business_id = ${id}) as customers,
    count(*) as invoices, coalesce(sum(amount),0) as total from invoices where business_id = ${id}`;
  return (<>
    <Banner icon={Building2} title="Business profile" text="These details appear on your invoices." stats={[["Customers", String(n.customers)], ["Invoices", String(n.invoices)], ["Total invoiced", rand(n.total)]]} />
    <form action={save} className="panel grid max-w-xl gap-3 text-sm font-medium">
      <label>Registered business name<input name="name" defaultValue={b.name} required /></label>
      <label>Login email<input value={b.email} disabled className="!bg-slate-100" /></label>
      <label>Business address<input name="address" defaultValue={b.address ?? ""} /></label>
      <label>VAT number (only if registered)<input name="vat_no" defaultValue={b.vat_no ?? ""} /></label>
      <button>Save profile</button>
    </form>
  </>);
}
