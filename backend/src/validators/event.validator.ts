import { z } from 'zod';

const coordinatesSchema = z.object({
  x: z.number().min(0),
  y: z.number().min(0),
});

const viewportSchema = z.object({
  width: z.number().min(1),
  height: z.number().min(1),
});

const metadataSchema = z.object({
  viewport: viewportSchema,
  browser: z.string().min(1),
  device_type: z.string().min(1),
  user_agent: z.string().min(1),
  referrer: z.string().optional(),
});

export const createEventSchema = z.object({
  session_id: z.string().min(1, 'session_id is required'),
  event_type: z.enum(['page_view', 'click', 'scroll', 'custom']),
  page_url: z.string().url('page_url must be a valid URL'),
  timestamp: z.string().datetime().or(z.date()),
  coordinates: coordinatesSchema.optional(),
  metadata: metadataSchema,
});

export const batchEventsSchema = z.object({
  events: z.array(createEventSchema).min(1).max(100),
});

export const heatmapQuerySchema = z.object({
  page_url: z.string().min(1, 'page_url is required'),
});

export const paginationSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  search: z.string().optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type BatchEventsInput = z.infer<typeof batchEventsSchema>;
export type PaginationParams = z.infer<typeof paginationSchema>;
