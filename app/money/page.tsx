import { redirect } from "next/navigation";
import { Wallet } from "lucide-react";
import Banner from "../ui/banner";
import Table from "../ui/table";
import { Plus } from "lucide-react";
import { revalidatePath } from "next/cache";
import { sql, rand } from "@/lib/db";
import { businessId } from "@/lib/auth";
async function add(f: FormData) {
  "use server";
  const id = await businessId();
  await sql`insert into expenses (business_id, description, amount) values (${id}, ${String(f.get("description"))}, ${Number(f.get("amount"))})`;
  revalidatePath("/money");
  redirect("/money?ok=expense");
}
export default async function Page() {
  const id = await businessId();
  const rows = await sql`select id, description, amount, to_char(spent_on,'YYYY-MM-DD') as day from expenses where business_id = ${id} order by spent_on desc, id desc`;
  return (<>
    <Banner icon={Wallet} title="Expenses" text="Track what the business spends." stats={[["Expenses", rows.length], ["Total spent", rand(rows.reduce((t, r) => t + Number(r.amount), 0))],
      ["This month", rand(rows.filter(r => r.day.startsWith(new Date().toISOString().slice(0, 7))).reduce((t, r) => t + Number(r.amount), 0))]]} />
    <form action={add} className="panel grid gap-2 sm:grid-cols-3"><input name="description" placeholder="Description" required /><input name="amount" type="number" step="0.01" min="0.01" placeholder="Amount (R)" required /><button><Plus size={16} />Add expense</button></form>
    <Table title="Expenses" head={["Date", "Description", "Amount"]} rows={rows.map(r => ({ id: String(r.id), cells: [r.day, r.description, rand(r.amount)] }))} />
  </>);
}
