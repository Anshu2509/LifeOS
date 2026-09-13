import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { DashboardService } from '../services/dashboard.service';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'lifeos_super_secret_jwt_key_2026_dev_prod';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(400).json({ success: false, message: 'Email already registered' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        settings: {
          create: {
            theme: 'dark',
            dailyFocusTargetMinutes: 300,
            dailyLeetCodeTarget: 3,
            githubUrl: 'https://github.com/Anshu2509',
            leetcodeUrl: 'https://leetcode.com/u/Anshu2509',
            linkedinUrl: 'https://www.linkedin.com/in/anshu-raj-687a46277/',
            codeforcesUrl: 'https://codeforces.com/profile/Anshu2509',
            gfgUrl: 'https://www.geeksforgeeks.org/user/anshuraj/',
            portfolioUrl: 'https://github.com/Anshu2509'
          }
        }
      },
      select: { id: true, name: true, email: true, createdAt: true }
    });

    // Auto-initialize categories, routine, habits, and subjects for the new user
    await DashboardService.ensureUserInitialized(user.id);

    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ success: true, token, user });
  } catch (error) {
    next(error);
  }
});

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: { settings: true }
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }

    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        settings: user.settings
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/me', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { settings: true }
    });
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

router.put('/settings', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { theme, dailyFocusTargetMinutes, dailyLeetCodeTarget, soundEnabled, notificationsEnabled, githubUrl, leetcodeUrl, linkedinUrl, codeforcesUrl, gfgUrl, portfolioUrl } = req.body;
    const settings = await prisma.userSetting.upsert({
      where: { userId: req.user!.id },
      create: {
        userId: req.user!.id,
        theme: theme || 'dark',
        dailyFocusTargetMinutes: dailyFocusTargetMinutes || 300,
        dailyLeetCodeTarget: dailyLeetCodeTarget || 3,
        soundEnabled: soundEnabled !== undefined ? soundEnabled : true,
        notificationsEnabled: notificationsEnabled !== undefined ? notificationsEnabled : true,
        githubUrl,
        leetcodeUrl,
        linkedinUrl,
        codeforcesUrl,
        gfgUrl,
        portfolioUrl
      },
      update: {
        theme,
        dailyFocusTargetMinutes,
        dailyLeetCodeTarget,
        soundEnabled,
        notificationsEnabled,
        githubUrl,
        leetcodeUrl,
        linkedinUrl,
        codeforcesUrl,
        gfgUrl,
        portfolioUrl
      }
    });
    res.json({ success: true, settings });
  } catch (error) {
    next(error);
  }
});

// Reset Password (Self-serve for personal LifeOS)
const resetPasswordSchema = z.object({
  email: z.string().email(),
  newPassword: z.string().min(6, 'Password must be at least 6 characters')
});

router.post('/reset-password', validate(resetPasswordSchema), async (req, res, next) => {
  try {
    const { email, newPassword } = req.body;

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'No account found with this email address' });
      return;
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash }
    });

    res.json({
      success: true,
      message: `Password successfully updated for ${email}. You can now sign in with your new password.`
    });
  } catch (error) {
    next(error);
  }
});

// Change Password (Authenticated inside app)
const changePasswordSchema = z.object({
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6, 'Password must be at least 6 characters')
});

router.post('/change-password', authenticate, validate(changePasswordSchema), async (req: AuthRequest, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id }
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    if (currentPassword) {
      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) {
        res.status(400).json({ success: false, message: 'Current password is incorrect' });
        return;
      }
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash }
    });

    res.json({
      success: true,
      message: 'Password successfully updated in MySQL database!'
    });
  } catch (error) {
    next(error);
  }
});

export default router;