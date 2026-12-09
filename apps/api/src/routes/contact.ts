import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { contactMessages } from '../db/schema.js';
import { eq, desc, and, or, ilike, sql, count } from 'drizzle-orm';
import {
  ContactMessageSubmitSchema,
  ContactMessageUpdateSchema,
  ContactMessageQuerySchema,
} from '@portfolio/validation';
import { recordAudit } from '../services/revisions.js';
import crypto from 'node:crypto';

export const contactRoutes: FastifyPluginAsync = async (fastify) => {
  // ─── Public Submission ─────────────────────────────────────────────────────

  fastify.post('/', async (request, reply) => {
    const parseResult = ContactMessageSubmitSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid form input' },
      });
    }

    // Honeypot check
    if (parseResult.data.honeypot && parseResult.data.honeypot.length > 0) {
      // Silently return success to bot without saving
      return reply.code(200).send({ success: true, message: 'Message received' });
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(contactMessages)
      .values({
        id,
        name: parseResult.data.name,
        email: parseResult.data.email,
        subject: parseResult.data.subject,
        message: parseResult.data.message,
        status: 'unread',
        isStarred: false,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'] || null,
      })
      .returning();

    return reply.code(201).send({
      success: true,
      message: 'Thank you for reaching out! Your message has been received.',
      data: { id: created?.id },
    });
  });

  // ─── Admin Inbox ───────────────────────────────────────────────────────────

  fastify.get('/messages', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = ContactMessageQuerySchema.safeParse(request.query);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid query' },
      });
    }

    const { q, status, isStarred, page = 1, perPage = 20 } = parseResult.data;
    const offset = (page - 1) * perPage;

    const conditions = [];
    if (status) {
      conditions.push(eq(contactMessages.status, status));
    }
    if (isStarred !== undefined) {
      conditions.push(eq(contactMessages.isStarred, isStarred));
    }
    if (q) {
      conditions.push(
        or(
          ilike(contactMessages.name, `%${q}%`),
          ilike(contactMessages.email, `%${q}%`),
          ilike(contactMessages.subject, `%${q}%`),
          ilike(contactMessages.message, `%${q}%`)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Filtered messages
    const messages = await db.query.contactMessages.findMany({
      where: whereClause,
      limit: perPage,
      offset,
      orderBy: [desc(contactMessages.createdAt)],
    });

    // Counts for inbox navigation badges
    const [unreadCountResult] = await db
      .select({ count: count() })
      .from(contactMessages)
      .where(eq(contactMessages.status, 'unread'));

    const [totalCountResult] = await db
      .select({ count: count() })
      .from(contactMessages);

    const [starredCountResult] = await db
      .select({ count: count() })
      .from(contactMessages)
      .where(eq(contactMessages.isStarred, true));

    return {
      success: true,
      data: messages,
      meta: {
        page,
        perPage,
        total: Number(totalCountResult?.count || 0),
        unreadCount: Number(unreadCountResult?.count || 0),
        starredCount: Number(starredCountResult?.count || 0),
      },
    };
  });

  fastify.get<{ Params: { id: string } }>('/messages/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const msg = await db.query.contactMessages.findFirst({
      where: eq(contactMessages.id, id),
    });

    if (!msg) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Message not found' } });
    }

    // Auto mark as 'read' if it was unread
    if (msg.status === 'unread') {
      await db
        .update(contactMessages)
        .set({ status: 'read', updatedAt: sql`CURRENT_TIMESTAMP` })
        .where(eq(contactMessages.id, id));
      msg.status = 'read';
    }

    return { success: true, data: msg };
  });

  fastify.put<{ Params: { id: string } }>('/messages/:id/status', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const parseResult = ContactMessageUpdateSchema.safeParse(request.body);
    if (!parseResult.success || !parseResult.data.status) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Valid status is required' },
      });
    }

    const status = parseResult.data.status;
    const repliedAt = status === 'replied' ? new Date().toISOString() : undefined;

    const [updated] = await db
      .update(contactMessages)
      .set({
        status,
        ...(repliedAt ? { repliedAt } : {}),
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(contactMessages.id, id))
      .returning();

    if (!updated) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Message not found' } });
    }

    await recordAudit({
      userId: request.user?.id,
      action: 'update_status',
      entityType: 'contact_message',
      entityId: id,
      details: { status: updated.status, email: updated.email },
      ipAddress: request.ip,
    });

    return { success: true, data: updated };
  });

  fastify.put<{ Params: { id: string } }>('/messages/:id/star', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const current = await db.query.contactMessages.findFirst({
      where: eq(contactMessages.id, id),
    });

    if (!current) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Message not found' } });
    }

    const [updated] = await db
      .update(contactMessages)
      .set({
        isStarred: !current.isStarred,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(contactMessages.id, id))
      .returning();

    return { success: true, data: updated };
  });

  fastify.delete<{ Params: { id: string } }>('/messages/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const [deleted] = await db.delete(contactMessages).where(eq(contactMessages.id, id)).returning();

    if (!deleted) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Message not found' } });
    }

    await recordAudit({
      userId: request.user?.id,
      action: 'delete',
      entityType: 'contact_message',
      entityId: id,
      details: { email: deleted.email, subject: deleted.subject },
      ipAddress: request.ip,
    });

    return { success: true, data: deleted };
  });
};

