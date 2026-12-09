/**
 * revisions.ts — Revisions & Audit Logging service
 */

import { randomUUID } from 'node:crypto';
import { eq, and, desc, count } from 'drizzle-orm';
import { db } from '../db/index.js';
import { contentRevisions, auditLogs, pages, pageBlocks, projects, users } from '../db/schema.js';

const MAX_REVISIONS_PER_ENTITY = 25;

export interface CreateRevisionParams {
  entityType: 'page' | 'project' | string;
  entityId: string;
  snapshot: Record<string, any>;
  authorId: string;
  title?: string | null;
  changeSummary?: string | null;
}

export interface RecordAuditParams {
  userId?: string | null;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  details?: Record<string, any>;
  ipAddress?: string | null;
}

/**
 * Record an audit log entry
 */
export async function recordAudit(params: RecordAuditParams) {
  try {
    const id = randomUUID();
    await db.insert(auditLogs).values({
      id,
      userId: params.userId ?? null,
      action: params.action,
      entityType: params.entityType ?? null,
      entityId: params.entityId ?? null,
      details: params.details ?? {},
      ipAddress: params.ipAddress ?? null,
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Failed to record audit log:', err);
  }
}

/**
 * Create a new immutable content revision snapshot
 */
export async function createContentRevision(params: CreateRevisionParams) {
  const { entityType, entityId, snapshot, authorId, title, changeSummary } = params;

  // Calculate next version number
  const [existingCount] = await db
    .select({ count: count() })
    .from(contentRevisions)
    .where(
      and(
        eq(contentRevisions.entityType, entityType),
        eq(contentRevisions.entityId, entityId)
      )
    );

  const versionNumber = Number(existingCount?.count ?? 0) + 1;
  const now = new Date().toISOString();
  const id = randomUUID();

  const [revision] = await db
    .insert(contentRevisions)
    .values({
      id,
      entityType,
      entityId,
      versionNumber,
      title: title || `Version ${versionNumber}`,
      snapshot,
      changeSummary: changeSummary || null,
      authorId,
      createdAt: now,
    })
    .returning();

  // Prune old revisions beyond limit
  if (versionNumber > MAX_REVISIONS_PER_ENTITY) {
    const allRevisions = await db
      .select({ id: contentRevisions.id })
      .from(contentRevisions)
      .where(
        and(
          eq(contentRevisions.entityType, entityType),
          eq(contentRevisions.entityId, entityId)
        )
      )
      .orderBy(desc(contentRevisions.versionNumber));

    const toDelete = allRevisions.slice(MAX_REVISIONS_PER_ENTITY);
    for (const item of toDelete) {
      await db.delete(contentRevisions).where(eq(contentRevisions.id, item.id));
    }
  }

  return revision;
}

/**
 * Restore an entity from a revision snapshot
 */
export async function restoreRevision(revisionId: string, currentUserId: string, ipAddress?: string) {
  const [rev] = await db
    .select()
    .from(contentRevisions)
    .where(eq(contentRevisions.id, revisionId))
    .limit(1);

  if (!rev) {
    throw new Error('Revision not found');
  }

  const { entityType, entityId, snapshot, versionNumber } = rev;
  const now = new Date().toISOString();

  if (entityType === 'page') {
    // 1. Update page metadata
    await db
      .update(pages)
      .set({
        title: snapshot.title,
        slug: snapshot.slug,
        excerpt: snapshot.excerpt ?? null,
        featuredImage: snapshot.featuredImage ?? null,
        isHomepage: snapshot.isHomepage ?? false,
        status: snapshot.status ?? 'draft',
        seoTitle: snapshot.seoTitle ?? null,
        seoDescription: snapshot.seoDescription ?? null,
        updatedAt: now,
      })
      .where(eq(pages.id, entityId));

    // 2. Replace blocks if present in snapshot
    if (Array.isArray(snapshot.blocks)) {
      await db.delete(pageBlocks).where(eq(pageBlocks.pageId, entityId));
      for (let i = 0; i < snapshot.blocks.length; i++) {
        const b = snapshot.blocks[i];
        await db.insert(pageBlocks).values({
          id: b.id || randomUUID(),
          pageId: entityId,
          blockType: b.blockType,
          orderIndex: i,
          isVisible: b.isVisible !== false,
          settings: b.settings || {},
          content: b.content || {},
          createdAt: now,
          updatedAt: now,
        });
      }
    }
  } else if (entityType === 'project') {
    await db
      .update(projects)
      .set({
        title: snapshot.title,
        slug: snapshot.slug,
        shortDescription: snapshot.shortDescription,
        longDescription: snapshot.longDescription ?? null,
        categoryId: snapshot.categoryId ?? null,
        featuredImage: snapshot.featuredImage ?? null,
        liveUrl: snapshot.liveUrl ?? null,
        repoUrl: snapshot.repoUrl ?? null,
        role: snapshot.role ?? null,
        client: snapshot.client ?? null,
        startDate: snapshot.startDate ?? null,
        endDate: snapshot.endDate ?? null,
        technologies: snapshot.technologies ?? [],
        challenge: snapshot.challenge ?? null,
        solution: snapshot.solution ?? null,
        results: snapshot.results ?? null,
        status: snapshot.status ?? 'draft',
        displayOrder: snapshot.displayOrder ?? 0,
        updatedAt: now,
      })
      .where(eq(projects.id, entityId));
  } else {
    throw new Error(`Unsupported entity type: ${entityType}`);
  }

  // Record revision representing the restore
  const newRev = await createContentRevision({
    entityType,
    entityId,
    snapshot,
    authorId: currentUserId,
    title: `Restored to Version ${versionNumber}`,
    changeSummary: `Restored from revision #${versionNumber} (created ${rev.createdAt})`,
  });

  // Log audit
  await recordAudit({
    userId: currentUserId,
    action: 'restore_revision',
    entityType,
    entityId,
    details: { restoredRevisionId: revisionId, restoredVersion: versionNumber },
    ipAddress,
  });

  return newRev;
}

