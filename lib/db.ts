import { neon } from "@neondatabase/serverless";
export const sql = neon(process.env.DATABASE_URL!);
export const rand = (n: unknown) => "R " + Number(n).toLocaleString("en-ZA", { minimumFractionDigits: 2 });
