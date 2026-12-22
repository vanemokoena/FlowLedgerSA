"use client";
import { useState } from "react";
import { Search, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { jsPDF } from "jspdf";
export type Row = { id: string; cells: string[]; action?: React.ReactNode };
const tones: Record<string, string> = { Paid: "bg-green-100 text-green-800", Overdue: "bg-red-100 text-red-700", Unpaid: "bg-amber-100 text-amber-800" };
const colors = ["bg-teal-700", "bg-sky-600", "bg-violet-600", "bg-rose-600", "bg-amber-600"];
export default function Table({ title, head, rows, avatar }: { title: string; head: string[]; rows: Row[]; avatar?: boolean }) {
  const [query, setQuery] = useState(""), [page, setPage] = useState(0);
  const found = rows.filter(r => r.cells.join(" ").toLowerCase().includes(query.toLowerCase()));
  const pages = Math.max(1, Math.ceil(found.length / 8)), current = Math.min(page, pages - 1);
  const actions = rows.some(r => r.action);
  function download() {
    const d = new jsPDF({ orientation: "landscape" }), width = 267 / head.length;
    let y = 30;
    const line = (cells: string[]) => cells.forEach((c, i) => d.text(d.splitTextToSize(c.replace(/\s/g, " "), width - 3)[0] ?? "", 15 + i * width, y));
    d.setFontSize(16); d.text(title, 15, 17); d.setFontSize(10); d.setFont("helvetica", "bold"); line(head); d.setFont("helvetica", "normal");
    for (const r of found) { y += 8; if (y > 195) { d.addPage(); y = 20; } line(r.cells); }
    d.save(`${title}.pdf`);
  }
  return (<section className="panel space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="relative w-full max-w-xs"><Search size={16} className="absolute left-3 top-3 text-slate-400" />
        <input value={query} onChange={e => { setQuery(e.target.value); setPage(0); }} placeholder="Search…" aria-label="Search" className="!pl-9" /></div>
      <button type="button" onClick={download}><Download size={16} />Download PDF</button></div>
    <div className="overflow-x-auto"><table>
      <thead><tr>{head.map(h => <th key={h} className="!bg-teal-100 !text-teal-950">{h}</th>)}{actions && <th className="!bg-teal-100">Actions</th>}</tr></thead>
      <tbody>{found.slice(current * 8, current * 8 + 8).map(r => <tr key={r.id} className="even:bg-slate-50">
        {r.cells.map((c, i) => <td key={i}>{avatar && i === 0
          ? <span className="flex items-center gap-3 font-semibold"><span className={`grid h-9 w-9 place-items-center rounded-full text-white ${colors[c.charCodeAt(0) % 5]}`}>{c.charAt(0).toUpperCase()}</span>{c}</span>
          : tones[c] ? <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tones[c]}`}>{c}</span> : c}</td>)}
        {actions && <td><div className="flex items-center gap-2">{r.action}</div></td>}</tr>)}</tbody></table></div>
    {found.length === 0 && <p className="p-4 text-center text-sm text-slate-500">No records found.</p>}
    <div className="flex items-center justify-end gap-3 text-sm text-slate-600">{found.length} records · page {current + 1} of {pages}
      <button type="button" className="ghost" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}><ChevronLeft size={16} /></button>
      <button type="button" className="ghost" aria-label="Next page" disabled={current === pages - 1} onClick={() => setPage(current + 1)}><ChevronRight size={16} /></button></div>
  </section>);
}
