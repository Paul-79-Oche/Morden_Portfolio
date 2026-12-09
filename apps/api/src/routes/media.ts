/**
 * media.ts — Media Library API routes
 *
 * Handles upload (Cloudinary), CRUD for assets and folders.
 * All routes require authentication.
 */

import type { FastifyInstance } from 'fastify';
import { randomUUID } from 'node:crypto';
import { eq, and, ilike, or, desc, count, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { mediaAssets, mediaFolders } from '../db/schema.js';
import { cloudinary } from '../lib/cloudinary.js';
import { UpdateMediaAssetSchema, CreateFolderSchema } from '@portfolio/validation';

// Allowed MIME type patterns
const ALLOWED_RESOURCE_TYPES = ['image', 'video', 'raw'] as const;
const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function mediaRoutes(server: FastifyInstance) {
  // ─── Upload one or more files ──────────────────────────────────────────────
  server.post('/upload', {
    preHandler: [server.requireAuth],
  }, async (request, reply) => {
    const parts = request.parts();
    let folderId: string | null = null;
    const created: typeof mediaAssets.$inferSelect[] = [];

    for await (const part of parts) {
      if (part.type === 'field' && part.fieldname === 'folderId') {
        folderId = String(part.value) || null;
        continue;
      }

      if (part.type !== 'file') continue;

      // Size guard (stream-based check via bytesRead after upload)
      const chunks: Buffer[] = [];
      for await (const chunk of part.file) {
        chunks.push(chunk);
      }
      const buffer = Buffer.concat(chunks);

      if (buffer.byteLength > MAX_FILE_SIZE_BYTES) {
        return reply.code(413).send({
          success: false,
          error: { code: 'FILE_TOO_LARGE', message: `File "${part.filename}" exceeds 50 MB limit.` },
        });
      }

      // Determine resource_type from mimetype
      let resourceType: 'image' | 'video' | 'raw' = 'raw';
      if (part.mimetype.startsWith('image/')) resourceType = 'image';
      else if (part.mimetype.startsWith('video/')) resourceType = 'video';

      // Upload to Cloudinary
      const uploadResult = await new Promise<any>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            resource_type: resourceType,
            folder: 'portfolio-cms',
            use_filename: true,
            unique_filename: true,
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        uploadStream.end(buffer);
      });

      const now = new Date().toISOString();
      const id = randomUUID();

      const [asset] = await db.insert(mediaAssets).values({
        id,
        folderId: folderId || null,
        cloudinaryPublicId: uploadResult.public_id,
        cloudinaryUrl: uploadResult.secure_url,
        format: uploadResult.format || part.mimetype.split('/')[1] || 'bin',
        resourceType,
        originalFilename: part.filename,
        displayName: part.filename,
        bytes: uploadResult.bytes ?? buffer.byteLength,
        width: uploadResult.width ?? null,
        height: uploadResult.height ?? null,
        tags: uploadResult.tags ?? [],
        createdAt: now,
        updatedAt: now,
      }).returning();

      if (asset) {
        created.push(asset);
      }
    }

    return reply.code(201).send({ success: true, data: created });
  });

  // ─── List assets ──────────────────────────────────────────────────────────
  server.get('/assets', { preHandler: [server.requireAuth] }, async (request, reply) => {
    const query = request.query as {
      page?: string;
      perPage?: string;
      folderId?: string;
      resourceType?: string;
      search?: string;
    };

    const page = Math.max(1, Number(query.page ?? 1));
    const perPage = Math.min(100, Math.max(1, Number(query.perPage ?? 30)));
    const offset = (page - 1) * perPage;

    const conditions: any[] = [];

    if (query.folderId) {
      conditions.push(eq(mediaAssets.folderId, query.folderId));
    }
    if (query.resourceType && ALLOWED_RESOURCE_TYPES.includes(query.resourceType as any)) {
      conditions.push(eq(mediaAssets.resourceType, query.resourceType));
    }
    if (query.search) {
      const term = `%${query.search}%`;
      conditions.push(
        or(
          ilike(mediaAssets.displayName, term),
          ilike(mediaAssets.originalFilename, term),
          ilike(mediaAssets.altText, term)
        )
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult, items] = await Promise.all([
      db.select({ count: count() }).from(mediaAssets).where(where),
      db.select().from(mediaAssets).where(where).orderBy(desc(mediaAssets.createdAt)).limit(perPage).offset(offset),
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

  // ─── Single asset ─────────────────────────────────────────────────────────
  server.get('/assets/:id', { preHandler: [server.requireAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const [asset] = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id)).limit(1);
    if (!asset) return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Asset not found' } });
    return reply.send({ success: true, data: asset });
  });

  // ─── Update asset metadata ────────────────────────────────────────────────
  server.put('/assets/:id', { preHandler: [server.requireAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = UpdateMediaAssetSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: parsed.error.flatten() } });
    }

    const [existing] = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id)).limit(1);
    if (!existing) return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Asset not found' } });

    const [updated] = await db.update(mediaAssets).set({
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    }).where(eq(mediaAssets.id, id)).returning();

    return reply.send({ success: true, data: updated });
  });

  // ─── Delete asset ─────────────────────────────────────────────────────────
  server.delete('/assets/:id', { preHandler: [server.requireAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const [existing] = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id)).limit(1);
    if (!existing) return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Asset not found' } });

    // Delete from Cloudinary first
    try {
      await cloudinary.uploader.destroy(existing.cloudinaryPublicId, {
        resource_type: existing.resourceType as any,
      });
    } catch (err) {
      server.log.warn({ err }, 'Cloudinary delete failed — continuing DB delete');
    }

    await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
    return reply.send({ success: true, data: { id } });
  });

  // ─── List folders ─────────────────────────────────────────────────────────
  server.get('/folders', { preHandler: [server.requireAuth] }, async (_request, reply) => {
    const folders = await db.select().from(mediaFolders).orderBy(mediaFolders.name);
    return reply.send({ success: true, data: folders });
  });

  // ─── Create folder ────────────────────────────────────────────────────────
  server.post('/folders', { preHandler: [server.requireAuth] }, async (request, reply) => {
    const parsed = CreateFolderSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: parsed.error.flatten() } });
    }

    const { name, parentId } = parsed.data;
    const baseSlug = slugify(name);
    let slug = baseSlug;

    // Ensure unique slug
    const [existing] = await db.select().from(mediaFolders).where(eq(mediaFolders.slug, slug)).limit(1);
    if (existing) {
      slug = `${baseSlug}-${randomUUID().split('-')[0]}`;
    }

    const now = new Date().toISOString();
    const [folder] = await db.insert(mediaFolders).values({
      id: randomUUID(),
      name,
      slug,
      parentId: parentId ?? null,
      createdAt: now,
      updatedAt: now,
    }).returning();

    return reply.code(201).send({ success: true, data: folder });
  });

  // ─── Delete folder ────────────────────────────────────────────────────────
  server.delete('/folders/:id', { preHandler: [server.requireAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const [folder] = await db.select().from(mediaFolders).where(eq(mediaFolders.id, id)).limit(1);
    if (!folder) return reply.code(404).send({ success: false, error: { code: 'NOT_FOUND', message: 'Folder not found' } });

    // Block delete if folder has assets
    const [assetCount] = await db.select({ count: count() }).from(mediaAssets).where(eq(mediaAssets.folderId, id));
    if (Number(assetCount?.count ?? 0) > 0) {
      return reply.code(409).send({ success: false, error: { code: 'FOLDER_NOT_EMPTY', message: 'Cannot delete a folder that contains assets. Move or delete them first.' } });
    }

    await db.delete(mediaFolders).where(eq(mediaFolders.id, id));
    return reply.send({ success: true, data: { id } });
  });
}

