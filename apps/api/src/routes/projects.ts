import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { projects, projectCategories } from '../db/schema.js';
import { eq, desc, asc, and, sql } from 'drizzle-orm';
import { ProjectSchema, ProjectCategorySchema } from '@portfolio/validation';
import crypto from 'node:crypto';

export const projectRoutes: FastifyPluginAsync = async (fastify) => {
  // ─── Categories ────────────────────────────────────────────────────────────

  fastify.get('/categories', async () => {
    const categories = await db.query.projectCategories.findMany({
      orderBy: [asc(projectCategories.displayOrder), asc(projectCategories.name)],
    });
    return { success: true, data: categories };
  });

  fastify.post('/categories', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = ProjectCategorySchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid category data' },
      });
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(projectCategories)
      .values({ id, ...parseResult.data })
      .returning();

    return reply.code(201).send({ success: true, data: created });
  });

  fastify.put<{ Params: { id: string } }>('/categories/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = ProjectCategorySchema.partial().safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid category data' },
      });
    }

    const [updated] = await db
      .update(projectCategories)
      .set({ ...parseResult.data, updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(projectCategories.id, request.params.id))
      .returning();

    if (!updated) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Category not found' } });
    }

    return { success: true, data: updated };
  });

  fastify.delete<{ Params: { id: string } }>('/categories/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const [deleted] = await db
      .delete(projectCategories)
      .where(eq(projectCategories.id, request.params.id))
      .returning();

    if (!deleted) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Category not found' } });
    }

    return { success: true, data: deleted };
  });

  // ─── Projects ──────────────────────────────────────────────────────────────

  fastify.get<{ Querystring: { status?: string; category?: string } }>('/', async (request) => {
    const { status, category } = request.query;

    const conditions = [];
    if (status && status !== 'all') {
      conditions.push(eq(projects.status, status));
    }
    if (category) {
      conditions.push(eq(projects.categoryId, category));
    }

    const items = await db.query.projects.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      with: { category: true },
      orderBy: [asc(projects.displayOrder), desc(projects.createdAt)],
    });

    return { success: true, data: items };
  });

  fastify.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const project = await db.query.projects.findFirst({
      where: eq(projects.id, request.params.id),
      with: { category: true },
    });

    if (!project) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } });
    }

    return { success: true, data: project };
  });

  fastify.post('/', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = ProjectSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid project data' },
      });
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(projects)
      .values({ id, ...parseResult.data })
      .returning();

    return reply.code(201).send({ success: true, data: created });
  });

  fastify.put<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = ProjectSchema.partial().safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid project data' },
      });
    }

    const [updated] = await db
      .update(projects)
      .set({ ...parseResult.data, updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(projects.id, request.params.id))
      .returning();

    if (!updated) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } });
    }

    return { success: true, data: updated };
  });

  fastify.delete<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const [deleted] = await db
      .delete(projects)
      .where(eq(projects.id, request.params.id))
      .returning();

    if (!deleted) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Project not found' } });
    }

    return { success: true, data: deleted };
  });
};

