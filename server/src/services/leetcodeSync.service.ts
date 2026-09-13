import { prisma } from '../prisma';
import { LeetCodeDifficulty } from '@prisma/client';

export interface LeetCodeProfileData {
  username: string;
  realName: string;
  avatar: string;
  ranking: number;
  reputation: number;
  streak: number;
  totalActiveDays: number;
  stats: {
    total: number;
    easy: number;
    medium: number;
    hard: number;
    acceptanceRate?: number;
  };
  recentSubmissions: Array<{
    title: string;
    titleSlug: string;
    timestamp: string;
    statusDisplay: string;
    lang: string;
  }>;
  syncedAt: string;
  isLive: boolean;
}

export class LeetCodeSyncService {
  /**
   * Fetches real-time profile data directly from LeetCode public GraphQL API
   */
  static async fetchLeetCodeLive(username: string): Promise<LeetCodeProfileData | null> {
    const cleanUsername = username.trim().replace(/^@/, '');
    const query = `
      query getUserProfile(\$username: String!) {
        matchedUser(username: \$username) {
          username
          githubUrl
          profile {
            ranking
            userAvatar
            realName
            aboutMe
            reputation
          }
          submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
              submissions
            }
          }
          userCalendar {
            streak
            totalActiveDays
            submissionCalendar
          }
        }
        recentSubmissionList(username: \$username, limit: 25) {
          title
          titleSlug
          timestamp
          statusDisplay
          lang
        }
      }
    `;

    try {
      const response = await fetch('https://leetcode.com/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': 'https://leetcode.com/'
        },
        body: JSON.stringify({ query, variables: { username: cleanUsername } })
      });

      if (!response.ok) {
        console.warn(`LeetCode GraphQL HTTP status: ${response.status}`);
        return null;
      }

      const data = await response.json();
      if (!data?.data?.matchedUser) {
        console.warn(`User ${cleanUsername} not found on LeetCode: ${JSON.stringify(data?.errors || [])}`);
        return null;
      }

      const user = data.data.matchedUser;
      const submissions = user.submitStatsGlobal?.acSubmissionNum || [];

      const totalSolved = submissions.find((s: any) => s.difficulty === 'All')?.count || 0;
      const easySolved = submissions.find((s: any) => s.difficulty === 'Easy')?.count || 0;
      const mediumSolved = submissions.find((s: any) => s.difficulty === 'Medium')?.count || 0;
      const hardSolved = submissions.find((s: any) => s.difficulty === 'Hard')?.count || 0;

      const recentSubs = (data.data.recentSubmissionList || []).map((sub: any) => ({
        title: sub.title,
        titleSlug: sub.titleSlug,
        timestamp: sub.timestamp,
        statusDisplay: sub.statusDisplay,
        lang: sub.lang
      }));

      return {
        username: user.username,
        realName: user.profile?.realName || user.username,
        avatar: user.profile?.userAvatar || 'https://assets.leetcode.com/users/default_avatar.png',
        ranking: user.profile?.ranking || 0,
        reputation: user.profile?.reputation || 0,
        streak: user.userCalendar?.streak || 0,
        totalActiveDays: user.userCalendar?.totalActiveDays || 0,
        stats: {
          total: totalSolved,
          easy: easySolved,
          medium: mediumSolved,
          hard: hardSolved
        },
        recentSubmissions: recentSubs,
        syncedAt: new Date().toISOString(),
        isLive: true
      };
    } catch (err: any) {
      console.error('Error in LeetCode GraphQL fetch:', err.message);
      return null;
    }
  }

  /**
   * Syncs real LeetCode profile directly into MySQL for a given user
   */
  static async syncForUser(userId: string, targetUsername?: string): Promise<LeetCodeProfileData | null> {
    const userSetting = await prisma.userSetting.findUnique({ where: { userId } });
    
    // Determine target username (default to Anshu2505 if not set)
    let username = targetUsername;
    if (!username && userSetting?.leetcodeUrl) {
      if (userSetting.leetcodeUrl.includes('/u/')) {
        username = userSetting.leetcodeUrl.split('/u/')[1].replace('/', '');
      } else if (userSetting.leetcodeUrl.includes('leetcode.com/')) {
        username = userSetting.leetcodeUrl.split('leetcode.com/')[1].replace('/', '');
      }
    }
    if (!username) {
      username = 'Anshu2505';
    }

    username = username.trim();
    const liveData = await this.fetchLeetCodeLive(username);

    if (liveData) {
      // 1. Update user settings with verified URL
      await prisma.userSetting.updateMany({
        where: { userId },
        data: {
          leetcodeUrl: `https://leetcode.com/u/${liveData.username}`
        }
      });

      // 2. Sync recent accepted problems into MySQL
      const acceptedSubs = liveData.recentSubmissions.filter(s => s.statusDisplay === 'Accepted');
      for (const sub of acceptedSubs) {
        const existing = await prisma.leetCodeProblem.findFirst({
          where: { userId, title: sub.title }
        });

        if (!existing) {
          // Infer date from timestamp
          const dateStr = sub.timestamp 
            ? new Date(parseInt(sub.timestamp) * 1000).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0];

          // Infer topic and difficulty heuristic
          let topic = 'Algorithms';
          const lower = sub.title.toLowerCase();
          if (lower.includes('tree') || lower.includes('binary search tree')) topic = 'Trees';
          else if (lower.includes('graph') || lower.includes('path') || lower.includes('component')) topic = 'Graph';
          else if (lower.includes('gcd') || lower.includes('digit') || lower.includes('sum') || lower.includes('xor')) topic = 'Math & Bit Manipulation';
          else if (lower.includes('grid') || lower.includes('matrix')) topic = 'Matrix & 2D Arrays';
          else if (lower.includes('subsequence') || lower.includes('string')) topic = 'Strings & Two Pointers';
          else if (lower.includes('trade') || lower.includes('max') || lower.includes('score')) topic = 'Dynamic Programming';
          else topic = 'Arrays & Hashing';

          await prisma.leetCodeProblem.create({
            data: {
              userId,
              title: sub.title,
              difficulty: LeetCodeDifficulty.MEDIUM,
              topic,
              solvedDate: dateStr,
              timeSpentMinutes: 25,
              notes: `Accepted in ${sub.lang} on original LeetCode platform (@${liveData.username}).`,
              codeSnippet: `// Solved on LeetCode: https://leetcode.com/problems/${sub.titleSlug}/`
            }
          });
        }
      }

      // 3. Ensure a LeetCodeSession exists for today with real problems
      const todayStr = new Date().toISOString().split('T')[0];
      const todayProblemsCount = acceptedSubs.filter(s => {
        const d = new Date(parseInt(s.timestamp) * 1000).toISOString().split('T')[0];
        return d === todayStr;
      }).length;

      await prisma.leetCodeSession.upsert({
        where: {
          userId_date: { userId, date: todayStr }
        },
        create: {
          userId,
          date: todayStr,
          problemsSolved: Math.max(todayProblemsCount, 1),
          timeSpentMinutes: 45,
          topics: 'Arrays, Strings, Graph, Math',
          notes: `Synced from LeetCode Profile (@${liveData.username}) • Streak: ${liveData.streak} days`
        },
        update: {
          problemsSolved: Math.max(todayProblemsCount, 1),
          notes: `Synced from LeetCode Profile (@${liveData.username}) • Streak: ${liveData.streak} days`
        }
      });
    }

    return liveData;
  }
}
