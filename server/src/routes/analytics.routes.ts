import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AnalyticsService } from '../services/analytics.service';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const analytics = await AnalyticsService.getAnalytics(req.user!.id);
    res.json({ success: true, ...analytics });
  } catch (error) {
    next(error);
  }
});

export default router;