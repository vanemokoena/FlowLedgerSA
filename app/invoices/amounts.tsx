"use client";
import { useState } from "react";
export default function Amounts({ canVat }: { canVat: boolean }) {
  const [qty, setQty] = useState("1"), [price, setPrice] = useState(""), [vat, setVat] = useState(true);
  const net = Math.round(Number(qty) * Number(price) * 100) / 100, tax = canVat && vat ? Math.round(net * 15) / 100 : 0;
  return (<>
    <input name="qty" type="number" step="0.01" min="0.01" value={qty} onChange={e => setQty(e.target.value)} aria-label="Quantity" required />
    <input name="price" type="number" step="0.01" min="0.01" value={price} onChange={e => setPrice(e.target.value)} placeholder="Unit price excl. VAT (R)" required />
    {canVat && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="vat" checked={vat} onChange={e => setVat(e.target.checked)} className="!w-4" />Add 15% VAT</label>}
    <p aria-live="polite" className="rounded-lg bg-teal-100 px-3 py-2 text-sm">Subtotal R {net.toFixed(2)} · VAT R {tax.toFixed(2)} · <strong>Total R {(net + tax).toFixed(2)}</strong></p>
  </>);
}
