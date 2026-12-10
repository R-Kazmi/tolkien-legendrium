// Applies every .sql file in this folder, in name order. Run with: npm run db:migrate
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const here = dirname(fileURLToPath(import.meta.url));
for (const line of readFileSync(join(here, "..", ".env.local"), "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) throw new Error("No DATABASE_URL_UNPOOLED or DATABASE_URL in .env.local");
const sql = neon(url);
for (const file of readdirSync(here).filter((f) => f.endsWith(".sql")).sort()) {
  const statements = readFileSync(join(here, file), "utf8").replace(/--.*$/gm, "").split(";").map((s) => s.trim()).filter(Boolean);
  for (const s of statements) await sql.query(s);
  console.log(`applied ${file} (${statements.length} statements)`);
}
const tables = await sql.query("select table_name from information_schema.tables where table_schema = 'public' order by 1");
console.log("tables:", tables.map((t) => t.table_name).join(", "));
