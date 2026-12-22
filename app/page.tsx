import { Banknote, AlertTriangle, ArrowDownLeft, ArrowUpRight, CalendarClock, Plus } from "lucide-react";
import Link from "next/link";
import { sql, rand } from "@/lib/db";
import { businessId } from "@/lib/auth";
export default async function Dashboard() {
  const id = await businessId();
  const [s] = await sql`select
    coalesce(sum(amount) filter (where paid_on is null),0) as owed,
    coalesce(sum(amount) filter (where paid_on is null and due < current_date),0) as overdue,
    coalesce(sum(amount) filter (where paid_on >= current_date - 30),0) as received,
    coalesce(sum(amount) filter (where paid_on is null and due between current_date and current_date + 30),0) as expected
    from invoices where business_id = ${id}`;
  const [e] = await sql`select coalesce(sum(amount),0) as spent from expenses where business_id = ${id} and spent_on >= current_date - 30`;
  const months = await sql`select to_char(m,'Mon') as label,
    (select coalesce(sum(amount),0) from invoices where business_id = ${id} and date_trunc('month',issued) = m) as inv,
    (select coalesce(sum(amount),0) from expenses where business_id = ${id} and date_trunc('month',spent_on) = m) as exp
    from generate_series(date_trunc('month',current_date) - interval '5 months', date_trunc('month',current_date), interval '1 month') m order by m`;
  const debtors = await sql`select c.name, sum(i.amount) as owed from invoices i join customers c on c.id = i.customer_id
    where i.business_id = ${id} and i.paid_on is null group by c.id, c.name order by owed desc limit 5`;
  const [a] = await sql`select coalesce(round(100 * sum(amount) filter (where paid_on is not null) / nullif(sum(amount),0)),0) as collected,
    coalesce(avg(amount),0) as average from invoices where business_id = ${id}`;
  const stats = [["Money in minus out, 30 days", rand(Number(s.received) - Number(e.spent))], ["Invoiced value collected", `${a.collected}%`], ["Average invoice", rand(a.average)]];
  const [biz] = await sql`select name from businesses where id = ${id}`;
  const max = Math.max(1, ...months.flatMap(m => [Number(m.inv), Number(m.exp)]));
  const cards = [["Owed to you", s.owed, Banknote, "bg-teal-100 text-teal-800"], ["Overdue", s.overdue, AlertTriangle, "bg-red-100 text-red-700"],
    ["Received, last 30 days", s.received, ArrowDownLeft, "bg-green-100 text-green-700"], ["Spent, last 30 days", e.spent, ArrowUpRight, "bg-amber-100 text-amber-700"],
    ["Due in next 30 days", s.expected, CalendarClock, "bg-sky-100 text-sky-700"]] as const;
  return (<>
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-900 p-6 text-white">
      <div className="space-y-3"><h1>Welcome to {biz.name} dashboard</h1><p className="text-sm text-slate-300">Here is how your money is moving.</p>
        <div className="flex flex-wrap gap-3">{[["Owed to you", s.owed], ["Overdue", s.overdue], ["Received, 30 days", s.received]].map(([l, v]) => <div key={l} className="rounded-xl bg-white/10 px-4 py-2"><p className="text-xs text-slate-300">{l}</p><p className="font-bold">{rand(v)}</p></div>)}</div>
        <Link href="/invoices" className="inline-flex items-center gap-2 rounded-lg bg-teal-300 px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-teal-200"><Plus size={16} />New invoice</Link></div>
      <img src="/hero.svg" alt="" className="hidden w-56 sm:block" /></header>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map(([label, v, Icon, tone]) => <div key={label} className="panel"><Icon size={36} className={`rounded-lg p-2 ${tone}`} /><p className="mt-3 text-sm text-slate-600">{label}</p><p className="text-xl font-bold">{rand(v)}</p></div>)}
    </div>
    <div className="grid gap-4 sm:grid-cols-3">{stats.map(([label, v]) => <div key={label} className="rounded-xl bg-teal-200 p-5"><p className="text-sm">{label}</p><p className="text-2xl font-bold">{v}</p></div>)}</div>
    <section className="panel"><h2 className="font-semibold">Invoiced vs expenses</h2>
      <p className="text-sm text-slate-500"><span className="text-teal-700">■</span> Invoiced <span className="ml-3 text-amber-500">■</span> Expenses</p>
      <div className="mt-4 flex gap-3">{months.map(m => <div key={m.label} className="flex-1 text-center text-xs text-slate-600">
        <div className="flex h-48 items-end justify-center gap-1">
          <div title={rand(m.inv)} className="w-4 rounded-t bg-teal-700" style={{ height: `${Number(m.inv) / max * 100}%` }} />
          <div title={rand(m.exp)} className="w-4 rounded-t bg-amber-400" style={{ height: `${Number(m.exp) / max * 100}%` }} />
        </div>{m.label}</div>)}</div>
    </section>
    <section className="panel space-y-3"><h2 className="font-semibold">Who owes you the most</h2>
      {debtors.length === 0 && <p className="text-sm text-slate-500">Nobody owes you anything right now.</p>}
      {debtors.map((d, i) => <div key={i} className="text-sm"><div className="flex justify-between"><span>{d.name}</span><strong>{rand(d.owed)}</strong></div>
        <div className="mt-1 h-2 rounded-full bg-teal-700" style={{ width: `${Number(d.owed) / Number(debtors[0].owed) * 100}%` }} /></div>)}
    </section>
  </>);
}
