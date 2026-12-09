import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { education } from '../db/schema.js';
import { eq, asc, desc, sql } from 'drizzle-orm';
import { EducationSchema } from '@portfolio/validation';
import crypto from 'node:crypto';

export const educationRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', async () => {
    const items = await db.query.education.findMany({
      orderBy: [asc(education.displayOrder), desc(education.startDate)],
    });
    return { success: true, data: items };
  });

  fastify.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const item = await db.query.education.findFirst({
      where: eq(education.id, request.params.id),
    });

    if (!item) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Education record not found' } });
    }

    return { success: true, data: item };
  });

  fastify.post('/', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = EducationSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid education data' },
      });
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(education)
      .values({ id, ...parseResult.data })
      .returning();

    return reply.code(201).send({ success: true, data: created });
  });

  fastify.put<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = EducationSchema.partial().safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid education data' },
      });
    }

    const [updated] = await db
      .update(education)
      .set({ ...parseResult.data, updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(education.id, request.params.id))
      .returning();

    if (!updated) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Education record not found' } });
    }

    return { success: true, data: updated };
  });

  fastify.delete<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const [deleted] = await db
      .delete(education)
      .where(eq(education.id, request.params.id))
      .returning();

    if (!deleted) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Education record not found' } });
    }

    return { success: true, data: deleted };
  });
};

