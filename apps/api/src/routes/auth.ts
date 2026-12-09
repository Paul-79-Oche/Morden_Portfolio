import { FastifyPluginAsync } from 'fastify';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { AuthService } from '../services/auth.service.js';
import { LoginRequestSchema } from '@portfolio/validation';
import type { AuthSession } from '@portfolio/types';
import { config } from '../config.js';

export const authRoutes: FastifyPluginAsync = async (fastify) => {
  // Login
  fastify.post('/login', async (request, reply) => {
    const parseResult = LoginRequestSchema.safeParse(request.body);
    
    if (!parseResult.success) {
      return reply.code(400).send({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Invalid credentials' },
      });
    }

    const { email, password } = parseResult.data;

    const userRecord = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!userRecord || !(await AuthService.verifyPassword(password, userRecord.passwordHash))) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Invalid email or password' },
      });
    }

    const { sessionId, expiresAt } = await AuthService.createSession(userRecord.id);

    reply.setCookie('sessionId', sessionId, {
      path: '/',
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax',
      expires: expiresAt,
    });

    return {
      success: true,
      data: {
        user: {
          id: userRecord.id,
          email: userRecord.email,
          name: userRecord.name,
          role: userRecord.role,
          createdAt: userRecord.createdAt,
          updatedAt: userRecord.updatedAt,
        },
      },
    };
  });

  // Logout
  fastify.post('/logout', async (request, reply) => {
    const sessionId = request.cookies.sessionId;
    if (sessionId) {
      await AuthService.invalidateSession(sessionId);
      reply.clearCookie('sessionId', { path: '/' });
    }
    return { success: true, data: null };
  });

  // Get Current User (Me)
  fastify.get<{ Reply: { success: boolean; data?: AuthSession; error?: any } }>(
    '/me',
    { preHandler: [fastify.requireAuth] },
    async (request) => {
      // request.user is guaranteed to be set by requireAuth guard
      return {
        success: true,
        data: {
          user: request.user!,
        },
      };
    }
  );
};
