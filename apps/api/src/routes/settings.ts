import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { siteSettings, siteProfiles, themeSettings } from '../db/schema.js';
import { eq, sql } from 'drizzle-orm';
import { SiteSettingsSchema, SiteProfileSchema, ThemeSettingsSchema } from '@portfolio/validation';
import { recordAudit } from '../services/revisions.js';

export const settingsRoutes: FastifyPluginAsync = async (fastify) => {
  // ─── Site Settings ──────────────────────────────────────────────────────────

  fastify.get('/site', async () => {
    let current = await db.query.siteSettings.findFirst({
      where: eq(siteSettings.id, 'default'),
    });

    if (!current) {
      const [seeded] = await db
        .insert(siteSettings)
        .values({
          id: 'default',
          siteName: 'Paul Augustine Owoicho Portfolio',
          tagline: 'Senior Software Engineer & Full-Stack Architect',
          footerText: '© 2026 Paul Augustine Owoicho. All rights reserved.',
          maintenanceMode: false,
          contactEmail: 'paul@example.com',
          contactLocation: 'Lagos, Nigeria',
          socialLinks: [
            { platform: 'GitHub', url: 'https://github.com', label: 'GitHub' },
            { platform: 'LinkedIn', url: 'https://linkedin.com', label: 'LinkedIn' },
            { platform: 'Twitter', url: 'https://twitter.com', label: 'X (Twitter)' },
          ],
        })
        .returning();
      current = seeded;
    }

    return { success: true, data: current };
  });

  fastify.put('/site', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = SiteSettingsSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid site settings data' },
      });
    }

    // Ensure default row exists
    const existing = await db.query.siteSettings.findFirst({
      where: eq(siteSettings.id, 'default'),
    });

    let updated;
    if (!existing) {
      const [inserted] = await db
        .insert(siteSettings)
        .values({
          id: 'default',
          ...parseResult.data,
        })
        .returning();
      updated = inserted;
    } else {
      const [res] = await db
        .update(siteSettings)
        .set({
          ...parseResult.data,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        })
        .where(eq(siteSettings.id, 'default'))
        .returning();
      updated = res;
    }

    await recordAudit({
      userId: request.user?.id,
      action: 'update',
      entityType: 'site_settings',
      entityId: 'default',
      details: parseResult.data,
      ipAddress: request.ip,
    });

    return { success: true, data: updated };
  });

  // ─── Site Profile (Paul Augustine Owoicho Identity) ─────────────────────────

  fastify.get('/profile', async () => {
    let current = await db.query.siteProfiles.findFirst({
      where: eq(siteProfiles.id, 'default'),
    });

    if (!current) {
      const [seeded] = await db
        .insert(siteProfiles)
        .values({
          id: 'default',
          fullName: 'Paul Augustine Owoicho',
          professionalTitle: 'Senior Software Engineer',
          shortBio: 'Specializing in high-performance web systems, distributed architectures, and intuitive admin tooling.',
          longBio: 'With extensive experience architecting full-stack web platforms, microservices, and design systems, I help companies turn ambitious technical visions into production realities.',
          location: 'Lagos, Nigeria',
          email: 'paul@example.com',
          availabilityStatus: 'Available for select opportunities',
          primaryCtaLabel: 'Explore Projects',
          primaryCtaUrl: '#projects',
          secondaryCtaLabel: 'Contact Me',
          secondaryCtaUrl: '#contact',
        })
        .returning();
      current = seeded;
    }

    return { success: true, data: current };
  });

  fastify.put('/profile', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = SiteProfileSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid profile data' },
      });
    }

    const existing = await db.query.siteProfiles.findFirst({
      where: eq(siteProfiles.id, 'default'),
    });

    let updated;
    if (!existing) {
      const [inserted] = await db
        .insert(siteProfiles)
        .values({
          id: 'default',
          ...parseResult.data,
        })
        .returning();
      updated = inserted;
    } else {
      const [res] = await db
        .update(siteProfiles)
        .set({
          ...parseResult.data,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        })
        .where(eq(siteProfiles.id, 'default'))
        .returning();
      updated = res;
    }

    await recordAudit({
      userId: request.user?.id,
      action: 'update',
      entityType: 'site_profile',
      entityId: 'default',
      details: parseResult.data,
      ipAddress: request.ip,
    });

    return { success: true, data: updated };
  });

  // ─── Theme Settings ─────────────────────────────────────────────────────────

  fastify.get('/theme', async () => {
    let current = await db.query.themeSettings.findFirst({
      where: eq(themeSettings.id, 'default'),
    });

    if (!current) {
      const [seeded] = await db
        .insert(themeSettings)
        .values({
          id: 'default',
          primaryColor: '#4F46E5',
          primaryDarkColor: '#3730A3',
          accentColor: '#E07A6F',
          highlightColor: '#F59E0B',
          lightBg: '#F8FAFC',
          lightSurface: '#FFFFFF',
          lightText: '#0F172A',
          lightMuted: '#475569',
          lightBorder: '#E2E8F0',
          darkBg: '#0B1020',
          darkSurface: '#121A2F',
          darkText: '#E2E8F0',
          darkMuted: '#94A3B8',
          darkBorder: '#24304A',
          borderRadius: '0.75rem',
        })
        .returning();
      current = seeded;
    }

    return { success: true, data: current };
  });

  fastify.put('/theme', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = ThemeSettingsSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid theme data' },
      });
    }

    const existing = await db.query.themeSettings.findFirst({
      where: eq(themeSettings.id, 'default'),
    });

    let updated;
    if (!existing) {
      const [inserted] = await db
        .insert(themeSettings)
        .values({
          id: 'default',
          ...parseResult.data,
        })
        .returning();
      updated = inserted;
    } else {
      const [res] = await db
        .update(themeSettings)
        .set({
          ...parseResult.data,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        })
        .where(eq(themeSettings.id, 'default'))
        .returning();
      updated = res;
    }

    await recordAudit({
      userId: request.user?.id,
      action: 'update',
      entityType: 'theme_settings',
      entityId: 'default',
      details: parseResult.data,
      ipAddress: request.ip,
    });

    return { success: true, data: updated };
  });
};

