import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// shortcut: falls back to NEXT_PUBLIC_DATABASE_URL until DATABASE_URL is configured everywhere
const databaseUrl =
  process.env.DATABASE_URL || process.env.NEXT_PUBLIC_DATABASE_URL;

const sql = neon(databaseUrl);
export const serverDb = drizzle(sql, { schema });
