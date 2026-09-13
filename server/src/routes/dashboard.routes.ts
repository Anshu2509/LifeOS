import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { DashboardService } from '../services/dashboard.service';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const todayStr = (req.query.date as string) || new Date().toISOString().split('T')[0];
    const data = await DashboardService.getDashboardData(req.user!.id, todayStr);
    res.json({ success: true, ...data });
  } catch (error) {
    next(error);
  }
});

export default router;