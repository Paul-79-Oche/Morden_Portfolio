import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import {
  siteSettings,
  siteProfiles,
  themeSettings,
  seoSettings,
  menus,
  menuItems,
  pages,
  pageBlocks,
  projects,
  projectCategories,
  blogPosts,
  blogCategories,
  blogTags,
  blogPostTags,
  experiences,
  education,
  certifications,
  skills,
  services,
  testimonials,
  redirects,
} from '../db/schema.js';
import { eq, asc, desc, and, or, sql } from 'drizzle-orm';
import { verifyPreviewToken } from '../services/preview.js';

export const publicRoutes: FastifyPluginAsync = async (fastify) => {
  // ─── Bootstrap (All initial settings, brand, theme & menus) ────────────────

  fastify.get('/bootstrap', async () => {
    // 1. Site Settings
    const site = await db.query.siteSettings.findFirst({
      where: eq(siteSettings.id, 'default'),
    });

    // 2. Profile
    const profile = await db.query.siteProfiles.findFirst({
      where: eq(siteProfiles.id, 'default'),
    });

    // 3. Theme
    const theme = await db.query.themeSettings.findFirst({
      where: eq(themeSettings.id, 'default'),
    });

    // 4. SEO
    const seo = await db.query.seoSettings.findFirst({
      where: eq(seoSettings.id, 'default'),
    });

    // 5. Menus
    const allMenus = await db.query.menus.findMany({
      with: {
        items: {
          where: eq(menuItems.isVisible, true),
          orderBy: [asc(menuItems.orderIndex)],
        },
      },
    });

    const headerMenu = allMenus.find((m) => m.location === 'header') || null;
    const footerMenu = allMenus.find((m) => m.location === 'footer') || null;
    const mobileMenu = allMenus.find((m) => m.location === 'mobile') || null;

    return {
      success: true,
      data: {
        siteSettings: site || null,
        profile: profile || null,
        theme: theme || null,
        seo: seo || null,
        menus: {
          header: headerMenu,
          footer: footerMenu,
          mobile: mobileMenu,
        },
      },
    };
  });

  // ─── Pages by Slug (with secure preview support) ───────────────────────────

  fastify.get<{
    Params: { slug: string };
    Querystring: { preview?: string; token?: string };
  }>('/pages/:slug', async (request, reply) => {
    const { slug } = request.params;
    const { preview, token } = request.query;

    const page = await db.query.pages.findFirst({
      where: or(eq(pages.slug, slug), slug === 'home' ? eq(pages.isHomepage, true) : undefined),
    });

    if (!page) {
      return reply.code(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: `Page '${slug}' not found` },
      });
    }

    const isPreviewRequest = preview === 'true';

    // If page is not published, verify preview token
    if (page.status !== 'published') {
      if (!isPreviewRequest || !token || !verifyPreviewToken(token, page.id)) {
        return reply.code(403).send({
          success: false,
          error: {
            code: 'PREVIEW_FORBIDDEN',
            message: 'This page is unpublished. A valid preview token is required to inspect draft content.',
          },
        });
      }
    }

    // Fetch blocks
    const blocks = await db.query.pageBlocks.findMany({
      where: and(
        eq(pageBlocks.pageId, page.id),
        isPreviewRequest ? undefined : eq(pageBlocks.isVisible, true)
      ),
      orderBy: [asc(pageBlocks.orderIndex)],
    });

    return {
      success: true,
      data: {
        page,
        blocks,
        isPreview: isPreviewRequest,
      },
    };
  });

  // ─── Projects ──────────────────────────────────────────────────────────────

  fastify.get('/projects', async () => {
    const publishedProjects = await db.query.projects.findMany({
      where: eq(projects.status, 'published'),
      orderBy: [asc(projects.displayOrder), desc(projects.createdAt)],
      with: {
        category: true,
      },
    });

    return { success: true, data: publishedProjects };
  });

  fastify.get<{ Params: { slug: string } }>('/projects/:slug', async (request, reply) => {
    const { slug } = request.params;
    const project = await db.query.projects.findFirst({
      where: and(eq(projects.slug, slug), eq(projects.status, 'published')),
      with: {
        category: true,
      },
    });

    if (!project) {
      return reply.code(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Project not found' },
      });
    }

    return { success: true, data: project };
  });

  // ─── Blog Articles ─────────────────────────────────────────────────────────

  fastify.get<{
    Querystring: { category?: string; tag?: string; page?: string; perPage?: string };
  }>('/blog', async (request) => {
    const page = Math.max(1, Number(request.query.page) || 1);
    const perPage = Math.min(50, Math.max(1, Number(request.query.perPage) || 12));
    const offset = (page - 1) * perPage;

    const publishedPosts = await db.query.blogPosts.findMany({
      where: eq(blogPosts.status, 'published'),
      limit: perPage,
      offset,
      orderBy: [desc(blogPosts.publishedAt), desc(blogPosts.createdAt)],
      with: {
        category: true,
        postTags: {
          with: {
            tag: true,
          },
        },
      },
    });

    const formatted = publishedPosts.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      featuredImage: p.featuredImage,
      category: p.category,
      publishedAt: p.publishedAt,
      readingTimeMinutes: p.readingTimeMinutes,
      tags: p.postTags.map((pt) => pt.tag),
    }));

    return {
      success: true,
      data: formatted,
      meta: { page, perPage },
    };
  });

  fastify.get<{ Params: { slug: string } }>('/blog/:slug', async (request, reply) => {
    const { slug } = request.params;
    const post = await db.query.blogPosts.findFirst({
      where: and(eq(blogPosts.slug, slug), eq(blogPosts.status, 'published')),
      with: {
        category: true,
        postTags: {
          with: {
            tag: true,
          },
        },
      },
    });

    if (!post) {
      return reply.code(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Article not found' },
      });
    }

    const formatted = {
      ...post,
      tags: post.postTags.map((pt) => pt.tag),
      postTags: undefined,
    };

    return { success: true, data: formatted };
  });

  // ─── Resume & Credentials ──────────────────────────────────────────────────

  fastify.get('/resume', async () => {
    const profile = await db.query.siteProfiles.findFirst({
      where: eq(siteProfiles.id, 'default'),
    });

    const publishedExp = await db.query.experiences.findMany({
      orderBy: [asc(experiences.displayOrder), desc(experiences.startDate)],
    });

    const publishedEdu = await db.query.education.findMany({
      orderBy: [asc(education.displayOrder), desc(education.startDate)],
    });

    const publishedCerts = await db.query.certifications.findMany({
      orderBy: [asc(certifications.displayOrder), desc(certifications.issueDate)],
    });

    const publishedSkills = await db.query.skills.findMany({
      where: eq(skills.status, 'published'),
      orderBy: [asc(skills.displayOrder)],
      with: {
        category: true,
      },
    });

    return {
      success: true,
      data: {
        profile,
        experience: publishedExp,
        education: publishedEdu,
        certifications: publishedCerts,
        skills: publishedSkills,
      },
    };
  });

  // ─── Services ──────────────────────────────────────────────────────────────

  fastify.get('/services', async () => {
    const publishedServices = await db.query.services.findMany({
      where: eq(services.status, 'published'),
      orderBy: [asc(services.displayOrder)],
    });

    return { success: true, data: publishedServices };
  });

  // ─── Testimonials ──────────────────────────────────────────────────────────

  fastify.get('/testimonials', async () => {
    const publishedTestimonials = await db.query.testimonials.findMany({
      where: eq(testimonials.status, 'published'),
      orderBy: [asc(testimonials.displayOrder)],
    });

    return { success: true, data: publishedTestimonials };
  });

  // ─── Redirect Resolution ───────────────────────────────────────────────────

  fastify.get<{ Querystring: { path?: string } }>('/redirect', async (request, reply) => {
    const path = request.query.path;
    if (!path) {
      return { success: true, data: { redirect: null } };
    }

    const rule = await db.query.redirects.findFirst({
      where: and(eq(redirects.sourcePath, path), eq(redirects.isActive, true)),
    });

    if (rule) {
      // Increment hit count asynchronously
      await db
        .update(redirects)
        .set({
          hitCount: sql`${redirects.hitCount} + 1`,
          lastAccessed: sql`CURRENT_TIMESTAMP`,
        })
        .where(eq(redirects.id, rule.id));

      return {
        success: true,
        data: {
          redirect: {
            targetUrl: rule.targetUrl,
            statusCode: rule.statusCode,
          },
        },
      };
    }

    return { success: true, data: { redirect: null } };
  });
};

