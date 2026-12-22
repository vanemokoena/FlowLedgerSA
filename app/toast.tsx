"use client";
import { useEffect, useState } from "react";
import { useSearchParams, usePathname } from "next/navigation";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
const messages: Record<string, string> = {
  login: "Welcome back, you're signed in.", registered: "Account created. Welcome to FlowLedger!", logout: "You've been signed out.",
  customer: "Customer added.", invoice: "Invoice created.", paid: "Invoice marked as paid.", expense: "Expense added.", profile: "Business profile saved.",
  wrong: "Wrong email or password.", short: "Use at least 8 characters for the password.", taken: "That email is already registered.",
};
export default function Toast() {
  const params = useSearchParams(), path = usePathname();
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);
  useEffect(() => {
    const code = params.get("error") ?? params.get("ok");
    if (!code || !messages[code]) return;
    setNote({ text: messages[code], bad: params.has("error") });
    window.history.replaceState(null, "", path);
  }, [params, path]);
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(null), 4000); return () => clearTimeout(t); }, [note]);
  if (!note) return null;
  const Icon = note.bad ? AlertCircle : CheckCircle2;
  return (<div role={note.bad ? "alert" : "status"} className={`fixed right-4 top-4 z-50 flex max-w-sm items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${note.bad ? "bg-red-600" : "bg-teal-700"}`}>
    <Icon size={20} />{note.text}<button type="button" aria-label="Dismiss" onClick={() => setNote(null)} className="!bg-transparent !p-1 !shadow-none"><X size={16} /></button></div>);
}
