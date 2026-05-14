import { Router } from 'express';
import { getHeatmap } from '../controllers/heatmap.controller';
import { validate } from '../middleware/validate';
import { heatmapQuerySchema } from '../validators/event.validator';

const router = Router();

router.get('/', validate(heatmapQuerySchema, 'query'), getHeatmap);

export default router;
