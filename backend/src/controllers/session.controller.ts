import { Request, Response } from 'express';
import { sessionService } from '../services/session.service';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { PaginationParams } from '../validators/event.validator';

export const getSessions = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, search } = req.query as unknown as PaginationParams;
  const result = await sessionService.getSessions({ page: page ?? 1, limit: limit ?? 20, search });
  sendSuccess(res, result);
});

export const getSessionById = asyncHandler(async (req: Request, res: Response) => {
  const { sessionId } = req.params;
  const result = await sessionService.getSessionDetail(sessionId);
  if (!result) {
    sendError(res, 'Session not found', 404);
    return;
  }
  sendSuccess(res, result);
});
