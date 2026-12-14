import { defineConfig, env } from "prisma/config";

// CLI/migrations use DIRECT_URL (Supabase session pooler or direct connection).
// Runtime data access uses the Supabase JS client with RLS (see lib/supabase),
// so DATABASE_URL is not needed by the deployed app.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DIRECT_URL"),
  },
});
