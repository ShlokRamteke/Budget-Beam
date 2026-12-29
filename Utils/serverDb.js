import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

let dbInstance;

// Lazy init so Next.js build-time route collection doesn't fail when DATABASE_URL is absent
function getDb() {
  if (!dbInstance) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error("Missing server environment variable: DATABASE_URL");
    }
    dbInstance = drizzle(neon(databaseUrl), { schema });
  }
  return dbInstance;
}

export const serverDb = new Proxy(
  {},
  {
    get(_target, prop) {
      const db = getDb();
      const value = db[prop];
      return typeof value === "function" ? value.bind(db) : value;
    },
  }
);
