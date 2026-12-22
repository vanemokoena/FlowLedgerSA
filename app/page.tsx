import { redirect } from "next/navigation";
import { sql, rand } from "@/lib/db";
import { businessId, signOut } from "@/lib/auth";
async function logout() { "use server"; await signOut(); redirect("/login"); }
export default async function Dashboard() {
  const id = await businessId();
  const [s] = await sql`select
    coalesce(sum(amount) filter (where paid_on is null),0) as owed,
    coalesce(sum(amount) filter (where paid_on is null and due < current_date),0) as overdue,
    coalesce(sum(amount) filter (where paid_on >= current_date - 30),0) as received,
    coalesce(sum(amount) filter (where paid_on is null and due between current_date and current_date + 30),0) as expected
    from invoices where business_id = ${id}`;
  const [e] = await sql`select coalesce(sum(amount),0) as spent from expenses where business_id = ${id} and spent_on >= current_date - 30`;
  const cards = [["Owed to you", s.owed], ["Overdue", s.overdue], ["Received, last 30 days", s.received],
    ["Spent, last 30 days", e.spent], ["Due in next 30 days", s.expected]];
  return (<>
    <h1 className="text-2xl font-semibold">Cash flow</h1>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map(([label, v]) => <div key={label} className="panel"><p className="text-sm text-slate-600">{label}</p><p className="text-2xl font-semibold">{rand(v)}</p></div>)}
    </div>
    <form action={logout}><button>Log out</button></form>
  </>);
}
