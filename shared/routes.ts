
import { z } from 'zod';
import { insertUserSchema, insertLockedAppSchema, insertAccessLogSchema, users, lockedApps, accessLogs } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    // We will assume a simple user simulation or single user for now if Replit auth isn't used, 
    // but better to prepare for "current user"
    me: {
      method: 'GET' as const,
      path: '/api/me',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    setupPin: {
      method: 'POST' as const,
      path: '/api/auth/setup-pin',
      input: z.object({ pin: z.string().min(4).max(6) }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    verifyPin: {
      method: 'POST' as const,
      path: '/api/auth/verify-pin',
      input: z.object({ pin: z.string() }),
      responses: {
        200: z.object({ success: z.boolean() }),
        400: errorSchemas.validation,
      },
    }
  },
  apps: {
    list: {
      method: 'GET' as const,
      path: '/api/apps',
      responses: {
        200: z.array(z.custom<typeof lockedApps.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/apps',
      input: insertLockedAppSchema.omit({ userId: true }), // userId injected by backend
      responses: {
        201: z.custom<typeof lockedApps.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    toggleLock: {
      method: 'PATCH' as const,
      path: '/api/apps/:id/toggle',
      responses: {
        200: z.custom<typeof lockedApps.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/apps/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
  logs: {
    list: {
      method: 'GET' as const,
      path: '/api/logs',
      responses: {
        200: z.array(z.custom<typeof accessLogs.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/logs',
      input: z.object({ attemptType: z.enum(['success', 'failed']) }),
      responses: {
        201: z.custom<typeof accessLogs.$inferSelect>(),
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
