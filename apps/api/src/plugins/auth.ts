import fp from 'fastify-plugin';
import { AuthService } from '../services/auth.service.js';

export default fp(async (fastify) => {
  fastify.decorateRequest('user', null);

  fastify.decorate('requireAuth', async (request, reply) => {
    const sessionId = request.cookies.sessionId;
    
    if (!sessionId) {
      return reply.code(401).send({ success: false, error: { code: 'UNAUTHORIZED', message: 'No session provided' } });
    }

    const user = await AuthService.getUserFromSession(sessionId);
    
    if (!user) {
      // Clear invalid cookie
      reply.clearCookie('sessionId');
      return reply.code(401).send({ success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid or expired session' } });
    }

    request.user = user;
  });
});

declare module 'fastify' {
  interface FastifyRequest {
    user: import('@portfolio/types').User | null;
  }
  interface FastifyInstance {
    requireAuth: (request: import('fastify').FastifyRequest, reply: import('fastify').FastifyReply) => Promise<void>;
  }
}
