import { Router } from 'express';
import { getSummary, getTopPages, getEventBreakdown } from '../controllers/analytics.controller';

const router = Router();

router.get('/summary', getSummary);
router.get('/top-pages', getTopPages);
router.get('/event-breakdown', getEventBreakdown);

export default router;
