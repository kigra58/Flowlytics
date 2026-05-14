import { Router } from 'express';
import { createEvent, createBatchEvents } from '../controllers/event.controller';
import { validate } from '../middleware/validate';
import { createEventSchema, batchEventsSchema } from '../validators/event.validator';
import { trackingLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/', trackingLimiter, validate(createEventSchema), createEvent);
router.post('/batch', trackingLimiter, validate(batchEventsSchema), createBatchEvents);

export default router;
