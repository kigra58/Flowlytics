import { FilterQuery } from 'mongoose';
import { Event, IEventDocument } from '../models/Event';
import { CreateEventInput } from '../validators/event.validator';
import {
  PaginatedResponse,
  SessionSummary,
  HeatmapPoint,
  EventBreakdown,
  TopPage,
} from '../types';

export class EventRepository {
  async create(data: CreateEventInput): Promise<IEventDocument> {
    const event = new Event({ ...data, timestamp: new Date(data.timestamp as string) });
    return event.save();
  }

  async createMany(events: CreateEventInput[]): Promise<number> {
    const docs = events.map((e) => ({ ...e, timestamp: new Date(e.timestamp as string) }));
    const result = await Event.insertMany(docs);
    return result.length;
  }

  async findBySessionId(sessionId: string): Promise<IEventDocument[]> {
    return Event.find({ session_id: sessionId })
      .sort({ timestamp: 1 })
      .lean()
      .exec() as Promise<IEventDocument[]>;
  }

  async getSessions(params: {
    page: number;
    limit: number;
    search?: string;
  }): Promise<PaginatedResponse<SessionSummary>> {
    const { page, limit, search } = params;
    const skip = (page - 1) * limit;

    const matchStage: FilterQuery<IEventDocument> = search
      ? { session_id: { $regex: search, $options: 'i' } }
      : {};

    const [result] = await Event.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$session_id',
          total_events: { $sum: 1 },
          first_seen: { $min: '$timestamp' },
          last_seen: { $max: '$timestamp' },
          pages: { $addToSet: '$page_url' },
          device_type: { $first: '$metadata.device_type' },
        },
      },
      {
        $project: {
          session_id: '$_id',
          _id: 0,
          total_events: 1,
          first_seen: 1,
          last_seen: 1,
          pages_visited: { $size: '$pages' },
          device_type: 1,
        },
      },
      { $sort: { last_seen: -1 } },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limit }],
          total: [{ $count: 'count' }],
        },
      },
    ]);

    const total = result?.total?.[0]?.count ?? 0;
    return {
      data: result?.data ?? [],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getSessionById(sessionId: string): Promise<SessionSummary | null> {
    const [result] = await Event.aggregate([
      { $match: { session_id: sessionId } },
      {
        $group: {
          _id: '$session_id',
          total_events: { $sum: 1 },
          first_seen: { $min: '$timestamp' },
          last_seen: { $max: '$timestamp' },
          pages: { $addToSet: '$page_url' },
          device_type: { $first: '$metadata.device_type' },
        },
      },
      {
        $project: {
          session_id: '$_id',
          _id: 0,
          total_events: 1,
          first_seen: 1,
          last_seen: 1,
          pages_visited: { $size: '$pages' },
          device_type: 1,
        },
      },
    ]);
    return result ?? null;
  }

  async getHeatmapData(pageUrl: string): Promise<HeatmapPoint[]> {
    return Event.aggregate([
      {
        $match: {
          page_url: pageUrl,
          event_type: 'click',
          coordinates: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: {
            x: { $round: ['$coordinates.x', -1] },
            y: { $round: ['$coordinates.y', -1] },
          },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          x: '$_id.x',
          y: '$_id.y',
          count: 1,
        },
      },
      { $sort: { count: -1 } },
      { $limit: 1000 },
    ]);
  }

  async getAnalyticsSummary() {
    const [result] = await Event.aggregate([
      {
        $facet: {
          totalEvents: [{ $count: 'count' }],
          totalSessions: [{ $group: { _id: '$session_id' } }, { $count: 'count' }],
          uniquePages: [{ $group: { _id: '$page_url' } }, { $count: 'count' }],
          topEventType: [
            { $group: { _id: '$event_type', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 1 },
          ],
        },
      },
    ]);
    return result;
  }

  async getTopPages(limit = 10): Promise<TopPage[]> {
    return Event.aggregate([
      {
        $group: {
          _id: '$page_url',
          views: { $sum: { $cond: [{ $eq: ['$event_type', 'page_view'] }, 1, 0] } },
          clicks: { $sum: { $cond: [{ $eq: ['$event_type', 'click'] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
      {
        $project: { _id: 0, url: '$_id', views: 1, clicks: 1, total: 1 },
      },
      { $sort: { total: -1 } },
      { $limit: limit },
    ]);
  }

  async getEventBreakdown(): Promise<EventBreakdown[]> {
    const [totalResult] = await Event.aggregate([{ $count: 'total' }]);
    const total = totalResult?.total ?? 0;
    if (total === 0) return [];

    return Event.aggregate([
      { $group: { _id: '$event_type', count: { $sum: 1 } } },
      {
        $project: {
          _id: 0,
          event_type: '$_id',
          count: 1,
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$count', total] }, 100] }, 2],
          },
        },
      },
      { $sort: { count: -1 } },
    ]);
  }
}

export const eventRepository = new EventRepository();
