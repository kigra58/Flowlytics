import { eventRepository } from '../repositories/event.repository';
import { CreateEventInput, BatchEventsInput } from '../validators/event.validator';
import { IEventDocument } from '../models/Event';
import { logger } from '../utils/logger';

export class EventService {
  async trackEvent(data: CreateEventInput): Promise<IEventDocument> {
    const event = await eventRepository.create(data);
    logger.debug(`Event tracked: ${event.event_type} for session ${event.session_id}`);
    return event;
  }

  async trackBatch(data: BatchEventsInput): Promise<number> {
    const count = await eventRepository.createMany(data.events);
    logger.debug(`Batch tracked: ${count} events`);
    return count;
  }
}

export const eventService = new EventService();
