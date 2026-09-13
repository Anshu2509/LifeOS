import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { SearchService } from '../services/search.service';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const query = (req.query.q as string) || '';
    const results = await SearchService.searchAll(req.user!.id, query);
    res.json({ success: true, query, results });
  } catch (error) {
    next(error);
  }
});

export default router;