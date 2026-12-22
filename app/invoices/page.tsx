import { redirect } from "next/navigation";
import { FileText } from "lucide-react";
import Banner from "../ui/banner";
import Table from "../ui/table";
import Amounts from "./amounts";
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
  redirect("/invoices?ok=invoice");
}
async function markPaid(f: FormData) {
  "use server";
  const id = await businessId();
  await sql`update invoices set paid_on = current_date where id = ${Number(f.get("invoice"))} and business_id = ${id}`;
  revalidatePath("/invoices");
  redirect("/invoices?ok=paid");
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
    <Banner icon={FileText} title="Invoices" text="Bill customers and follow up on payments." stats={[["Invoices", rows.length],
      ["Unpaid", rand(rows.filter(r => !r.paid).reduce((t, r) => t + Number(r.amount), 0))],
      ["Overdue", rand(rows.filter(r => !r.paid && r.late).reduce((t, r) => t + Number(r.amount), 0))]]} />
    <form action={create} className="panel grid gap-2 md:grid-cols-3">
      <select name="customer" required>{customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <input name="description" placeholder="What is it for?" required />
      <Amounts canVat={!!biz.vat_no} />
      <label className="text-sm">Due date<input name="due" type="date" required /></label>
      <button><Plus size={16} />Create invoice</button>
    </form>
    <Table title="Invoices" avatar head={["Customer", "Invoice", "Amount", "Due", "Status"]} rows={rows.map(r => {
      const msg = `Hi ${r.name}, a reminder that invoice INV-${r.id} from ${r.business} for ${rand(r.amount)} ${r.late ? "was" : "is"} due on ${r.due}. Thank you.`;
      return { id: String(r.id), cells: [r.name, `INV-${r.id}`, rand(r.amount), r.due, r.paid ? "Paid" : r.late ? "Overdue" : "Unpaid"],
        action: (<><Pdf r={r as React.ComponentProps<typeof Pdf>["r"]} />
          {!r.paid && <><a className="ghost" target="_blank" rel="noreferrer" href={`https://wa.me/${r.phone.replace(/\D/g, "").replace(/^0/, "27")}?text=${encodeURIComponent(msg)}`}><MessageCircle size={16} />WhatsApp</a>
            <form action={markPaid}><input type="hidden" name="invoice" value={r.id} /><button><Check size={16} />Mark paid</button></form></>}</>) };
    })} />
  </>);
}
