import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { menus, menuItems } from '../db/schema.js';
import { eq, asc, sql } from 'drizzle-orm';
import { MenuSchema, MenuItemSchema, MenuItemsBatchSchema } from '@portfolio/validation';
import { recordAudit } from '../services/revisions.js';
import crypto from 'node:crypto';

export const menuRoutes: FastifyPluginAsync = async (fastify) => {
  // ─── List all menus with their items ───────────────────────────────────────
  fastify.get('/', async () => {
    // Ensure default menus exist: header, footer, mobile
    const defaultMenus = [
      { id: 'menu-header', name: 'Header Navigation', location: 'header' },
      { id: 'menu-footer', name: 'Footer Navigation', location: 'footer' },
      { id: 'menu-mobile', name: 'Mobile Navigation', location: 'mobile' },
    ];

    for (const def of defaultMenus) {
      const existing = await db.query.menus.findFirst({
        where: eq(menus.location, def.location),
      });
      if (!existing) {
        await db.insert(menus).values({
          id: def.id,
          name: def.name,
          location: def.location,
        });

        // Seed some initial items for header if brand new
        if (def.location === 'header') {
          const initialItems = [
            { label: 'Home', url: '/', orderIndex: 0 },
            { label: 'About', url: '/#about', orderIndex: 1 },
            { label: 'Projects', url: '/#projects', orderIndex: 2 },
            { label: 'Services', url: '/#services', orderIndex: 3 },
            { label: 'Experience', url: '/#experience', orderIndex: 4 },
            { label: 'Contact', url: '/#contact', orderIndex: 5 },
          ];
          for (const item of initialItems) {
            await db.insert(menuItems).values({
              id: crypto.randomUUID(),
              menuId: def.id,
              label: item.label,
              url: item.url,
              target: '_self',
              orderIndex: item.orderIndex,
              isVisible: true,
            });
          }
        }
      }
    }

    const allMenus = await db.query.menus.findMany({
      with: {
        items: {
          orderBy: [asc(menuItems.orderIndex)],
        },
      },
    });

    return { success: true, data: allMenus };
  });

  // ─── Get single menu by location or ID ─────────────────────────────────────
  fastify.get<{ Params: { location: string } }>('/location/:location', async (request, reply) => {
    const { location } = request.params;
    const menu = await db.query.menus.findFirst({
      where: eq(menus.location, location),
      with: {
        items: {
          orderBy: [asc(menuItems.orderIndex)],
        },
      },
    });

    if (!menu) {
      return reply.code(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: `Menu for location '${location}' not found` },
      });
    }

    return { success: true, data: menu };
  });

  // ─── Create a new menu ─────────────────────────────────────────────────────
  fastify.post('/', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const parseResult = MenuSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid menu data' },
      });
    }

    const id = crypto.randomUUID();
    const [created] = await db
      .insert(menus)
      .values({
        id,
        name: parseResult.data.name,
        location: parseResult.data.location,
      })
      .returning();

    await recordAudit({
      userId: request.user?.id,
      action: 'create',
      entityType: 'menu',
      entityId: id,
      details: { name: parseResult.data.name, location: parseResult.data.location },
      ipAddress: request.ip,
    });

    return reply.code(201).send({ success: true, data: created });
  });

  // ─── Batch update / reorder menu items ─────────────────────────────────────
  fastify.put<{ Params: { id: string } }>('/:id/items', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const parseResult = MenuItemsBatchSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: parseResult.error.issues[0]?.message || 'Invalid items array' },
      });
    }

    const menu = await db.query.menus.findFirst({
      where: eq(menus.id, id),
    });

    if (!menu) {
      return reply.code(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Menu not found' },
      });
    }

    // Delete existing items and insert new ordered set
    await db.delete(menuItems).where(eq(menuItems.menuId, id));

    const newItems = [];
    let order = 0;
    for (const item of parseResult.data.items) {
      const itemId = crypto.randomUUID();
      const [inserted] = await db
        .insert(menuItems)
        .values({
          id: itemId,
          menuId: id,
          label: item.label,
          url: item.url,
          target: item.target,
          orderIndex: order++,
          parentId: item.parentId || null,
          isVisible: item.isVisible ?? true,
        })
        .returning();
      newItems.push(inserted);
    }

    await db
      .update(menus)
      .set({ updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(menus.id, id));

    await recordAudit({
      userId: request.user?.id,
      action: 'update_menu_items',
      entityType: 'menu',
      entityId: id,
      details: { itemCount: newItems.length },
      ipAddress: request.ip,
    });

    return { success: true, data: newItems };
  });

  // ─── Delete a menu ─────────────────────────────────────────────────────────
  fastify.delete<{ Params: { id: string } }>('/:id', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const { id } = request.params;
    const [deleted] = await db.delete(menus).where(eq(menus.id, id)).returning();

    if (!deleted) {
      return reply.code(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Menu not found' },
      });
    }

    await recordAudit({
      userId: request.user?.id,
      action: 'delete',
      entityType: 'menu',
      entityId: id,
      details: { name: deleted.name, location: deleted.location },
      ipAddress: request.ip,
    });

    return { success: true, data: deleted };
  });
};
