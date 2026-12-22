import "./globals.css";
import Nav from "./nav";
export const metadata = { title: "FlowLedger SA" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="en-ZA"><body className="min-h-screen md:flex"><Nav />
    <main className="min-w-0 flex-1 space-y-5 p-4 md:p-8">{children}</main></body></html>);
}
