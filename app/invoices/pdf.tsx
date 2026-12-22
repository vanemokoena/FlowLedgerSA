"use client";
import { jsPDF } from "jspdf";
type Row = Record<"business" | "baddress" | "bvat" | "name" | "address" | "cvat" | "description" | "qty" | "amount" | "vat" | "issued" | "due", string> & { id: number };
const money = (n: number) => "R " + n.toFixed(2);
export default function Pdf({ r }: { r: Row }) {
  function download() {
    const d = new jsPDF(), total = Number(r.amount), vat = Number(r.vat);
    d.setFontSize(20); d.text(vat > 0 ? "TAX INVOICE" : "INVOICE", 20, 22);
    d.setFontSize(11);
    d.text([r.business, ...d.splitTextToSize(r.baddress || "", 80), vat > 0 ? `VAT no: ${r.bvat}` : ""], 20, 35);
    d.text([`Invoice no: INV-${r.id}`, `Date: ${r.issued}`, `Due: ${r.due}`], 130, 35);
    d.text(["Bill to:", r.name, ...d.splitTextToSize(r.address || "", 80), r.cvat ? `VAT no: ${r.cvat}` : ""], 20, 65);
    d.text("Description", 20, 100); d.text("Qty", 140, 100); d.text("Amount", 190, 100, { align: "right" }); d.line(20, 103, 190, 103);
    const lines = d.splitTextToSize(r.description, 110);
    d.text(lines, 20, 111); d.text(String(Number(r.qty)), 140, 111); d.text(money(total - vat), 190, 111, { align: "right" });
    let y = 121 + lines.length * 5;
    const sums = vat > 0 ? [["Subtotal", total - vat], ["VAT (15%)", vat], ["Total", total]] : [["Total", total]];
    for (const [label, n] of sums) { d.text(String(label), 130, y); d.text(money(Number(n)), 190, y, { align: "right" }); y += 7; }
    d.save(`INV-${r.id}.pdf`);
  }
  return <button className="ghost !bg-white !text-slate-700" onClick={download}>Download PDF</button>;
}
