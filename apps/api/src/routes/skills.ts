import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { skills, skillCategories } from '../db/schema.js';
import { eq, asc, and, sql } from 'drizzle-orm';
import { SkillSchema, SkillCategorySchema } from '@portfolio/validation';
import crypto from 'node:crypto';

export const skillRoutes: FastifyPluginAsync = async (fastify) => {
  // ─── Categories ────────────────────────────────────────────────────────────

  fastify.get('/categories', async () => {
    const categories = await db.query.skillCategories.findMany({
      orderBy: [asc(skillCategories.displayOrder), asc(skillCategories.name)],
    });
    return { success: true, data: categories };
  });

  fastify.post('/categories', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = SkillCategorySchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid category data' },
      });
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(skillCategories)
      .values({ id, ...parseResult.data })
      .returning();

    return reply.code(201).send({ success: true, data: created });
  });

  fastify.put<{ Params: { id: string } }>('/categories/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = SkillCategorySchema.partial().safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid category data' },
      });
    }

    const [updated] = await db
      .update(skillCategories)
      .set({ ...parseResult.data, updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(skillCategories.id, request.params.id))
      .returning();

    if (!updated) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Category not found' } });
    }

    return { success: true, data: updated };
  });

  fastify.delete<{ Params: { id: string } }>('/categories/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const [deleted] = await db
      .delete(skillCategories)
      .where(eq(skillCategories.id, request.params.id))
      .returning();

    if (!deleted) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Category not found' } });
    }

    return { success: true, data: deleted };
  });

  // ─── Skills ────────────────────────────────────────────────────────────────

  fastify.get<{ Querystring: { status?: string; category?: string } }>('/', async (request) => {
    const { status, category } = request.query;

    const conditions = [];
    if (status && status !== 'all') {
      conditions.push(eq(skills.status, status));
    }
    if (category) {
      conditions.push(eq(skills.categoryId, category));
    }

    const items = await db.query.skills.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      with: { category: true },
      orderBy: [asc(skills.displayOrder), asc(skills.name)],
    });

    return { success: true, data: items };
  });

  fastify.post('/', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = SkillSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid skill data' },
      });
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(skills)
      .values({ id, ...parseResult.data })
      .returning();

    return reply.code(201).send({ success: true, data: created });
  });

  fastify.put<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = SkillSchema.partial().safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid skill data' },
      });
    }

    const [updated] = await db
      .update(skills)
      .set({ ...parseResult.data, updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(skills.id, request.params.id))
      .returning();

    if (!updated) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Skill not found' } });
    }

    return { success: true, data: updated };
  });

  fastify.delete<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const [deleted] = await db
      .delete(skills)
      .where(eq(skills.id, request.params.id))
      .returning();

    if (!deleted) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Skill not found' } });
    }

    return { success: true, data: deleted };
  });
};

