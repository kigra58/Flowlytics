import { eventRepository } from '../repositories/event.repository';
import { PaginatedResponse, SessionSummary } from '../types';
import { IEventDocument } from '../models/Event';

export class SessionService {
  async getSessions(params: {
    page: number;
    limit: number;
    search?: string;
  }): Promise<PaginatedResponse<SessionSummary>> {
    return eventRepository.getSessions(params);
  }

  async getSessionDetail(
    sessionId: string
  ): Promise<{ session: SessionSummary; events: IEventDocument[] } | null> {
    const [session, events] = await Promise.all([
      eventRepository.getSessionById(sessionId),
      eventRepository.findBySessionId(sessionId),
    ]);

    if (!session) return null;
    return { session, events };
  }
}

export const sessionService = new SessionService();
