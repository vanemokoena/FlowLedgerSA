"use client";
import { jsPDF } from "jspdf";
export default function Pdf(p: { no: number; business: string; customer: string; description: string; amount: string; due: string }) {
  function download() {
    const d = new jsPDF();
    d.setFontSize(20); d.text(p.business, 20, 25);
    d.setFontSize(12);
    d.text([`Invoice INV-${p.no}`, `Bill to: ${p.customer}`, `Due: ${p.due}`], 20, 40);
    d.text(d.splitTextToSize(p.description, 120), 20, 75);
    d.text(p.amount, 190, 75, { align: "right" });
    d.save(`INV-${p.no}.pdf`);
  }
  return <button onClick={download}>PDF</button>;
}
