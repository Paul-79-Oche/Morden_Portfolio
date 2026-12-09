import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { config } from '../config.js';
import * as schema from './schema.js';

// Connection string
const connectionString = config.databaseUrl;

// Disable prefetch as it's not supported for pooled connections in serverless environments
// though for a standard container it's fine. We keep it simple.
const client = postgres(connectionString, { prepare: false });

export const db = drizzle(client, { schema });
