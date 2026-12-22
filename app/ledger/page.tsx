import { BookOpen } from "lucide-react";
import Banner from "../ui/banner";
import Table from "../ui/table";
import { sql, rand } from "@/lib/db";
import { businessId } from "@/lib/auth";
export default async function Ledger() {
  const id = await businessId();
  const rows = await sql`select to_char(d,'YYYY-MM-DD') as day, ref, account, debit, credit from (
    select i.issued as d, 'INV-' || i.id as ref, v.* from invoices i cross join lateral
      (values ('Accounts receivable', i.amount, 0), ('Sales', 0, i.amount - i.vat), ('VAT payable', 0, i.vat)) v(account, debit, credit) where i.business_id = ${id}
    union all select i.paid_on, 'INV-' || i.id, v.* from invoices i cross join lateral
      (values ('Bank', i.amount, 0), ('Accounts receivable', 0, i.amount)) v(account, debit, credit) where i.business_id = ${id} and i.paid_on is not null
    union all select e.spent_on, 'EXP-' || e.id, v.* from expenses e cross join lateral
      (values ('Expenses', e.amount, 0), ('Bank', 0, e.amount)) v(account, debit, credit) where e.business_id = ${id}
  ) t where debit + credit > 0 order by d desc, ref`;
  const cents = (k: "debit" | "credit") => rows.reduce((t, r) => t + Math.round(Number(r[k]) * 100), 0);
  const debit = cents("debit"), credit = cents("credit");
  return (<>
    <Banner icon={BookOpen} title="General ledger" text="Every debit and credit in one place." />
    <p className="panel text-sm">Debits {rand(debit / 100)} · Credits {rand(credit / 100)} · <strong>{debit === credit ? "Balanced ✓" : "Out of balance"}</strong></p>
    <Table title="General ledger" head={["Date", "Ref", "Account", "Debit", "Credit"]} rows={rows.map((r, i) => ({ id: String(i), cells: [r.day, r.ref, r.account, Number(r.debit) ? rand(r.debit) : "", Number(r.credit) ? rand(r.credit) : ""] }))} />
  </>);
}
