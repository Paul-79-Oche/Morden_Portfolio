import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { seoSettings, redirects } from '../db/schema.js';
import { eq, desc, sql, ilike, or } from 'drizzle-orm';
import { SeoSettingsSchema, RedirectSchema, RedirectQuerySchema } from '@portfolio/validation';
import { recordAudit } from '../services/revisions.js';
import crypto from 'node:crypto';

export const seoRoutes: FastifyPluginAsync = async (fastify) => {
  // ─── Global SEO Settings ───────────────────────────────────────────────────

  fastify.get('/settings', async () => {
    let current = await db.query.seoSettings.findFirst({
      where: eq(seoSettings.id, 'default'),
    });

    if (!current) {
      const [seeded] = await db
        .insert(seoSettings)
        .values({
          id: 'default',
          metaTitleTemplate: '%s | Paul Augustine Owoicho',
          defaultMetaDescription:
            'Professional Personal Portfolio & Full-Stack Engineering Architecture by Paul Augustine Owoicho.',
          canonicalBaseUrl: 'https://paulowoicho.dev',
          twitterHandle: '@paulowoicho',
          twitterCardType: 'summary_large_image',
          robotsIndex: true,
          robotsFollow: true,
        })
        .returning();
      current = seeded;
    }

    return { success: true, data: current };
  });

  fastify.put('/settings', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = SeoSettingsSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid SEO data' },
      });
    }

    const existing = await db.query.seoSettings.findFirst({
      where: eq(seoSettings.id, 'default'),
    });

    let updated;
    if (!existing) {
      const [inserted] = await db
        .insert(seoSettings)
        .values({
          id: 'default',
          ...parseResult.data,
        })
        .returning();
      updated = inserted;
    } else {
      const [res] = await db
        .update(seoSettings)
        .set({
          ...parseResult.data,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        })
        .where(eq(seoSettings.id, 'default'))
        .returning();
      updated = res;
    }

    await recordAudit({
      userId: request.user?.id,
      action: 'update',
      entityType: 'seo_settings',
      entityId: 'default',
      details: parseResult.data,
      ipAddress: request.ip,
    });

    return { success: true, data: updated };
  });

  // ─── URL Redirects ─────────────────────────────────────────────────────────

  fastify.get('/redirects', async (request, reply) => {
    const parseResult = RedirectQuerySchema.safeParse(request.query);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid query' },
      });
    }

    const { q, isActive } = parseResult.data;

    const items = await db.query.redirects.findMany({
      where: (table, { and, eq, or, ilike }) => {
        const conditions = [];
        if (isActive !== undefined) {
          conditions.push(eq(table.isActive, isActive));
        }
        if (q) {
          conditions.push(
            or(
              ilike(table.sourcePath, `%${q}%`),
              ilike(table.targetUrl, `%${q}%`)
            )
          );
        }
        return conditions.length > 0 ? and(...conditions) : undefined;
      },
      orderBy: [desc(redirects.createdAt)],
    });

    return { success: true, data: items };
  });

  fastify.post('/redirects', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = RedirectSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid redirect data' },
      });
    }

    // Check if sourcePath already exists
    const existing = await db.query.redirects.findFirst({
      where: eq(redirects.sourcePath, parseResult.data.sourcePath),
    });
    if (existing) {
      return reply.code(409).send({
        success: false,
        error: { code: 'CONFLICT', message: `Redirect source path '${parseResult.data.sourcePath}' already exists` },
      });
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(redirects)
      .values({
        id,
        sourcePath: parseResult.data.sourcePath,
        targetUrl: parseResult.data.targetUrl,
        statusCode: parseResult.data.statusCode,
        isActive: parseResult.data.isActive ?? true,
      })
      .returning();

    await recordAudit({
      userId: request.user?.id,
      action: 'create',
      entityType: 'redirect',
      entityId: id,
      details: parseResult.data,
      ipAddress: request.ip,
    });

    return reply.code(201).send({ success: true, data: created });
  });

  fastify.put<{ Params: { id: string } }>('/redirects/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const parseResult = RedirectSchema.partial().safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid redirect data' },
      });
    }

    // If sourcePath updated, check conflict
    if (parseResult.data.sourcePath) {
      const existing = await db.query.redirects.findFirst({
        where: eq(redirects.sourcePath, parseResult.data.sourcePath),
      });
      if (existing && existing.id !== id) {
        return reply.code(409).send({
          success: false,
          error: { code: 'CONFLICT', message: `Redirect source path '${parseResult.data.sourcePath}' already exists` },
        });
      }
    }

    const [updated] = await db
      .update(redirects)
      .set({
        ...parseResult.data,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(redirects.id, id))
      .returning();

    if (!updated) {
      return reply.code(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Redirect not found' },
      });
    }

    await recordAudit({
      userId: request.user?.id,
      action: 'update',
      entityType: 'redirect',
      entityId: id,
      details: parseResult.data,
      ipAddress: request.ip,
    });

    return { success: true, data: updated };
  });

  fastify.delete<{ Params: { id: string } }>('/redirects/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const [deleted] = await db.delete(redirects).where(eq(redirects.id, id)).returning();

    if (!deleted) {
      return reply.code(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Redirect not found' },
      });
    }

    await recordAudit({
      userId: request.user?.id,
      action: 'delete',
      entityType: 'redirect',
      entityId: id,
      details: { sourcePath: deleted.sourcePath, targetUrl: deleted.targetUrl },
      ipAddress: request.ip,
    });

    return { success: true, data: deleted };
  });
};

