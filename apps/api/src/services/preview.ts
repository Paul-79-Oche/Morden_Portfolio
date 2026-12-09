import crypto from 'node:crypto';
import { config } from '../config.js';

const PREVIEW_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes

export function generatePreviewToken(pageId: string): { token: string; expiresAt: string } {
  const expiresAtMs = Date.now() + PREVIEW_EXPIRY_MS;
  const payload = `${pageId}:${expiresAtMs}`;
  const signature = crypto
    .createHmac('sha256', config.sessionSecret)
    .update(payload)
    .digest('hex');

  const token = Buffer.from(`${payload}:${signature}`).toString('base64url');
  return {
    token,
    expiresAt: new Date(expiresAtMs).toISOString(),
  };
}

export function verifyPreviewToken(token: string, expectedPageId: string): boolean {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const [pageId, expStr, signature] = decoded.split(':');
    if (!pageId || !expStr || !signature) return false;

    // Check page match
    if (pageId !== expectedPageId) return false;

    // Check expiry
    const exp = Number(expStr);
    if (isNaN(exp) || Date.now() > exp) return false;

    // Verify signature
    const expectedSignature = crypto
      .createHmac('sha256', config.sessionSecret)
      .update(`${pageId}:${expStr}`)
      .digest('hex');

    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
  } catch {
    return false;
  }
}

