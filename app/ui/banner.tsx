import type { LucideIcon } from "lucide-react";
export default function Banner({ icon: Icon, title, text, stats = [] }: { icon: LucideIcon; title: string; text: string; stats?: [string, string | number][] }) {
  return (<header className="space-y-4 rounded-2xl bg-gradient-to-r from-slate-900 to-teal-800 p-6 text-white"><div className="flex items-center justify-between gap-4">
    <div><h1>{title}</h1><p className="text-sm text-slate-200">{text}</p></div>
    <Icon size={64} className="shrink-0 rounded-2xl bg-teal-300 p-3 text-slate-900" /></div>
    <div className="grid gap-3 sm:grid-cols-3">{stats.map(([label, value]) => <div key={label} className="rounded-xl bg-white/10 p-3"><p className="text-xs text-slate-200">{label}</p><p className="text-xl font-bold">{value}</p></div>)}</div></header>);
}
