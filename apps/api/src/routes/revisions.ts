/**
 * revisions.ts — API routes for Revisions and Audit Logs
 */

import type { FastifyInstance } from 'fastify';
import { eq, and, desc, count } from 'drizzle-orm';
import { db } from '../db/index.js';
import { contentRevisions, auditLogs, users } from '../db/schema.js';
import { restoreRevision } from '../services/revisions.js';

export async function revisionRoutes(server: FastifyInstance) {
  // ─── List revisions for an entity ──────────────────────────────────────────
  server.get('/:entityType/:entityId', { preHandler: [server.requireAuth] }, async (request, reply) => {
    const { entityType, entityId } = request.params as { entityType: string; entityId: string };

    const items = await db
      .select({
        id: contentRevisions.id,
        entityType: contentRevisions.entityType,
        entityId: contentRevisions.entityId,
        versionNumber: contentRevisions.versionNumber,
        title: contentRevisions.title,
        changeSummary: contentRevisions.changeSummary,
        createdAt: contentRevisions.createdAt,
        authorId: contentRevisions.authorId,
        authorName: users.name,
        authorEmail: users.email,
      })
      .from(contentRevisions)
      .leftJoin(users, eq(contentRevisions.authorId, users.id))
      .where(
        and(
          eq(contentRevisions.entityType, entityType),
          eq(contentRevisions.entityId, entityId)
        )
      )
      .orderBy(desc(contentRevisions.versionNumber));

    return reply.send({ success: true, data: items });
  });

  // ─── Get single revision with full snapshot ────────────────────────────────
  server.get('/detail/:id', { preHandler: [server.requireAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const [item] = await db
      .select({
        id: contentRevisions.id,
        entityType: contentRevisions.entityType,
        entityId: contentRevisions.entityId,
        versionNumber: contentRevisions.versionNumber,
        title: contentRevisions.title,
        snapshot: contentRevisions.snapshot,
        changeSummary: contentRevisions.changeSummary,
        createdAt: contentRevisions.createdAt,
        authorId: contentRevisions.authorId,
        authorName: users.name,
      })
      .from(contentRevisions)
      .leftJoin(users, eq(contentRevisions.authorId, users.id))
      .where(eq(contentRevisions.id, id))
      .limit(1);

    if (!item) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Revision not found' } });
    }

    return reply.send({ success: true, data: item });
  });

  // ─── Restore a revision ───────────────────────────────────────────────────
  server.post('/:id/restore', { preHandler: [server.requireAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const currentUserId = (request as any).user?.id || 'admin';
    const ipAddress = request.ip;

    try {
      const restored = await restoreRevision(id, currentUserId, ipAddress);
      return reply.send({ success: true, data: restored, message: 'Revision successfully restored' });
    } catch (err: any) {
      return reply.code(400).send({
        success: false,
        error: { code: 'RESTORE_FAILED', message: err.message || 'Failed to restore revision' },
      });
    }
  });

  // ─── List Audit Logs ──────────────────────────────────────────────────────
  server.get('/audit-logs', { preHandler: [server.requireAuth] }, async (request, reply) => {
    const query = request.query as {
      page?: string;
      perPage?: string;
      action?: string;
      entityType?: string;
    };

    const page = Math.max(1, Number(query.page ?? 1));
    const perPage = Math.min(100, Math.max(1, Number(query.perPage ?? 30)));
    const offset = (page - 1) * perPage;

    const conditions: any[] = [];
    if (query.action) conditions.push(eq(auditLogs.action, query.action));
    if (query.entityType) conditions.push(eq(auditLogs.entityType, query.entityType));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult, items] = await Promise.all([
      db.select({ count: count() }).from(auditLogs).where(where),
      db
        .select({
          id: auditLogs.id,
          userId: auditLogs.userId,
          userName: users.name,
          userEmail: users.email,
          action: auditLogs.action,
          entityType: auditLogs.entityType,
          entityId: auditLogs.entityId,
          details: auditLogs.details,
          ipAddress: auditLogs.ipAddress,
          createdAt: auditLogs.createdAt,
        })
        .from(auditLogs)
        .leftJoin(users, eq(auditLogs.userId, users.id))
        .where(where)
        .orderBy(desc(auditLogs.createdAt))
        .limit(perPage)
        .offset(offset),
    ]);

    const total = Number(totalResult[0]?.count ?? 0);

    return reply.send({
      success: true,
      data: {
        items,
        meta: { page, perPage, total, totalPages: Math.ceil(total / perPage) },
      },
    });
  });
}

