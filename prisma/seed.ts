import { PrismaClient, ActivityStatus, Priority, TaskStatus, TopicStatus, GoalType, LeetCodeDifficulty, FocusMode } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

async function main() {
  console.log('🌱 Seeding LifeOS Database with 30+ days of realistic data...');

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.note.deleteMany();
  await prisma.monthlyReport.deleteMany();
  await prisma.weeklyReport.deleteMany();
  await prisma.dailyReflection.deleteMany();
  await prisma.dailyReport.deleteMany();
  await prisma.focusSession.deleteMany();
  await prisma.developmentSession.deleteMany();
  await prisma.developmentTopic.deleteMany();
  await prisma.leetCodeSession.deleteMany();
  await prisma.leetCodeProblem.deleteMany();
  await prisma.goalProgress.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.skillSession.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.studySession.deleteMany();
  await prisma.subjectTopic.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.habitLog.deleteMany();
  await prisma.habit.deleteMany();
  await prisma.subTask.deleteMany();
  await prisma.task.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.routineItem.deleteMany();
  await prisma.routine.deleteMany();
  await prisma.category.deleteMany();
  await prisma.userSetting.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Demo User
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'demo@lifeos.app',
      name: 'Anshu Raj',
      passwordHash,
      timezone: 'Asia/Kolkata',
      settings: {
        create: {
          theme: 'dark',
          dailyFocusTargetMinutes: 300,
          dailyLeetCodeTarget: 3,
          soundEnabled: true,
          notificationsEnabled: true,
          githubUrl: 'https://github.com/Anshu2509',
          leetcodeUrl: 'https://leetcode.com/u/Anshu2509',
          linkedinUrl: 'https://www.linkedin.com/in/anshu-raj-687a46277/',
          codeforcesUrl: 'https://codeforces.com/profile/Anshu2509',
          gfgUrl: 'https://www.geeksforgeeks.org/user/anshuraj/',
          portfolioUrl: 'https://github.com/Anshu2509'
        }
      }
    }
  });

  console.log(`👤 Created user: ${user.name} (${user.email})`);

  // 2. Categories
  const catMorning = await prisma.category.create({
    data: { userId: user.id, name: 'Morning Routine', color: '#10b981', icon: 'Sun', order: 1 }
  });
  const catCollege = await prisma.category.create({
    data: { userId: user.id, name: 'College', color: '#3b82f6', icon: 'GraduationCap', order: 2 }
  });
  const catCoding = await prisma.category.create({
    data: { userId: user.id, name: 'Coding & LeetCode', color: '#f59e0b', icon: 'Code2', order: 3 }
  });
  const catDev = await prisma.category.create({
    data: { userId: user.id, name: 'Development', color: '#8b5cf6', icon: 'Laptop', order: 4 }
  });
  const catSkills = await prisma.category.create({
    data: { userId: user.id, name: 'Skill Development', color: '#ec4899', icon: 'Sparkles', order: 5 }
  });
  const catPersonal = await prisma.category.create({
    data: { userId: user.id, name: 'Personal Development', color: '#06b6d4', icon: 'Heart', order: 6 }
  });
  const catNight = await prisma.category.create({
    data: { userId: user.id, name: 'Night Routine', color: '#6366f1', icon: 'Moon', order: 7 }
  });

  // 3. Routines
  const masterRoutine = await prisma.routine.create({
    data: {
      userId: user.id,
      name: 'Standard Daily Master Routine',
      description: 'Optimized daily schedule covering morning prep, college, coding, dev, skills & night review',
      startTime: '07:00',
      endTime: '23:00',
      isDefault: true,
      isActive: true,
      items: {
        create: [
          { title: 'Wake Up & Make Bed', categoryId: catMorning.id, startTime: '07:00', endTime: '07:30', defaultDuration: 30, priority: Priority.HIGH, order: 1, icon: 'AlarmClock' },
          { title: 'Brush, Bath & Freshen Up', categoryId: catMorning.id, startTime: '07:30', endTime: '08:00', defaultDuration: 30, priority: Priority.MEDIUM, order: 2, icon: 'Droplets' },
          { title: 'Breakfast & Morning Planning', categoryId: catMorning.id, startTime: '08:00', endTime: '08:30', defaultDuration: 30, priority: Priority.HIGH, order: 3, icon: 'Coffee' },
          { title: 'College Classes & Lectures', categoryId: catCollege.id, startTime: '09:00', endTime: '13:00', defaultDuration: 240, priority: Priority.HIGH, order: 4, icon: 'BookOpen' },
          { title: 'Lunch & Relax', categoryId: catPersonal.id, startTime: '13:00', endTime: '14:00', defaultDuration: 60, priority: Priority.LOW, order: 5, icon: 'Utensils' },
          { title: 'College Labs & Computer Fundamentals', categoryId: catCollege.id, startTime: '14:00', endTime: '17:00', defaultDuration: 180, priority: Priority.HIGH, order: 6, icon: 'Monitor' },
          { title: 'LeetCode & DSA Practice', categoryId: catCoding.id, startTime: '17:30', endTime: '18:30', defaultDuration: 60, priority: Priority.URGENT, order: 7, icon: 'Code2' },
          { title: 'Full Stack Development', categoryId: catDev.id, startTime: '18:45', endTime: '20:15', defaultDuration: 90, priority: Priority.URGENT, order: 8, icon: 'Laptop' },
          { title: 'Dinner & 15m Walk', categoryId: catPersonal.id, startTime: '20:30', endTime: '21:00', defaultDuration: 30, priority: Priority.MEDIUM, order: 9, icon: 'Footprints' },
          { title: 'Skill Development & Aptitude', categoryId: catSkills.id, startTime: '21:00', endTime: '22:00', defaultDuration: 60, priority: Priority.HIGH, order: 10, icon: 'Sparkles' },
          { title: 'Revision & Pending College Work', categoryId: catCollege.id, startTime: '22:00', endTime: '22:30', defaultDuration: 30, priority: Priority.MEDIUM, order: 11, icon: 'FileText' },
          { title: 'Daily Review & Plan Tomorrow', categoryId: catNight.id, startTime: '22:30', endTime: '23:00', defaultDuration: 30, priority: Priority.HIGH, order: 12, icon: 'CheckSquare' },
          { title: 'Sleep & Recovery', categoryId: catNight.id, startTime: '23:00', endTime: '07:00', defaultDuration: 480, priority: Priority.URGENT, order: 13, icon: 'Moon' }
        ]
      }
    }
  });

  // 4. Habits
  const habitData = [
    { title: 'Wake Up by 7:00 AM', categoryId: catMorning.id, icon: 'Sunrise', targetDaysPerWeek: 7, currentStreak: 12, longestStreak: 18 },
    { title: 'Daily LeetCode Problem', categoryId: catCoding.id, icon: 'Code', targetDaysPerWeek: 7, currentStreak: 14, longestStreak: 21 },
    { title: 'Full Stack Coding (1h+)', categoryId: catDev.id, icon: 'Terminal', targetDaysPerWeek: 6, currentStreak: 10, longestStreak: 15 },
    { title: 'Exercise or 30m Walk', categoryId: catPersonal.id, icon: 'Activity', targetDaysPerWeek: 5, currentStreak: 6, longestStreak: 12 },
    { title: 'Read 15 Pages', categoryId: catPersonal.id, icon: 'BookOpen', targetDaysPerWeek: 7, currentStreak: 8, longestStreak: 14 },
    { title: 'Evening Revision', categoryId: catCollege.id, icon: 'BookmarkCheck', targetDaysPerWeek: 6, currentStreak: 5, longestStreak: 9 },
    { title: 'Drink 3L Water', categoryId: catPersonal.id, icon: 'Droplets', targetDaysPerWeek: 7, currentStreak: 15, longestStreak: 25 },
    { title: 'Daily Review & Reflection', categoryId: catNight.id, icon: 'PenTool', targetDaysPerWeek: 7, currentStreak: 11, longestStreak: 16 }
  ];

  const habits = [];
  for (const h of habitData) {
    const habit = await prisma.habit.create({
      data: { userId: user.id, ...h }
    });
    habits.push(habit);
  }

  // 5. Subjects & Topics
  const subjectsData = [
    {
      name: 'Computer Fundamentals',
      code: 'CS101',
      icon: 'Cpu',
      progress: 75,
      time: 2400,
      topics: [
        { title: 'Number Systems & Floating Point', status: TopicStatus.COMPLETED, order: 1 },
        { title: 'Hardware Architecture & CPU Registers', status: TopicStatus.COMPLETED, order: 2 },
        { title: 'Memory Hierarchy & Cache', status: TopicStatus.COMPLETED, order: 3 },
        { title: 'Operating System Interfaces', status: TopicStatus.IN_PROGRESS, order: 4 },
        { title: 'Networking Fundamentals & Protocols', status: TopicStatus.IN_PROGRESS, order: 5 },
        { title: 'System Security & Encryption', status: TopicStatus.NOT_STARTED, order: 6 }
      ]
    },
    {
      name: 'Operating Systems',
      code: 'CS201',
      icon: 'Layers',
      progress: 68,
      time: 2100,
      topics: [
        { title: 'Processes, Threads & Concurrency', status: TopicStatus.COMPLETED, order: 1 },
        { title: 'CPU Scheduling Algorithms', status: TopicStatus.COMPLETED, order: 2 },
        { title: 'Deadlocks & Prevention', status: TopicStatus.COMPLETED, order: 3 },
        { title: 'Memory Management & Paging', status: TopicStatus.IN_PROGRESS, order: 4 },
        { title: 'Virtual Memory & Page Replacement', status: TopicStatus.IN_PROGRESS, order: 5 },
        { title: 'File System & Disk Scheduling', status: TopicStatus.NOT_STARTED, order: 6 }
      ]
    },
    {
      name: 'Database Management Systems',
      code: 'CS202',
      icon: 'Database',
      progress: 80,
      time: 2600,
      topics: [
        { title: 'Relational Model & ER Diagrams', status: TopicStatus.COMPLETED, order: 1 },
        { title: 'Advanced SQL & Joins', status: TopicStatus.COMPLETED, order: 2 },
        { title: 'Normalization (1NF to BCNF)', status: TopicStatus.COMPLETED, order: 3 },
        { title: 'Transaction Processing & ACID Properties', status: TopicStatus.IN_PROGRESS, order: 4 },
        { title: 'Indexing, B-Trees & Query Optimization', status: TopicStatus.IN_PROGRESS, order: 5 },
        { title: 'Concurrency Control & Recovery', status: TopicStatus.NOT_STARTED, order: 6 }
      ]
    },
    {
      name: 'Computer Networks',
      code: 'CS203',
      icon: 'Wifi',
      progress: 60,
      time: 1800,
      topics: [
        { title: 'OSI 7-Layer and TCP/IP Architecture', status: TopicStatus.COMPLETED, order: 1 },
        { title: 'Data Link Layer & Error Detection', status: TopicStatus.COMPLETED, order: 2 },
        { title: 'IP Addressing, Subnetting & CIDR', status: TopicStatus.IN_PROGRESS, order: 3 },
        { title: 'Routing Protocols (OSPF, BGP, RIP)', status: TopicStatus.NOT_STARTED, order: 4 },
        { title: 'Transport Layer (TCP Handshake, UDP)', status: TopicStatus.IN_PROGRESS, order: 5 },
        { title: 'Application Layer (DNS, HTTP/2, TLS)', status: TopicStatus.NOT_STARTED, order: 6 }
      ]
    }
  ];

  for (const s of subjectsData) {
    await prisma.subject.create({
      data: {
        userId: user.id,
        name: s.name,
        code: s.code,
        icon: s.icon,
        progressPercentage: s.progress,
        totalTimeMinutes: s.time,
        topics: {
          create: s.topics
        }
      }
    });
  }

  // 6. Development Tracker Topics
  const devTechnologies = [
    { technology: 'React', progress: 85, totalMinutes: 2800, status: 'MASTERED' },
    { technology: 'Node.js & Express', progress: 80, totalMinutes: 2400, status: 'IN_PROGRESS' },
    { technology: 'MySQL & Prisma ORM', progress: 82, totalMinutes: 2100, status: 'IN_PROGRESS' },
    { technology: 'TypeScript', progress: 75, totalMinutes: 1600, status: 'IN_PROGRESS' },
    { technology: 'Git & GitHub Workflows', progress: 92, totalMinutes: 900, status: 'MASTERED' },
    { technology: 'REST APIs & Security', progress: 80, totalMinutes: 1400, status: 'IN_PROGRESS' },
    { technology: 'Tailwind CSS & UI Systems', progress: 88, totalMinutes: 1200, status: 'MASTERED' }
  ];

  for (const d of devTechnologies) {
    await prisma.developmentTopic.create({
      data: { userId: user.id, ...d }
    });
  }

  // 7. Skills Tracker
  const skillsData = [
    { name: 'Communication & English', category: 'Soft Skills', progressPercentage: 74, weeklyGoalMinutes: 120, monthlyGoalMinutes: 500, totalInvestedMinutes: 1450, currentStreak: 6, icon: 'MessageSquare' },
    { name: 'Aptitude & Quantitative', category: 'Aptitude', progressPercentage: 68, weeklyGoalMinutes: 180, monthlyGoalMinutes: 700, totalInvestedMinutes: 1900, currentStreak: 8, icon: 'Calculator' },
    { name: 'Logical Reasoning & Puzzles', category: 'Aptitude', progressPercentage: 72, weeklyGoalMinutes: 120, monthlyGoalMinutes: 500, totalInvestedMinutes: 1350, currentStreak: 5, icon: 'Brain' },
    { name: 'Interview Prep & System Design', category: 'Interview', progressPercentage: 62, weeklyGoalMinutes: 150, monthlyGoalMinutes: 600, totalInvestedMinutes: 1600, currentStreak: 7, icon: 'Users' },
    { name: 'Resume & LinkedIn Branding', category: 'Career', progressPercentage: 85, weeklyGoalMinutes: 60, monthlyGoalMinutes: 240, totalInvestedMinutes: 800, currentStreak: 3, icon: 'Award' }
  ];

  for (const sk of skillsData) {
    await prisma.skill.create({
      data: { userId: user.id, ...sk }
    });
  }

  // 8. Goals
  await prisma.goal.createMany({
    data: [
      { userId: user.id, title: 'Solve 3 LeetCode Problems Daily', type: GoalType.DAILY, targetValue: 3, currentValue: 3, unit: 'problems', isCompleted: true },
      { userId: user.id, title: 'Log 5+ Hours of Focus Time Daily', type: GoalType.DAILY, targetValue: 300, currentValue: 342, unit: 'minutes', isCompleted: true },
      { userId: user.id, title: 'Solve 20 DSA Problems this Week', type: GoalType.WEEKLY, targetValue: 20, currentValue: 18, unit: 'problems', isCompleted: false },
      { userId: user.id, title: 'Build Full-Stack LifeOS Application', type: GoalType.MONTHLY, targetValue: 100, currentValue: 90, unit: '%', isCompleted: false },
      { userId: user.id, title: 'Maintain 80+ Average Productivity Score', type: GoalType.MONTHLY, targetValue: 85, currentValue: 84, unit: 'score', isCompleted: false },
      { userId: user.id, title: 'Crack Top Tier Product Internship', type: GoalType.LONG_TERM, targetValue: 100, currentValue: 70, unit: '%', isCompleted: false }
    ]
  });

  // 9. Tasks
  await prisma.task.create({
    data: {
      userId: user.id,
      title: 'Computer Fundamentals Lab Assignment 3',
      description: 'Complete memory hierarchy analysis and hardware simulator diagrams',
      priority: Priority.HIGH,
      dueDate: formatDate(new Date(Date.now() + 86400000)),
      estimatedDuration: 60,
      actualDuration: 40,
      status: TaskStatus.IN_PROGRESS,
      subtasks: {
        create: [
          { title: 'Draft cache hit/miss formulas', isCompleted: true },
          { title: 'Complete diagram of dual-port RAM', isCompleted: true },
          { title: 'Write summary conclusion', isCompleted: false }
        ]
      }
    }
  });

  await prisma.task.create({
    data: {
      userId: user.id,
      title: 'Solve 3 Tree Traversal Mediums on LeetCode',
      description: 'LCA of Binary Tree, Zigzag Level Order, Diameter of Binary Tree',
      priority: Priority.URGENT,
      dueDate: formatDate(new Date()),
      estimatedDuration: 60,
      actualDuration: 55,
      status: TaskStatus.COMPLETED,
      completedAt: new Date(),
      subtasks: {
        create: [
          { title: 'LeetCode 236: Lowest Common Ancestor', isCompleted: true },
          { title: 'LeetCode 103: Binary Tree Zigzag', isCompleted: true },
          { title: 'LeetCode 543: Diameter of Binary Tree', isCompleted: true }
        ]
      }
    }
  });

  await prisma.task.create({
    data: {
      userId: user.id,
      title: 'Optimize LifeOS MySQL Queries & Indexes',
      description: 'Add composite indexes on userId and dates for fast analytics queries',
      priority: Priority.HIGH,
      dueDate: formatDate(new Date()),
      estimatedDuration: 45,
      actualDuration: 45,
      status: TaskStatus.COMPLETED,
      completedAt: new Date()
    }
  });

  await prisma.task.create({
    data: {
      userId: user.id,
      title: 'Prepare Aptitude Notes for Time & Work',
      description: 'Review efficiency formulas, pipe & cistern variants',
      priority: Priority.MEDIUM,
      dueDate: formatDate(new Date(Date.now() + 172800000)),
      estimatedDuration: 45,
      status: TaskStatus.NOT_STARTED
    }
  });

  // 10. Generate 30 Days of Historical Daily Data
  console.log('⏳ Generating 30 days of historical activity, reports, habits & LeetCode logs...');

  const today = new Date();
  const sampleLeetCodeProblems = [
    { title: 'Two Sum', num: 1, diff: LeetCodeDifficulty.EASY, topic: 'Arrays', time: 15 },
    { title: 'Best Time to Buy and Sell Stock', num: 121, diff: LeetCodeDifficulty.EASY, topic: 'Arrays', time: 20 },
    { title: 'Contains Duplicate', num: 217, diff: LeetCodeDifficulty.EASY, topic: 'Arrays', time: 10 },
    { title: 'Product of Array Except Self', num: 238, diff: LeetCodeDifficulty.MEDIUM, topic: 'Arrays', time: 25 },
    { title: 'Maximum Subarray', num: 53, diff: LeetCodeDifficulty.MEDIUM, topic: 'Dynamic Programming', time: 20 },
    { title: 'Valid Palindrome', num: 125, diff: LeetCodeDifficulty.EASY, topic: 'Two Pointers', time: 12 },
    { title: '3Sum', num: 15, diff: LeetCodeDifficulty.MEDIUM, topic: 'Two Pointers', time: 35 },
    { title: 'Container With Most Water', num: 11, diff: LeetCodeDifficulty.MEDIUM, topic: 'Two Pointers', time: 25 },
    { title: 'Trapping Rain Water', num: 42, diff: LeetCodeDifficulty.HARD, topic: 'Two Pointers', time: 45 },
    { title: 'Longest Substring Without Repeating Characters', num: 3, diff: LeetCodeDifficulty.MEDIUM, topic: 'Sliding Window', time: 30 },
    { title: 'Minimum Window Substring', num: 76, diff: LeetCodeDifficulty.HARD, topic: 'Sliding Window', time: 50 },
    { title: 'Valid Parentheses', num: 20, diff: LeetCodeDifficulty.EASY, topic: 'Stacks', time: 15 },
    { title: 'Min Stack', num: 155, diff: LeetCodeDifficulty.MEDIUM, topic: 'Stacks', time: 20 },
    { title: 'Daily Temperatures', num: 739, diff: LeetCodeDifficulty.MEDIUM, topic: 'Stacks', time: 25 },
    { title: 'Reverse Linked List', num: 206, diff: LeetCodeDifficulty.EASY, topic: 'Linked List', time: 10 },
    { title: 'Merge Two Sorted Lists', num: 21, diff: LeetCodeDifficulty.EASY, topic: 'Linked List', time: 15 },
    { title: 'LRU Cache', num: 146, diff: LeetCodeDifficulty.MEDIUM, topic: 'Design', time: 40 },
    { title: 'Invert Binary Tree', num: 226, diff: LeetCodeDifficulty.EASY, topic: 'Trees', time: 10 },
    { title: 'Maximum Depth of Binary Tree', num: 104, diff: LeetCodeDifficulty.EASY, topic: 'Trees', time: 12 },
    { title: 'Lowest Common Ancestor of a BST', num: 235, diff: LeetCodeDifficulty.MEDIUM, topic: 'Trees', time: 20 },
    { title: 'Binary Tree Level Order Traversal', num: 102, diff: LeetCodeDifficulty.MEDIUM, topic: 'Trees', time: 25 },
    { title: 'Climbing Stairs', num: 70, diff: LeetCodeDifficulty.EASY, topic: 'Dynamic Programming', time: 10 },
    { title: 'House Robber', num: 198, diff: LeetCodeDifficulty.MEDIUM, topic: 'Dynamic Programming', time: 25 },
    { title: 'Coin Change', num: 322, diff: LeetCodeDifficulty.MEDIUM, topic: 'Dynamic Programming', time: 35 },
    { title: 'Longest Increasing Subsequence', num: 300, diff: LeetCodeDifficulty.MEDIUM, topic: 'Dynamic Programming', time: 30 },
    { title: 'Course Schedule', num: 207, diff: LeetCodeDifficulty.MEDIUM, topic: 'Graphs', time: 35 },
    { title: 'Number of Islands', num: 200, diff: LeetCodeDifficulty.MEDIUM, topic: 'Graphs', time: 25 },
    { title: 'Clone Graph', num: 133, diff: LeetCodeDifficulty.MEDIUM, topic: 'Graphs', time: 30 },
    { title: 'Word Break', num: 139, diff: LeetCodeDifficulty.MEDIUM, topic: 'Dynamic Programming', time: 30 },
    { title: 'Median of Two Sorted Arrays', num: 4, diff: LeetCodeDifficulty.HARD, topic: 'Binary Search', time: 55 }
  ];

  let problemIdx = 0;

  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDate(d);
    const isCurrentDay = (i === 0);

    // Productivity parameters
    const score = isCurrentDay ? 84 : Math.floor(74 + Math.random() * 22);
    const focusMinutes = isCurrentDay ? 342 : Math.floor(260 + Math.random() * 120);
    const codingMinutes = isCurrentDay ? 165 : Math.floor(120 + Math.random() * 60);
    const studyMinutes = isCurrentDay ? 130 : Math.floor(90 + Math.random() * 70);
    const skillMinutes = isCurrentDay ? 47 : Math.floor(40 + Math.random() * 40);
    const collegeMinutes = isCurrentDay ? 300 : 360;

    // Daily Report
    const dailyReport = await prisma.dailyReport.create({
      data: {
        userId: user.id,
        date: dateStr,
        productivityScore: score,
        routineCompletionRate: isCurrentDay ? 0.82 : 0.88,
        taskCompletionRate: isCurrentDay ? 0.75 : 0.85,
        habitConsistencyRate: isCurrentDay ? 0.88 : 0.85,
        totalFocusMinutes: focusMinutes,
        codingMinutes,
        studyMinutes,
        skillMinutes,
        collegeMinutes,
        healthMinutes: 35,
        personalMinutes: 60,
        completedActivities: isCurrentDay ? 8 : Math.floor(8 + Math.random() * 3),
        partialActivities: isCurrentDay ? 1 : 1,
        skippedActivities: isCurrentDay ? 1 : Math.floor(Math.random() * 2),
        missedActivities: 0
      }
    });

    // Daily Reflection
    await prisma.dailyReflection.create({
      data: {
        userId: user.id,
        dailyReportId: dailyReport.id,
        wentWell: i % 2 === 0 ? 'Consistent morning focus, solved medium LeetCode problems smoothly without checking hints.' : 'Solid full-stack development progress, finished key API endpoints and database relationships.',
        didNotGoWell: i % 3 === 0 ? 'Spent too much time browsing tech forums after lunch.' : 'Revision session got cut slightly short due to college assignment deadlines.',
        learned: 'Learned deep nuances of MySQL composite indexing, B-Tree lookups, and React Query cache invalidation.',
        improveTomorrow: 'Start LeetCode right at 5:30 PM sharp and avoid checking notifications during focus sprints.',
        biggestAchievement: `Solved hard problem or implemented complex LifeOS feature on ${dateStr}.`,
        biggestDistraction: 'Social media & random YouTube shorts during break time.',
        tomorrowPriority: 'Complete next 3 tree traversal problems and finalize database schema.',
        mood: score > 85 ? 'Great' : 'Good',
        energy: Math.min(10, Math.floor(score / 10) + 1),
        sleepQuality: 'Good',
        productivityRating: Math.floor(score / 10)
      }
    });

    // Habit Logs
    for (const habit of habits) {
      // 85% completion chance
      const done = Math.random() > 0.15 || isCurrentDay;
      await prisma.habitLog.create({
        data: {
          habitId: habit.id,
          date: dateStr,
          isCompleted: done
        }
      });
    }

    // LeetCode Session & Problems (1 to 3 problems per day)
    const problemsCount = isCurrentDay ? 3 : (Math.random() > 0.3 ? 2 : 3);
    let sessionTime = 0;
    const sessionTopics: string[] = [];

    for (let p = 0; p < problemsCount; p++) {
      const prob = sampleLeetCodeProblems[problemIdx % sampleLeetCodeProblems.length];
      problemIdx++;
      sessionTime += prob.time;
      if (!sessionTopics.includes(prob.topic)) sessionTopics.push(prob.topic);

      await prisma.leetCodeProblem.create({
        data: {
          userId: user.id,
          title: prob.title,
          problemNumber: prob.num,
          difficulty: prob.diff,
          topic: prob.topic,
          solvedDate: dateStr,
          timeSpentMinutes: prob.time,
          notes: `Solved using optimal approach with O(N) time complexity.`
        }
      });
    }

    await prisma.leetCodeSession.create({
      data: {
        userId: user.id,
        date: dateStr,
        problemsSolved: problemsCount,
        timeSpentMinutes: sessionTime,
        topics: sessionTopics.join(', '),
        notes: `Completed ${problemsCount} DSA questions on ${dateStr}.`
      }
    });

    // Dev Sessions
    await prisma.developmentSession.create({
      data: {
        userId: user.id,
        technology: i % 2 === 0 ? 'React' : 'Node.js & Express',
        topicCovered: i % 2 === 0 ? 'Custom Hooks & State Architecture' : 'REST APIs, JWT & Database Layer',
        durationMinutes: 90,
        date: dateStr,
        notes: 'Constructed reusable components, integrated TanStack Query & optimized render cycles.'
      }
    });

    // Focus Sessions (2-3 sessions per day)
    await prisma.focusSession.create({
      data: {
        userId: user.id,
        categoryId: catCoding.id,
        mode: FocusMode.POMODORO_50_10,
        durationMinutes: 50,
        interruptions: 0,
        completed: true,
        startedAt: new Date(`${dateStr}T17:30:00`),
        endedAt: new Date(`${dateStr}T18:20:00`),
        notes: 'Deep focus on algorithmic problem solving.'
      }
    });

    await prisma.focusSession.create({
      data: {
        userId: user.id,
        categoryId: catDev.id,
        mode: FocusMode.POMODORO_50_10,
        durationMinutes: 50,
        interruptions: 1,
        completed: true,
        startedAt: new Date(`${dateStr}T18:45:00`),
        endedAt: new Date(`${dateStr}T19:35:00`),
        notes: 'Full stack development session.'
      }
    });
  }

  // 11. Today's Specific Activities (Matching prompt section 6)
  const todayStr = formatDate(today);
  const todayActivities = [
    { title: 'Wake Up', categoryId: catMorning.id, startTime: '07:00 AM', endTime: '07:30 AM', expectedDuration: 30, actualDuration: 28, status: ActivityStatus.COMPLETED, order: 1, icon: 'Sunrise' },
    { title: 'Breakfast', categoryId: catMorning.id, startTime: '07:30 AM', endTime: '08:00 AM', expectedDuration: 30, actualDuration: 30, status: ActivityStatus.COMPLETED, order: 2, icon: 'Coffee' },
    { title: 'College Classes', categoryId: catCollege.id, startTime: '09:00 AM', endTime: '05:00 PM', expectedDuration: 480, actualDuration: 480, status: ActivityStatus.COMPLETED, order: 3, icon: 'GraduationCap' },
    { title: 'Computer Fundamentals', categoryId: catCollege.id, startTime: '10:00 AM', endTime: '11:00 AM', expectedDuration: 60, actualDuration: 60, status: ActivityStatus.COMPLETED, order: 4, icon: 'Cpu' },
    { title: 'LeetCode', categoryId: catCoding.id, startTime: '05:30 PM', endTime: '06:30 PM', expectedDuration: 60, actualDuration: 60, status: ActivityStatus.COMPLETED, order: 5, notes: '3 Problems Solved (Binary Tree Traversals)', icon: 'Code2' },
    { title: 'Development', categoryId: catDev.id, startTime: '06:45 PM', endTime: '08:15 PM', expectedDuration: 90, actualDuration: 90, status: ActivityStatus.COMPLETED, order: 6, notes: '1h 30m - LifeOS Full Stack System Architecture', icon: 'Laptop' },
    { title: 'Dinner', categoryId: catPersonal.id, startTime: '08:30 PM', endTime: '09:00 PM', expectedDuration: 30, actualDuration: 30, status: ActivityStatus.COMPLETED, order: 7, icon: 'Utensils' },
    { title: 'Skill Development', categoryId: catSkills.id, startTime: '09:00 PM', endTime: '10:00 PM', expectedDuration: 60, actualDuration: 47, status: ActivityStatus.IN_PROGRESS, order: 8, notes: 'Aptitude & Logical Reasoning practice', icon: 'Sparkles' },
    { title: 'Revision', categoryId: catCollege.id, startTime: '10:00 PM', endTime: '10:30 PM', expectedDuration: 30, actualDuration: 0, status: ActivityStatus.NOT_STARTED, order: 9, notes: 'Revise Computer Fundamentals & DBMS notes', icon: 'BookOpen' },
    { title: 'Daily Review', categoryId: catNight.id, startTime: '10:30 PM', endTime: '11:00 PM', expectedDuration: 30, actualDuration: 0, status: ActivityStatus.NOT_STARTED, order: 10, notes: 'Fill daily reflection & review tomorrow routine', icon: 'CheckSquare' },
    { title: 'Sleep', categoryId: catNight.id, startTime: '11:00 PM', endTime: '07:00 AM', expectedDuration: 480, actualDuration: 0, status: ActivityStatus.NOT_STARTED, order: 11, icon: 'Moon' }
  ];

  for (const act of todayActivities) {
    await prisma.activity.create({
      data: {
        userId: user.id,
        scheduledDate: todayStr,
        ...act,
        completedAt: act.status === ActivityStatus.COMPLETED ? new Date() : null
      }
    });
  }

  // 12. Seed Weekly and Monthly Reports
  await prisma.weeklyReport.create({
    data: {
      userId: user.id,
      weekStartDate: formatDate(new Date(today.getTime() - 6 * 86400000)),
      weekEndDate: todayStr,
      averageProductivity: 84,
      activitiesCompleted: 58,
      activitiesSkipped: 3,
      activitiesMissed: 1,
      focusHours: 38.5,
      codingHours: 18.2,
      studyHours: 14.0,
      leetcodeProblems: 18,
      habitConsistency: 0.88,
      bestDay: 'Thursday (94%)',
      worstDay: 'Monday (76%)',
      biggestImprovement: 'Consistent evening coding sessions without social media interruptions.',
      biggestWeakness: 'Skipped night revision twice when college assignments piled up.'
    }
  });

  await prisma.monthlyReport.create({
    data: {
      userId: user.id,
      yearMonth: todayStr.substring(0, 7),
      averageProductivity: 83,
      totalFocusHours: 162.5,
      totalStudyHours: 58.0,
      totalCodingHours: 74.5,
      leetcodeProblems: 68,
      habitCompletion: 0.86,
      bestDay: `${todayStr.substring(0, 7)}-08 (96%)`,
      worstDay: `${todayStr.substring(0, 7)}-02 (71%)`,
      longestStreak: 15,
      mostProductiveCategory: 'Development & LeetCode',
      mostSkippedActivity: 'Night Revision',
      comparisonNotes: '+14% focus time and +8 LeetCode problems compared to last month.'
    }
  });

  // 13. Seed Notes
  const notesData = [
    { title: 'DBMS Normalization Summary (1NF to BCNF)', content: '1NF: Atomic values only. No repeating groups.\n2NF: In 1NF and no partial dependency (all non-key attributes fully functionally dependent on candidate key).\n3NF: In 2NF and no transitive dependency.\nBCNF: For every functional dependency X -> Y, X must be a super key.', isPinned: true, tags: 'DBMS,College,Revision', linkedEntityType: 'Subject' },
    { title: 'Node.js Event Loop Phases & Microtasks', content: 'Event Loop Phases:\n1. Timers (setTimeout, setInterval)\n2. Pending Callbacks (I/O callbacks)\n3. Idle, Prepare\n4. Poll (incoming connections & data)\n5. Check (setImmediate)\n6. Close Callbacks\n* Microtasks (process.nextTick, Promise callbacks) run between every phase!', isPinned: true, tags: 'Node.js,Backend,Interview', linkedEntityType: 'General' },
    { title: 'Tree Traversal Templates (DFS & BFS)', content: 'Pre-order: Root -> Left -> Right\nIn-order (BST yields sorted order!): Left -> Root -> Right\nPost-order: Left -> Right -> Root\nLevel Order: Queue BFS with size loop.', isPinned: false, tags: 'LeetCode,DSA,Trees', linkedEntityType: 'General' },
    { title: 'Aptitude Formulas: Time, Speed & Distance', content: 'Speed = Distance / Time\nRelative speed (same direction) = |S1 - S2|\nRelative speed (opposite direction) = S1 + S2\nAverage speed when distance is constant = 2*S1*S2 / (S1 + S2)', isPinned: false, tags: 'Aptitude,Interview', linkedEntityType: 'Skill' }
  ];

  for (const n of notesData) {
    await prisma.note.create({
      data: { userId: user.id, ...n }
    });
  }

  // 14. Seed Notifications
  await prisma.notification.createMany({
    data: [
      { userId: user.id, title: 'Streak Active! 🔥', message: 'Your 14-day LeetCode coding streak is active!', type: 'STREAK', isRead: false },
      { userId: user.id, title: 'Evening Development Complete', message: 'Logged 1h 30m of Full Stack Architecture.', type: 'SUCCESS', isRead: false },
      { userId: user.id, title: 'Daily Report Ready', message: 'Your daily productivity report is ready for review.', type: 'INFO', isRead: true },
      { userId: user.id, title: 'Upcoming Revision', message: 'College revision session scheduled for 10:00 PM.', type: 'REMINDER', isRead: false }
    ]
  });

  console.log('✅ Seed completed successfully! Demo user ready: demo@lifeos.app / password123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });