import { Request, Response } from 'express';
import { eventService } from '../services/event.service';
import { sendCreated } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { CreateEventInput, BatchEventsInput } from '../validators/event.validator';

export const createEvent = asyncHandler(async (req: Request, res: Response) => {
  const data = req.body as CreateEventInput;
  const event = await eventService.trackEvent(data);
  sendCreated(res, event, 'Event tracked');
});

export const createBatchEvents = asyncHandler(async (req: Request, res: Response) => {
  const data = req.body as BatchEventsInput;
  const count = await eventService.trackBatch(data);
  sendCreated(res, { count }, `${count} events tracked`);
});
