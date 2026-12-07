import { neon } from "@neondatabase/serverless";

// One shared connection helper. Use tagged templates so values are always parameterised:
//   const rows = await sql`SELECT * FROM users WHERE id = ${id}`;
// NEVER build SQL by joining strings with user input.
export const sql = neon(process.env.DATABASE_URL ?? "");
