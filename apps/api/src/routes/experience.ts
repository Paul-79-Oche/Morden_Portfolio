import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { experiences } from '../db/schema.js';
import { eq, asc, desc, sql } from 'drizzle-orm';
import { ExperienceSchema } from '@portfolio/validation';
import crypto from 'node:crypto';

export const experienceRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', async () => {
    const items = await db.query.experiences.findMany({
      orderBy: [asc(experiences.displayOrder), desc(experiences.startDate)],
    });
    return { success: true, data: items };
  });

  fastify.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const item = await db.query.experiences.findFirst({
      where: eq(experiences.id, request.params.id),
    });

    if (!item) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Experience not found' } });
    }

    return { success: true, data: item };
  });

  fastify.post('/', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = ExperienceSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid experience data' },
      });
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(experiences)
      .values({ id, ...parseResult.data })
      .returning();

    return reply.code(201).send({ success: true, data: created });
  });

  fastify.put<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = ExperienceSchema.partial().safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid experience data' },
      });
    }

    const [updated] = await db
      .update(experiences)
      .set({ ...parseResult.data, updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(experiences.id, request.params.id))
      .returning();

    if (!updated) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Experience not found' } });
    }

    return { success: true, data: updated };
  });

  fastify.delete<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const [deleted] = await db
      .delete(experiences)
      .where(eq(experiences.id, request.params.id))
      .returning();

    if (!deleted) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Experience not found' } });
    }

    return { success: true, data: deleted };
  });
};

