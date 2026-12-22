import { Plus } from "lucide-react";
import { revalidatePath } from "next/cache";
import { sql, rand } from "@/lib/db";
import { businessId } from "@/lib/auth";
async function add(f: FormData) {
  "use server";
  const id = await businessId();
  await sql`insert into expenses (business_id, description, amount) values (${id}, ${String(f.get("description"))}, ${Number(f.get("amount"))})`;
  revalidatePath("/money");
}
export default async function Page() {
  const id = await businessId();
  const rows = await sql`select id, description, amount, to_char(spent_on,'YYYY-MM-DD') as day from expenses where business_id = ${id} order by spent_on desc, id desc`;
  return (<>
    <h1 className="text-2xl font-semibold">Expenses</h1>
    <form action={add} className="panel grid gap-2 sm:grid-cols-3"><input name="description" placeholder="Description" required /><input name="amount" type="number" step="0.01" min="0.01" placeholder="Amount (R)" required /><button><Plus size={16} />Add expense</button></form>
    <div className="panel overflow-x-auto"><table><tbody>{rows.map(r => <tr key={r.id}><td>{r.day}</td><td>{r.description}</td><td>{rand(r.amount)}</td></tr>)}</tbody></table></div>
  </>);
}
