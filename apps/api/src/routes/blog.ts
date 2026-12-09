import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import {
  blogPosts,
  blogCategories,
  blogTags,
  blogPostTags,
  users,
} from '../db/schema.js';
import { eq, desc, asc, and, or, ilike, sql, count } from 'drizzle-orm';
import {
  BlogCategorySchema,
  BlogTagSchema,
  BlogPostSchema,
  BlogQuerySchema,
} from '@portfolio/validation';
import { createContentRevision, recordAudit } from '../services/revisions.js';
import crypto from 'node:crypto';

function estimateReadingTime(content: string): number {
  const wordsPerMinute = 200;
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

export const blogRoutes: FastifyPluginAsync = async (fastify) => {
  // ─── Categories ────────────────────────────────────────────────────────────

  fastify.get('/categories', async () => {
    const categories = await db.query.blogCategories.findMany({
      orderBy: [asc(blogCategories.displayOrder), asc(blogCategories.name)],
      with: {
        posts: {
          columns: { id: true },
        },
      },
    });

    const data = categories.map((c) => ({
      ...c,
      postCount: c.posts?.length || 0,
      posts: undefined,
    }));

    return { success: true, data };
  });

  fastify.post('/categories', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = BlogCategorySchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid category data' },
      });
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(blogCategories)
      .values({ id, ...parseResult.data })
      .returning();

    await recordAudit({
      userId: request.user?.id,
      action: 'create',
      entityType: 'blog_category',
      entityId: id,
      details: parseResult.data,
      ipAddress: request.ip,
    });

    return reply.code(201).send({ success: true, data: created });
  });

  fastify.put<{ Params: { id: string } }>('/categories/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const parseResult = BlogCategorySchema.partial().safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid category data' },
      });
    }

    const [updated] = await db
      .update(blogCategories)
      .set({ ...parseResult.data, updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(blogCategories.id, id))
      .returning();

    if (!updated) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Category not found' } });
    }

    await recordAudit({
      userId: request.user?.id,
      action: 'update',
      entityType: 'blog_category',
      entityId: id,
      details: parseResult.data,
      ipAddress: request.ip,
    });

    return { success: true, data: updated };
  });

  fastify.delete<{ Params: { id: string } }>('/categories/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const [deleted] = await db.delete(blogCategories).where(eq(blogCategories.id, id)).returning();

    if (!deleted) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Category not found' } });
    }

    await recordAudit({
      userId: request.user?.id,
      action: 'delete',
      entityType: 'blog_category',
      entityId: id,
      details: { name: deleted.name, slug: deleted.slug },
      ipAddress: request.ip,
    });

    return { success: true, data: deleted };
  });

  // ─── Tags ──────────────────────────────────────────────────────────────────

  fastify.get('/tags', async () => {
    const tags = await db.query.blogTags.findMany({
      orderBy: [asc(blogTags.name)],
      with: {
        postTags: {
          columns: { id: true },
        },
      },
    });

    const data = tags.map((t) => ({
      ...t,
      postCount: t.postTags?.length || 0,
      postTags: undefined,
    }));

    return { success: true, data };
  });

  fastify.post('/tags', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = BlogTagSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid tag data' },
      });
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(blogTags)
      .values({ id, ...parseResult.data })
      .returning();

    return reply.code(201).send({ success: true, data: created });
  });

  fastify.delete<{ Params: { id: string } }>('/tags/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const [deleted] = await db.delete(blogTags).where(eq(blogTags.id, id)).returning();

    if (!deleted) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Tag not found' } });
    }

    return { success: true, data: deleted };
  });

  // ─── Blog Posts ────────────────────────────────────────────────────────────

  fastify.get('/posts', async (request, reply) => {
    const parseResult = BlogQuerySchema.safeParse(request.query);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid query' },
      });
    }

    const { q, status, categoryId, page = 1, perPage = 20 } = parseResult.data;
    const offset = (page - 1) * perPage;

    const conditions = [];
    if (status) {
      conditions.push(eq(blogPosts.status, status));
    }
    if (categoryId) {
      conditions.push(eq(blogPosts.categoryId, categoryId));
    }
    if (q) {
      conditions.push(
        or(
          ilike(blogPosts.title, `%${q}%`),
          ilike(blogPosts.slug, `%${q}%`),
          ilike(blogPosts.excerpt, `%${q}%`)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(blogPosts)
      .where(whereClause);

    const total = Number(totalResult?.count || 0);

    const posts = await db.query.blogPosts.findMany({
      where: whereClause,
      limit: perPage,
      offset,
      orderBy: [desc(blogPosts.createdAt)],
      with: {
        category: true,
        author: {
          columns: { id: true, name: true, email: true },
        },
        postTags: {
          with: {
            tag: true,
          },
        },
      },
    });

    const data = posts.map((p) => ({
      ...p,
      tags: p.postTags.map((pt) => pt.tag),
      tagIds: p.postTags.map((pt) => pt.tag.id),
      postTags: undefined,
    }));

    return {
      success: true,
      data,
      meta: {
        page,
        perPage,
        total,
        totalPages: Math.ceil(total / perPage),
      },
    };
  });

  fastify.get<{ Params: { id: string } }>('/posts/:id', async (request, reply) => {
    const { id } = request.params;
    const post = await db.query.blogPosts.findFirst({
      where: or(eq(blogPosts.id, id), eq(blogPosts.slug, id)),
      with: {
        category: true,
        author: {
          columns: { id: true, name: true, email: true },
        },
        postTags: {
          with: {
            tag: true,
          },
        },
      },
    });

    if (!post) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Blog post not found' } });
    }

    const formatted = {
      ...post,
      tags: post.postTags.map((pt) => pt.tag),
      tagIds: post.postTags.map((pt) => pt.tag.id),
      postTags: undefined,
    };

    return { success: true, data: formatted };
  });

  fastify.post('/posts', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = BlogPostSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid post data' },
      });
    }

    const { tagIds, ...postData } = parseResult.data;
    const id = crypto.randomUUID();
    const readingTimeMinutes = estimateReadingTime(postData.content);
    const publishedAt =
      postData.status === 'published' ? postData.publishedAt || new Date().toISOString() : null;

    const [created] = await db
      .insert(blogPosts)
      .values({
        id,
        ...postData,
        readingTimeMinutes,
        publishedAt,
        authorId: request.user?.id || null,
      })
      .returning();

    if (!created) {
      return reply.code(500).send({ success: false, error: { code: 'SERVER_ERROR', message: 'Failed to create blog post' } });
    }

    // Link tags
    if (tagIds && tagIds.length > 0) {
      for (const tagId of tagIds) {
        await db.insert(blogPostTags).values({
          id: crypto.randomUUID(),
          postId: id,
          tagId,
        });
      }
    }

    // Create revision snapshot
    await createContentRevision({
      entityType: 'blog_post',
      entityId: id,
      snapshot: { ...created, tagIds },
      authorId: request.user?.id || 'system',
      title: 'Initial Creation',
      changeSummary: `Created article (${postData.status})`,
    });

    await recordAudit({
      userId: request.user?.id,
      action: postData.status === 'published' ? 'publish' : 'create',
      entityType: 'blog_post',
      entityId: id,
      details: { title: created.title, status: created.status },
      ipAddress: request.ip,
    });

    return reply.code(201).send({ success: true, data: created });
  });

  fastify.put<{ Params: { id: string } }>('/posts/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const parseResult = BlogPostSchema.partial().safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid post data' },
      });
    }

    const { tagIds, ...updateData } = parseResult.data;
    const existing = await db.query.blogPosts.findFirst({
      where: eq(blogPosts.id, id),
    });

    if (!existing) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Blog post not found' } });
    }

    const readingTimeMinutes = updateData.content
      ? estimateReadingTime(updateData.content)
      : existing.readingTimeMinutes;

    let publishedAt = existing.publishedAt;
    if (updateData.status === 'published' && !existing.publishedAt) {
      publishedAt = new Date().toISOString();
    }

    const [updated] = await db
      .update(blogPosts)
      .set({
        ...updateData,
        readingTimeMinutes,
        publishedAt,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(blogPosts.id, id))
      .returning();

    if (!updated) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Blog post not found' } });
    }

    // Update tags if provided
    if (tagIds !== undefined) {
      await db.delete(blogPostTags).where(eq(blogPostTags.postId, id));
      for (const tagId of tagIds) {
        await db.insert(blogPostTags).values({
          id: crypto.randomUUID(),
          postId: id,
          tagId,
        });
      }
    }

    // Create revision snapshot
    await createContentRevision({
      entityType: 'blog_post',
      entityId: id,
      snapshot: { ...updated, tagIds },
      authorId: request.user?.id || 'system',
      title: `Update: ${updated.title}`,
      changeSummary: `Status: ${updated.status}`,
    });

    await recordAudit({
      userId: request.user?.id,
      action: updateData.status === 'published' && existing.status !== 'published' ? 'publish' : 'update',
      entityType: 'blog_post',
      entityId: id,
      details: { title: updated.title, status: updated.status },
      ipAddress: request.ip,
    });

    return { success: true, data: updated };
  });

  fastify.delete<{ Params: { id: string } }>('/posts/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const [deleted] = await db.delete(blogPosts).where(eq(blogPosts.id, id)).returning();

    if (!deleted) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Blog post not found' } });
    }

    await recordAudit({
      userId: request.user?.id,
      action: 'delete',
      entityType: 'blog_post',
      entityId: id,
      details: { title: deleted.title, slug: deleted.slug },
      ipAddress: request.ip,
    });

    return { success: true, data: deleted };
  });
};
