import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { pages, pageBlocks } from '../db/schema.js';
import { eq, asc, desc, and, sql } from 'drizzle-orm';
import { PageSchema, PageBlockSchema } from '@portfolio/validation';
import crypto from 'node:crypto';
import { createContentRevision, recordAudit } from '../services/revisions.js';
import { generatePreviewToken } from '../services/preview.js';

export const pageRoutes: FastifyPluginAsync = async (fastify) => {
  // ─── List Pages ────────────────────────────────────────────────────────────

  fastify.get('/', async () => {
    // Check if default homepage exists, if not seed it
    const homeCount = await db.query.pages.findFirst({
      where: eq(pages.isHomepage, true),
    });

    if (!homeCount) {
      const homeId = crypto.randomUUID();
      await db.insert(pages).values({
        id: homeId,
        title: 'Home',
        slug: 'home',
        excerpt: 'Primary landing page and portfolio showcase for Paul Augustine Owoicho.',
        isHomepage: true,
        status: 'published',
        seoTitle: 'Paul Augustine Owoicho — Professional Software Engineer & Portfolio',
        seoDescription: 'Official portfolio of Paul Augustine Owoicho, specializing in robust web architecture and digital products.',
      });

      // Seed initial blocks
      const defaultBlocks = [
        {
          blockType: 'hero',
          orderIndex: 0,
          content: {
            eyebrow: 'Full-Stack Software Engineer',
            title: 'Engineering robust applications and modern digital products.',
            description:
              'Dedicated to building scalable web architecture, clean developer experiences, and performance-driven software.',
            primaryCtaLabel: 'View Projects',
            primaryCtaUrl: '#projects',
            secondaryCtaLabel: 'Get In Touch',
            secondaryCtaUrl: '#contact',
          },
        },
        {
          blockType: 'stats',
          orderIndex: 1,
          content: {
            items: [
              { value: '4', suffix: '+', label: 'Years Experience' },
              { value: '15', suffix: '+', label: 'Completed Projects' },
              { value: '100', suffix: '%', label: 'Dedicated Focus' },
            ],
          },
        },
        {
          blockType: 'about',
          orderIndex: 2,
          content: {
            headline: 'About Paul Augustine Owoicho',
            bio: 'A passionate engineer focused on scalable TypeScript backends, responsive React frontends, and reliable cloud deployments.',
            location: 'Lagos, Nigeria',
            experienceYears: 4,
          },
        },
        {
          blockType: 'projects',
          orderIndex: 3,
          content: {
            headline: 'Featured Engineering Projects',
            subheadline: 'A selection of production-grade applications, systems, and open-source contributions.',
            layout: 'grid',
            limit: 6,
          },
        },
        {
          blockType: 'skills',
          orderIndex: 4,
          content: {
            headline: 'Technology Stack & Proficiencies',
            subheadline: 'Core tools, languages, and frameworks used daily.',
            displayMode: 'grouped',
          },
        },
        {
          blockType: 'services',
          orderIndex: 5,
          content: {
            headline: 'What I Build',
            subheadline: 'Services and technical capabilities offered to teams and organizations.',
            layout: 'cards',
          },
        },
        {
          blockType: 'experience',
          orderIndex: 6,
          content: {
            headline: 'Career Timeline',
            subheadline: 'Engineering roles, team contributions, and technical leadership.',
            layout: 'timeline',
          },
        },
        {
          blockType: 'testimonials',
          orderIndex: 7,
          content: {
            headline: 'Client & Peer Endorsements',
            subheadline: 'Feedback from colleagues and stakeholders.',
            layout: 'slider',
          },
        },
        {
          blockType: 'contact_cta',
          orderIndex: 8,
          content: {
            headline: 'Have a project in mind or looking to hire?',
            description: 'Feel free to reach out for consulting inquiries or collaboration opportunities.',
            buttonLabel: 'Send a Message',
            buttonUrl: 'mailto:admin@example.com',
            email: 'admin@example.com',
          },
        },
      ];

      for (const b of defaultBlocks) {
        await db.insert(pageBlocks).values({
          id: crypto.randomUUID(),
          pageId: homeId,
          blockType: b.blockType,
          orderIndex: b.orderIndex,
          isVisible: true,
          settings: {},
          content: b.content,
        });
      }
    }

    const allPages = await db.query.pages.findMany({
      orderBy: [desc(pages.isHomepage), desc(pages.createdAt)],
      with: {
        blocks: true,
      },
    });

    const formatted = allPages.map((p) => ({
      ...p,
      blockCount: p.blocks.length,
      blocks: undefined,
    }));

    return { success: true, data: formatted };
  });

  // ─── Get Page by ID ────────────────────────────────────────────────────────

  fastify.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const page = await db.query.pages.findFirst({
      where: eq(pages.id, request.params.id),
      with: {
        blocks: {
          orderBy: [asc(pageBlocks.orderIndex)],
        },
      },
    });

    if (!page) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Page not found' } });
    }

    return { success: true, data: page };
  });

  // ─── Get Page by Slug ──────────────────────────────────────────────────────

  fastify.get<{ Params: { slug: string } }>('/by-slug/:slug', async (request, reply) => {
    const page = await db.query.pages.findFirst({
      where: eq(pages.slug, request.params.slug),
      with: {
        blocks: {
          where: eq(pageBlocks.isVisible, true),
          orderBy: [asc(pageBlocks.orderIndex)],
        },
      },
    });

    if (!page) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Page not found' } });
    }

    return { success: true, data: page };
  });

  // ─── Create Page ───────────────────────────────────────────────────────────

  fastify.post('/', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = PageSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid page data' },
      });
    }

    const { blocks: initialBlocks, ...pageData } = parseResult.data;
    const pageId = crypto.randomUUID();

    if (pageData.isHomepage) {
      await db.update(pages).set({ isHomepage: false });
    }

    const [createdPage] = await db
      .insert(pages)
      .values({
        id: pageId,
        ...pageData,
      })
      .returning();

    // Insert blocks if provided
    if (initialBlocks && initialBlocks.length > 0) {
      for (let i = 0; i < initialBlocks.length; i++) {
        const b = initialBlocks[i]!;
        await db.insert(pageBlocks).values({
          id: crypto.randomUUID(),
          pageId,
          blockType: b.blockType,
          orderIndex: b.orderIndex ?? i,
          isVisible: b.isVisible ?? true,
          settings: b.settings ?? {},
          content: b.content ?? {},
        });
      }
    }

    const pageWithBlocks = await db.query.pages.findFirst({
      where: eq(pages.id, pageId),
      with: {
        blocks: {
          orderBy: [asc(pageBlocks.orderIndex)],
        },
      },
    });

    return reply.code(201).send({ success: true, data: pageWithBlocks });
  });

  // ─── Update Page Details ───────────────────────────────────────────────────

  fastify.put<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = PageSchema.partial().safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid page data' },
      });
    }

    const { blocks: _ignored, ...pageData } = parseResult.data;

    if (pageData.isHomepage) {
      await db.update(pages).set({ isHomepage: false });
    }

    const [updated] = await db
      .update(pages)
      .set({ ...pageData, updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(pages.id, request.params.id))
      .returning();

    if (!updated) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Page not found' } });
    }

    const authorId = (request as any).user?.id || 'admin';
    await recordAudit({
      userId: authorId,
      action: pageData.status === 'published' ? 'publish_page' : 'update_page',
      entityType: 'page',
      entityId: updated.id,
      details: { title: updated.title, status: updated.status },
      ipAddress: request.ip,
    });

    return { success: true, data: updated };
  });

  // ─── Update Page Blocks (Batch Transaction) ────────────────────────────────

  fastify.put<{ Params: { id: string }; Body: { blocks: any[] } }>(
    '/:id/blocks',
    { preHandler: [fastify.requireAuth] },
    async (request, reply) => {
      const pageId = request.params.id;
      const { blocks: incomingBlocks } = request.body;

      if (!Array.isArray(incomingBlocks)) {
        return reply.code(400).send({
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Blocks must be an array' },
        });
      }

      const existingPage = await db.query.pages.findFirst({
        where: eq(pages.id, pageId),
      });

      if (!existingPage) {
        return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Page not found' } });
      }

      // Delete existing blocks for this page and insert incoming
      await db.delete(pageBlocks).where(eq(pageBlocks.pageId, pageId));

      for (let i = 0; i < incomingBlocks.length; i++) {
        const b = incomingBlocks[i];
        await db.insert(pageBlocks).values({
          id: b.id && b.id.length > 10 ? b.id : crypto.randomUUID(),
          pageId,
          blockType: b.blockType,
          orderIndex: i,
          isVisible: b.isVisible !== false,
          settings: b.settings || {},
          content: b.content || {},
        });
      }

      // Touch page updated_at
      await db.update(pages).set({ updatedAt: sql`CURRENT_TIMESTAMP` }).where(eq(pages.id, pageId));

      const updatedPage = await db.query.pages.findFirst({
        where: eq(pages.id, pageId),
        with: {
          blocks: {
            orderBy: [asc(pageBlocks.orderIndex)],
          },
        },
      });

      // Create snapshot revision
      const authorId = (request as any).user?.id || 'admin';
      if (updatedPage) {
        await createContentRevision({
          entityType: 'page',
          entityId: pageId,
          snapshot: updatedPage,
          authorId,
          title: `Saved ${updatedPage.blocks.length} blocks`,
          changeSummary: `Updated page canvas blocks layout`,
        });

        await recordAudit({
          userId: authorId,
          action: 'update_blocks',
          entityType: 'page',
          entityId: pageId,
          details: { blockCount: updatedPage.blocks.length },
          ipAddress: request.ip,
        });
      }

      return { success: true, data: updatedPage };
    }
  );

  // ─── Generate Preview Token ───────────────────────────────────────────────

  fastify.post<{ Params: { id: string } }>('/:id/preview-token', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const page = await db.query.pages.findFirst({
      where: eq(pages.id, id),
    });

    if (!page) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Page not found' } });
    }

    const { token, expiresAt } = generatePreviewToken(page.id);
    const previewUrl = `/preview/pages/${page.slug}?token=${token}`;

    return {
      success: true,
      data: {
        token,
        expiresAt,
        previewUrl,
      },
    };
  });

  // ─── Delete Page ───────────────────────────────────────────────────────────

  fastify.delete<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const [deleted] = await db.delete(pages).where(eq(pages.id, request.params.id)).returning();

    if (!deleted) {
      return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Page not found' } });
    }

    return { success: true, data: deleted };
  });
};

