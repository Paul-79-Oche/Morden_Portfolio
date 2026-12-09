/**
 * index.ts — API server entry point
 *
 * Paul Augustine Owoicho Portfolio CMS — Fastify API
 *
 * This is the foundation stub.
 * Authentication, routes, database, and business logic are added in subsequent prompts.
 */

import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import type { HealthResponse } from '@portfolio/types';
import { config } from './config.js';
import authPlugin from './plugins/auth.js';
import { authRoutes } from './routes/auth.js';
import { projectRoutes } from './routes/projects.js';
import { skillRoutes } from './routes/skills.js';
import { serviceRoutes } from './routes/services.js';
import { experienceRoutes } from './routes/experience.js';
import { educationRoutes } from './routes/education.js';
import { certificationRoutes } from './routes/certifications.js';
import { testimonialRoutes } from './routes/testimonials.js';
import { pageRoutes } from './routes/pages.js';
import { mediaRoutes } from './routes/media.js';
import { revisionRoutes } from './routes/revisions.js';
import { menuRoutes } from './routes/menus.js';
import { settingsRoutes } from './routes/settings.js';
import { seoRoutes } from './routes/seo.js';
import { blogRoutes } from './routes/blog.js';
import { contactRoutes } from './routes/contact.js';
import { publicRoutes } from './routes/public.js';

const server = Fastify({
  logger:
    config.nodeEnv === 'development'
      ? { transport: { target: 'pino-pretty', options: { colorize: true } } }
      : true,
});

// ─── Plugins ─────────────────────────────────────────────────────────────────

await server.register(cors, {
  origin: config.corsOrigin,
  credentials: true,
});

await server.register(cookie, {
  secret: config.sessionSecret,
  hook: 'onRequest',
});

await server.register(multipart, {
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB
    files: 20,
  },
});

await server.register(authPlugin);

// ─── OpenAPI & Swagger ───────────────────────────────────────────────────────

await server.register(swagger, {
  openapi: {
    info: {
      title: 'Paul Augustine Owoicho Portfolio CMS API',
      description:
        'REST API powering the WordPress-style Admin CMS and Public Portfolio for Paul Augustine Owoicho.',
      version: config.apiVersion,
    },
    servers: [
      {
        url: `http://localhost:${config.port}`,
        description: 'Local development server',
      },
    ],
    tags: [
      { name: 'Public Delivery', description: 'Public content delivery endpoints consumed by apps/web' },
      { name: 'Auth', description: 'Authentication and session management' },
      { name: 'Pages', description: 'Page Builder and block management' },
      { name: 'Projects', description: 'Technical portfolio project case studies' },
      { name: 'Services', description: 'Technical services and capabilities' },
      { name: 'Skills', description: 'Technical skills and taxonomy categories' },
      { name: 'Experience', description: 'Work history and career milestones' },
      { name: 'Education', description: 'Academic qualifications and degrees' },
      { name: 'Certifications', description: 'Professional certifications and credentials' },
      { name: 'Testimonials', description: 'Client and colleague endorsements' },
      { name: 'Blog', description: 'Engineering blog engine, categories, and tags' },
      { name: 'Media', description: 'Cloudinary media asset management and folders' },
      { name: 'Menus', description: 'Navigation menus and hierarchy' },
      { name: 'Settings', description: 'Site settings, author profile, and visual theme tokens' },
      { name: 'SEO', description: 'Global SEO metadata and URL redirects' },
      { name: 'Contact', description: 'Inbound contact inquiries and messaging' },
      { name: 'Revisions', description: 'Audit logging and content revision history' },
    ],
  },
});

await server.register(swaggerUi, {
  routePrefix: '/docs',
  uiConfig: {
    docExpansion: 'list',
    deepLinking: true,
  },
});

// ─── Routes ──────────────────────────────────────────────────────────────────

await server.register(authRoutes, { prefix: '/api/v1/auth' });
await server.register(projectRoutes, { prefix: '/api/v1/projects' });
await server.register(skillRoutes, { prefix: '/api/v1/skills' });
await server.register(serviceRoutes, { prefix: '/api/v1/services' });
await server.register(experienceRoutes, { prefix: '/api/v1/experience' });
await server.register(educationRoutes, { prefix: '/api/v1/education' });
await server.register(certificationRoutes, { prefix: '/api/v1/certifications' });
await server.register(testimonialRoutes, { prefix: '/api/v1/testimonials' });
await server.register(pageRoutes, { prefix: '/api/v1/pages' });
await server.register(mediaRoutes, { prefix: '/api/v1/media' });
await server.register(revisionRoutes, { prefix: '/api/v1/revisions' });
await server.register(menuRoutes, { prefix: '/api/v1/menus' });
await server.register(settingsRoutes, { prefix: '/api/v1/settings' });
await server.register(seoRoutes, { prefix: '/api/v1/seo' });
await server.register(blogRoutes, { prefix: '/api/v1/blog' });
await server.register(contactRoutes, { prefix: '/api/v1/contact' });
await server.register(publicRoutes, { prefix: '/api/v1/public' });

// ─── OpenAPI Spec JSON ───────────────────────────────────────────────────────

server.get('/api/v1/openapi.json', async () => {
  return server.swagger();
});

// ─── Health check ────────────────────────────────────────────────────────────

server.get('/health', async () => {
  const response: HealthResponse = {
    status: 'ok',
    version: config.apiVersion,
    timestamp: new Date().toISOString(),
  };
  return response;
});

// ─── Root ────────────────────────────────────────────────────────────────────

server.get('/', async () => {
  return {
    name: 'Paul Augustine Owoicho Portfolio CMS — API',
    version: config.apiVersion,
    docs: '/docs',
    spec: '/api/v1/openapi.json',
    health: '/health',
  };
});

// ─── Start ───────────────────────────────────────────────────────────────────

try {
  await server.listen({ port: config.port, host: config.host });
  console.log(`\n🚀  API server running at http://localhost:${config.port}`);
  console.log(`   Health: http://localhost:${config.port}/health\n`);
} catch (error) {
  server.log.error(error);
  process.exit(1);
}
