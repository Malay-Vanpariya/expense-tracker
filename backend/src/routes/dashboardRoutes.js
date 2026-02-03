import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { summary, monthly, yearly, recent } from '../controllers/dashboardController.js';

const router = Router();

router.use(authMiddleware);

router.get('/summary', summary);
router.get('/monthly', monthly);
router.get('/yearly', yearly);
router.get('/recent', recent);

export default router;