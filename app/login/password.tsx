"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
export default function Password() {
  const [show, setShow] = useState(false);
  return (<div className="relative">
    <input name="password" type={show ? "text" : "password"} placeholder="Password" required className="!pr-12" />
    <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1 top-1 !bg-transparent !p-2 !text-slate-600 !shadow-none">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
  </div>);
}
