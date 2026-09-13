import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { ReportService } from '../services/report.service';

const router = Router();

router.get('/daily/:date', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const dateStr = (req.params.date as string);
    const data = await ReportService.getDailyReport(req.user!.id, dateStr);
    res.json({ success: true, ...data });
  } catch (error) {
    next(error);
  }
});

router.post('/daily/:date/reflection', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const dateStr = (req.params.date as string);
    const reflection = await ReportService.saveDailyReflection(req.user!.id, dateStr, req.body);
    res.json({ success: true, message: 'Reflection saved', reflection });
  } catch (error) {
    next(error);
  }
});

router.get('/weekly', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const report = await ReportService.getWeeklyReport(req.user!.id);
    res.json({ success: true, report });
  } catch (error) {
    next(error);
  }
});

router.get('/monthly', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const report = await ReportService.getMonthlyReport(req.user!.id);
    res.json({ success: true, report });
  } catch (error) {
    next(error);
  }
});

router.get('/history', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const history = await ReportService.getHistory(req.user!.id);
    res.json({ success: true, history });
  } catch (error) {
    next(error);
  }
});

export default router;