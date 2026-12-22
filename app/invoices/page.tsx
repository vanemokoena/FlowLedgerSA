import { revalidatePath } from "next/cache";
import { sql, rand } from "@/lib/db";
import { businessId } from "@/lib/auth";
import Pdf from "./pdf";
async function create(f: FormData) {
  "use server";
  const id = await businessId();
  await sql`insert into invoices (business_id, customer_id, description, amount, due)
    select ${id}, id, ${String(f.get("description"))}, ${Number(f.get("amount"))}, ${String(f.get("due"))}
    from customers where id = ${Number(f.get("customer"))} and business_id = ${id}`;
  revalidatePath("/invoices");
}
async function markPaid(f: FormData) {
  "use server";
  const id = await businessId();
  await sql`update invoices set paid_on = current_date where id = ${Number(f.get("invoice"))} and business_id = ${id}`;
  revalidatePath("/invoices");
}
export default async function Page() {
  const id = await businessId();
  const customers = await sql`select id, name from customers where business_id = ${id} order by name`;
  const rows = await sql`select i.id, i.description, i.amount, to_char(i.due,'YYYY-MM-DD') as due, i.paid_on is not null as paid,
    i.due < current_date as late, c.name, c.phone, b.name as business
    from invoices i join customers c on c.id = i.customer_id join businesses b on b.id = i.business_id
    where i.business_id = ${id} order by i.paid_on is not null, i.due`;
  return (<>
    <h1 className="text-2xl font-semibold">Invoices</h1>
    <form action={create} className="panel grid gap-2 md:grid-cols-5">
      <select name="customer" required>{customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <input name="description" placeholder="What is it for?" required />
      <input name="amount" type="number" step="0.01" min="0.01" placeholder="Amount (R)" required />
      <input name="due" type="date" aria-label="Due date" required />
      <button>Create invoice</button>
    </form>
    <div className="panel overflow-x-auto"><table>
      <thead><tr><th>No.</th><th>Customer</th><th>Amount</th><th>Due</th><th>Status</th><th></th></tr></thead>
      <tbody>{rows.map(r => {
        const status = r.paid ? "Paid" : r.late ? "Overdue" : "Unpaid";
        const msg = `Hi ${r.name}, a reminder that invoice INV-${r.id} from ${r.business} for ${rand(r.amount)} ${r.late ? "was" : "is"} due on ${r.due}. Thank you.`;
        const wa = `https://wa.me/${r.phone.replace(/\D/g, "").replace(/^0/, "27")}?text=${encodeURIComponent(msg)}`;
        return (<tr key={r.id}><td>INV-{r.id}</td><td>{r.name}</td><td>{rand(r.amount)}</td><td>{r.due}</td>
          <td className={r.paid ? "text-green-700" : r.late ? "text-red-700" : ""}>{status}</td>
          <td className="flex items-center gap-2">
            <Pdf no={r.id} business={r.business} customer={r.name} description={r.description} amount={rand(r.amount)} due={r.due} />
            {!r.paid && <><a className="underline" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>
              <form action={markPaid}><input type="hidden" name="invoice" value={r.id} /><button>Mark paid</button></form></>}
          </td></tr>);
      })}</tbody>
    </table></div>
  </>);
}
