import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Load .env from current directory or apps/api
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const config = {
  port: Number(process.env['PORT'] ?? 4000),
  host: process.env['HOST'] ?? '0.0.0.0',
  nodeEnv: (process.env['NODE_ENV'] ?? 'development') as
    | 'development'
    | 'production'
    | 'test',
  apiVersion: process.env['API_VERSION'] ?? 'v1',
  /**
   * CORS origin — set in .env
   * In development: http://localhost:5173 (Vite admin)
   * In production: the deployed admin URL
   */
  corsOrigin: process.env['CORS_ORIGIN'] ?? 'http://localhost:5173',
  databaseUrl: process.env['DATABASE_URL'] ?? 'postgresql://postgres:password@localhost:5432/portfolio_cms',
  sessionSecret: process.env['SESSION_SECRET'] ?? 'super_secret_session_key_minimum_32_chars!',
  // Cloudinary (Media Library — Prompt 006)
  cloudinaryCloudName: process.env['CLOUDINARY_CLOUD_NAME'] ?? '',
  cloudinaryApiKey: process.env['CLOUDINARY_API_KEY'] ?? '',
  cloudinaryApiSecret: process.env['CLOUDINARY_API_SECRET'] ?? '',
} as const;
