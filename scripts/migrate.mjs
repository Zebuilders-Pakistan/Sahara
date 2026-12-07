// Applies db/schema.sql to your Neon database.  Usage:  DATABASE_URL=... npm run db:migrate
import { readFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

// Tiny .env.local reader so you don't need extra packages
if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Copy .env.example to .env.local and fill it in.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const statements = readFileSync("db/schema.sql", "utf8")
  .replace(/^--.*$/gm, "")
  .split(/;\s*\n/)
  .map((s) => s.trim())
  .filter(Boolean);

for (const s of statements) {
  await sql.query(s);
  console.log("ok:", s.split("\n")[0].slice(0, 70));
}
console.log("Database ready.");
