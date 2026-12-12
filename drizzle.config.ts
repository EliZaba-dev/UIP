import { defineConfig } from 'drizzle-kit';

// `npx drizzle-kit generate` reads the schema and writes SQL migrations to
// ./drizzle; the app applies them at start-up with useMigrations (hooks/use-database.ts).
export default defineConfig({
  dialect: 'sqlite',
  driver: 'expo',
  schema: './src/db/schema.ts',
  out: './drizzle',
});
