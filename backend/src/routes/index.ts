import { Router } from 'express';
import eventRoutes from './event.routes';
import sessionRoutes from './session.routes';
import heatmapRoutes from './heatmap.routes';
import analyticsRoutes from './analytics.routes';

const router = Router();

router.use('/events', eventRoutes);
router.use('/sessions', sessionRoutes);
router.use('/heatmap', heatmapRoutes);
router.use('/analytics', analyticsRoutes);

export default router;
