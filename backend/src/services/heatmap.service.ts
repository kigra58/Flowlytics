import { eventRepository } from '../repositories/event.repository';
import { HeatmapPoint } from '../types';

export class HeatmapService {
  async getHeatmapData(pageUrl: string): Promise<{ url: string; clicks: HeatmapPoint[] }> {
    const clicks = await eventRepository.getHeatmapData(pageUrl);
    return { url: pageUrl, clicks };
  }
}

export const heatmapService = new HeatmapService();
