export type ActivityStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'PARTIALLY_COMPLETED' | 'SKIPPED' | 'MISSED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE' | 'SKIPPED';
export type TopicStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'REVISION_NEEDED';
export type GoalType = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'LONG_TERM';
export type LeetCodeDifficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type FocusMode = 'POMODORO_25_5' | 'POMODORO_50_10' | 'CUSTOM';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  settings?: UserSetting;
}

export interface UserSetting {
  id: string;
  theme: string;
  dailyFocusTargetMinutes: number;
  dailyLeetCodeTarget: number;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  githubUrl?: string;
  leetcodeUrl?: string;
  linkedinUrl?: string;
  codeforcesUrl?: string;
  gfgUrl?: string;
  portfolioUrl?: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Activity {
  id: string;
  title: string;
  description?: string;
  categoryId?: string;
  category?: Category;
  startTime: string;
  endTime: string;
  expectedDuration: number;
  actualDuration: number;
  priority: Priority;
  status: ActivityStatus;
  scheduledDate: string;
  completedAt?: string;
  notes?: string;
  icon?: string;
  order: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  categoryId?: string;
  category?: Category;
  priority: Priority;
  dueDate?: string;
  estimatedDuration: number;
  actualDuration: number;
  status: TaskStatus;
  subtasks: SubTask[];
  notes?: string;
  tags?: string;
}

export interface SubTask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Habit {
  id: string;
  title: string;
  description?: string;
  categoryId?: string;
  category?: Category;
  icon: string;
  targetDaysPerWeek: number;
  currentStreak: number;
  longestStreak: number;
  isActive: boolean;
  logs?: HabitLog[];
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  isCompleted: boolean;
}

export interface Subject {
  id: string;
  name: string;
  code?: string;
  description?: string;
  icon: string;
  progressPercentage: number;
  totalTimeMinutes: number;
  topics: SubjectTopic[];
}

export interface SubjectTopic {
  id: string;
  title: string;
  status: TopicStatus;
  order: number;
  notes?: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  progressPercentage: number;
  weeklyGoalMinutes: number;
  monthlyGoalMinutes: number;
  totalInvestedMinutes: number;
  currentStreak: number;
  icon: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  type: GoalType;
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline?: string;
  isCompleted: boolean;
  category?: string;
}

export interface LeetCodeProblem {
  id: string;
  title: string;
  problemNumber?: number;
  difficulty: LeetCodeDifficulty;
  topic: string;
  solvedDate: string;
  timeSpentMinutes: number;
  notes?: string;
}

export interface DevelopmentTopic {
  id: string;
  technology: string;
  progress: number;
  status: string;
  totalMinutes: number;
}

export interface FocusSession {
  id: string;
  mode: FocusMode;
  durationMinutes: number;
  startedAt: string;
  category?: Category;
  notes?: string;
}

export interface DailyReport {
  id: string;
  date: string;
  productivityScore: number;
  routineCompletionRate: number;
  taskCompletionRate: number;
  habitConsistencyRate: number;
  totalFocusMinutes: number;
  codingMinutes: number;
  studyMinutes: number;
  skillMinutes: number;
  collegeMinutes: number;
  completedActivities: number;
  partialActivities: number;
  skippedActivities: number;
  missedActivities: number;
  reflection?: DailyReflection;
}

export interface DailyReflection {
  id: string;
  wentWell?: string;
  didNotGoWell?: string;
  learned?: string;
  improveTomorrow?: string;
  biggestAchievement?: string;
  biggestDistraction?: string;
  tomorrowPriority?: string;
  mood?: string;
  energy: number;
  sleepQuality?: string;
  productivityRating: number;
}