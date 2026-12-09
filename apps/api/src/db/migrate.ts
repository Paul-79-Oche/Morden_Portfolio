import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { db } from './index.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function runMigrate() {
  console.log('⏳ Running migrations against Neon database...');
  await migrate(db, { migrationsFolder: path.resolve(__dirname, '../../drizzle') });
  console.log('✅ Migrations applied successfully!');
  process.exit(0);
}

runMigrate().catch((err) => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});

