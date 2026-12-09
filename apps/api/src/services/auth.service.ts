import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users, sessions } from '../db/schema.js';
import type { User } from '@portfolio/types';

export class AuthService {
  static async verifyPassword(plain: string, hash: string) {
    return bcrypt.compare(plain, hash);
  }

  static async hashPassword(plain: string) {
    return bcrypt.hash(plain, 10);
  }

  static generateSessionId() {
    return crypto.randomBytes(32).toString('hex');
  }

  static async createSession(userId: string) {
    const sessionId = this.generateSessionId();
    // 30 days expiry
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await db.insert(sessions).values({
      id: sessionId,
      userId,
      expiresAt,
    });

    return { sessionId, expiresAt };
  }

  static async invalidateSession(sessionId: string) {
    await db.delete(sessions).where(eq(sessions.id, sessionId));
  }

  static async getUserFromSession(sessionId: string): Promise<User | null> {
    const sessionRecord = await db.query.sessions.findFirst({
      where: eq(sessions.id, sessionId),
    });

    if (!sessionRecord) return null;

    if (sessionRecord.expiresAt < new Date()) {
      await this.invalidateSession(sessionId);
      return null;
    }

    const userRecord = await db.query.users.findFirst({
      where: eq(users.id, sessionRecord.userId),
    });

    if (!userRecord) return null;

    return {
      id: userRecord.id,
      email: userRecord.email,
      name: userRecord.name,
      role: userRecord.role,
      createdAt: userRecord.createdAt,
      updatedAt: userRecord.updatedAt,
    };
  }
}
