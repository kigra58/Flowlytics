import { Request, Response } from 'express';
import { analyticsService } from '../services/analytics.service';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const getSummary = asyncHandler(async (_req: Request, res: Response) => {
  const data = await analyticsService.getSummary();
  sendSuccess(res, data);
});

export const getTopPages = asyncHandler(async (req: Request, res: Response) => {
  const limit = req.query.limit ? Number(req.query.limit) : 10;
  const data = await analyticsService.getTopPages(limit);
  sendSuccess(res, { pages: data });
});

export const getEventBreakdown = asyncHandler(async (_req: Request, res: Response) => {
  const data = await analyticsService.getEventBreakdown();
  sendSuccess(res, { breakdown: data });
});
