import type { LucideIcon } from "lucide-react";
export default function Banner({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (<header className="flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-900 to-teal-800 p-6 text-white">
    <div><h1>{title}</h1><p className="text-sm text-slate-200">{text}</p></div>
    <Icon size={64} className="shrink-0 rounded-2xl bg-teal-300 p-3 text-slate-900" /></header>);
}
