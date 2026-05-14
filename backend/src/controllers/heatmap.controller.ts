import { Request, Response } from 'express';
import { heatmapService } from '../services/heatmap.service';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getHeatmap = asyncHandler(async (req: Request, res: Response) => {
  const { page_url } = req.query as { page_url: string };
  const result = await heatmapService.getHeatmapData(page_url);
  sendSuccess(res, result);
});
