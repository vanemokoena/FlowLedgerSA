import { revalidatePath } from "next/cache";
import { Users, Plus, MessageCircle } from "lucide-react";
import { sql, rand } from "@/lib/db";
import { businessId } from "@/lib/auth";
import Banner from "../ui/banner";
import Table from "../ui/table";
async function add(f: FormData) {
  "use server";
  const id = await businessId(), v = (k: string) => String(f.get(k)).trim();
  await sql`insert into customers (business_id, name, phone, address, vat_no) values (${id}, ${v("name")}, ${v("phone")}, ${v("address")}, ${v("vat_no")})`;
  revalidatePath("/customers");
}
export default async function Page() {
  const id = await businessId();
  const rows = await sql`select c.id, c.name, c.phone, c.address, count(i.id) as invoices, coalesce(sum(i.amount) filter (where i.paid_on is null),0) as owing
    from customers c left join invoices i on i.customer_id = c.id where c.business_id = ${id} group by c.id order by c.name`;
  const stats = [["Customers", rows.length, "bg-sky-100"], ["With money owing", rows.filter(r => Number(r.owing) > 0).length, "bg-amber-100"],
    ["Total owing", rand(rows.reduce((t, r) => t + Number(r.owing), 0)), "bg-teal-200"]] as const;
  return (<>
    <Banner icon={Users} title="Customers" text="Everyone you invoice, and what they owe." />
    <div className="grid gap-3 sm:grid-cols-3">{stats.map(([l, v, c]) => <div key={l} className={`rounded-xl p-5 ${c}`}><p className="text-sm">{l}</p><p className="text-2xl font-bold">{v}</p></div>)}</div>
    <form action={add} className="panel grid gap-2 md:grid-cols-5"><input name="name" placeholder="Name" required /><input name="phone" placeholder="Cellphone" required /><input name="address" placeholder="Address" /><input name="vat_no" placeholder="VAT no. (if any)" /><button><Plus size={16} />Add customer</button></form>
    <Table title="Customers" avatar head={["Customer", "Cellphone", "Address", "Invoices", "Owing"]} rows={rows.map(r => ({
      id: String(r.id), cells: [r.name, r.phone, r.address || "—", String(r.invoices), rand(r.owing)],
      action: <a className="ghost" target="_blank" rel="noreferrer" href={`https://wa.me/${r.phone.replace(/\D/g, "").replace(/^0/, "27")}`}><MessageCircle size={16} />WhatsApp</a> }))} />
  </>);
}
