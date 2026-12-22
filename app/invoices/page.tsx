import { revalidatePath } from "next/cache";
import { sql, rand } from "@/lib/db";
import { businessId } from "@/lib/auth";
import { Plus, MessageCircle, Check } from "lucide-react";
import Pdf from "./pdf";
async function create(f: FormData) {
  "use server";
  const id = await businessId();
  const qty = Number(f.get("qty")), net = Math.round(qty * Number(f.get("price")) * 100) / 100;
  const [biz] = await sql`select vat_no from businesses where id = ${id}`;
  const vat = f.get("vat") && biz.vat_no ? Math.round(net * 15) / 100 : 0;
  await sql`insert into invoices (business_id, customer_id, description, qty, amount, vat, due)
    select ${id}, id, ${String(f.get("description"))}, ${qty}, ${net + vat}, ${vat}, ${String(f.get("due"))}
    from customers where id = ${Number(f.get("customer"))} and business_id = ${id}`;
  revalidatePath("/invoices");
}
async function saveBusiness(f: FormData) {
  "use server";
  const id = await businessId();
  await sql`update businesses set address = ${String(f.get("address")).trim()}, vat_no = ${String(f.get("vat_no")).trim()} where id = ${id}`;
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
  const [biz] = await sql`select address, vat_no from businesses where id = ${id}`;
  const rows = await sql`select i.id, i.description, i.amount, i.qty, i.vat, to_char(i.issued,'YYYY-MM-DD') as issued,
    b.address as baddress, b.vat_no as bvat, c.address, c.vat_no as cvat, to_char(i.due,'YYYY-MM-DD') as due, i.paid_on is not null as paid,
    i.due < current_date as late, c.name, c.phone, b.name as business
    from invoices i join customers c on c.id = i.customer_id join businesses b on b.id = i.business_id
    where i.business_id = ${id} order by i.paid_on is not null, i.due`;
  return (<>
    <h1 className="text-2xl font-semibold">Invoices</h1>
    <details className="panel"><summary className="cursor-pointer font-semibold">Business details shown on invoices</summary>
      <form action={saveBusiness} className="mt-3 grid gap-2 md:grid-cols-3">
        <input name="address" placeholder="Business address" defaultValue={biz.address ?? ""} />
        <input name="vat_no" placeholder="VAT number (only if registered)" defaultValue={biz.vat_no ?? ""} />
        <button>Save details</button></form></details>
    <form action={create} className="panel grid gap-2 md:grid-cols-3">
      <select name="customer" required>{customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <input name="description" placeholder="What is it for?" required />
      <input name="qty" type="number" step="0.01" min="0.01" defaultValue="1" aria-label="Quantity" required />
      <input name="price" type="number" step="0.01" min="0.01" placeholder="Unit price excl. VAT (R)" required />
      <input name="due" type="date" aria-label="Due date" required />
      {biz.vat_no && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="vat" defaultChecked className="!w-4" />Add 15% VAT</label>}
      <button><Plus size={16} />Create invoice</button>
    </form>
    <div className="panel overflow-x-auto"><table>
      <thead><tr><th>No.</th><th>Customer</th><th>Amount</th><th>Due</th><th>Status</th><th></th></tr></thead>
      <tbody>{rows.map(r => {
        const status = r.paid ? "Paid" : r.late ? "Overdue" : "Unpaid";
        const msg = `Hi ${r.name}, a reminder that invoice INV-${r.id} from ${r.business} for ${rand(r.amount)} ${r.late ? "was" : "is"} due on ${r.due}. Thank you.`;
        const wa = `https://wa.me/${r.phone.replace(/\D/g, "").replace(/^0/, "27")}?text=${encodeURIComponent(msg)}`;
        return (<tr key={r.id}><td>INV-{r.id}</td><td>{r.name}</td><td>{rand(r.amount)}</td><td>{r.due}</td>
          <td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${r.paid ? "bg-green-100 text-green-800" : r.late ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"}`}>{status}</span></td>
          <td className="flex items-center gap-2">
            <Pdf r={r as React.ComponentProps<typeof Pdf>["r"]} />
            {!r.paid && <><a className="ghost" href={wa} target="_blank" rel="noreferrer"><MessageCircle size={16} />WhatsApp</a>
              <form action={markPaid}><input type="hidden" name="invoice" value={r.id} /><button><Check size={16} />Mark paid</button></form></>}
          </td></tr>);
      })}</tbody>
    </table></div>
  </>);
}
