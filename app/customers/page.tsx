import { Plus } from "lucide-react";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { businessId } from "@/lib/auth";
async function add(f: FormData) {
  "use server";
  const id = await businessId();
  await sql`insert into customers (business_id, name, phone, address, vat_no)
    values (${id}, ${String(f.get("name"))}, ${String(f.get("phone"))}, ${String(f.get("address"))}, ${String(f.get("vat_no"))})`;
  revalidatePath("/customers");
}
export default async function Page() {
  const id = await businessId();
  const rows = await sql`select id, name, phone from customers where business_id = ${id} order by name`;
  return (<>
    <h1 className="text-2xl font-semibold">Customers</h1>
    <form action={add} className="panel grid gap-2 sm:grid-cols-3"><input name="name" placeholder="Name" required /><input name="phone" placeholder="Cellphone, e.g. 0821234567" required /><input name="address" placeholder="Address" /><input name="vat_no" placeholder="VAT number (if any)" /><button><Plus size={16} />Add customer</button></form>
    <div className="panel overflow-x-auto"><table><tbody>{rows.map(r => <tr key={r.id}><td>{r.name}</td><td>{r.phone}</td></tr>)}</tbody></table></div>
  </>);
}
