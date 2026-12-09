import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { services } from '../db/schema.js';
import { eq, asc, sql } from 'drizzle-orm';
import { ServiceSchema } from '@portfolio/validation';
import crypto from 'node:crypto';

export const serviceRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get<{ Querystring: { status?: string } }>('/', async (request) => {
    const { status } = request.query;
    const items = await db.query.services.findMany({
      where: status && status !== 'all' ? eq(services.status, status) : undefined,
      orderBy: [asc(services.displayOrder), asc(services.title)],
    });
    return { success: true, data: items };
  });

  fastify.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const service = await db.query.services.findFirst({
      where: eq(services.id, request.params.id),
    });

    if (!service) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Service not found' } });
    }

    return { success: true, data: service };
  });

  fastify.post('/', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = ServiceSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid service data' },
      });
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(services)
      .values({ id, ...parseResult.data })
      .returning();

    return reply.code(201).send({ success: true, data: created });
  });

  fastify.put<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = ServiceSchema.partial().safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid service data' },
      });
    }

    const [updated] = await db
      .update(services)
      .set({ ...parseResult.data, updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(services.id, request.params.id))
      .returning();

    if (!updated) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Service not found' } });
    }

    return { success: true, data: updated };
  });

  fastify.delete<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const [deleted] = await db
      .delete(services)
      .where(eq(services.id, request.params.id))
      .returning();

    if (!deleted) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Service not found' } });
    }

    return { success: true, data: deleted };
  });
};

