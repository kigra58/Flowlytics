import { Router } from 'express';
import { getSessions, getSessionById } from '../controllers/session.controller';
import { validate } from '../middleware/validate';
import { paginationSchema } from '../validators/event.validator';

const router = Router();

router.get('/', validate(paginationSchema, 'query'), getSessions);
router.get('/:sessionId', getSessionById);

export default router;
