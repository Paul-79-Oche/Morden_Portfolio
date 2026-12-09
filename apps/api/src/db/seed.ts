import { config } from '../config.js';
import { db } from './index.js';
import { users } from './schema.js';
import { AuthService } from '../services/auth.service.js';
import { eq } from 'drizzle-orm';

async function seed() {
  console.log('🌱 Seeding database...');

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'password123';
  const adminName = process.env.ADMIN_NAME || 'Paul Augustine Owoicho';

  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, adminEmail),
  });

  if (existingUser) {
    console.log(`User with email ${adminEmail} already exists. Skipping.`);
    process.exit(0);
  }

  const passwordHash = await AuthService.hashPassword(adminPassword);
  // generate a simpler id since we used varchar(191)
  const id = crypto.randomUUID();

  await db.insert(users).values({
    id,
    email: adminEmail,
    name: adminName,
    passwordHash,
    role: 'admin',
  });

  console.log(`✅ Admin user created: ${adminEmail} / ${adminPassword}`);
  console.log('⚠️ Please change the password in production!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
