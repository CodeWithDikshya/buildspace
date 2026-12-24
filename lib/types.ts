// Shapes returned by the API routes, shared with the pages that read them.

export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface CourseSummary {
  id: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
  duration: number;
  points: number;
  difficulty: string;
  totalLessons: number;
  completedLessons: number;
  enrolled: boolean;
  progress: number;
}

export interface Lesson {
  id: string;
  title: string;
  /** null when the lesson is locked */
  content: string | null;
  videoUrl: string | null;
  order: number;
  completed: boolean;
  locked: boolean;
}

export interface CourseDetail {
  id: string;
  title: string;
  description: string | null;
  duration: number;
  points: number;
  difficulty: string;
  enrolled: boolean;
  completedAt: string | null;
  certificateId: string | null;
  lessons: Lesson[];
}

export interface Reward {
  pointsAwarded?: number;
  courseCompleted?: boolean;
  newAchievements?: string[];
}

export interface UserStats {
  totalXp: number;
  level: number;
  nextLevelPoints: number;
  levelProgress: number;
  currentStreak: number;
  longestStreak: number;
  lessonsCompleted: number;
  coursesCompleted: number;
  achievementsCount: number;
  projectsSubmitted: number;
  recentActivity: {
    id: string;
    lessonTitle: string;
    courseTitle: string;
    courseId: string;
    completedAt: string | null;
  }[];
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  activeToday: boolean;
  week: { date: string; day: string; active: boolean }[];
}

export interface Submission {
  id: string;
  repoUrl: string;
  liveUrl: string | null;
  notes: string | null;
  createdAt: string;
}

export interface ProjectSummary {
  slug: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  points: number;
  hours: number;
  skills: string[];
  submissions: number;
  submitted: boolean;
}

export interface ProjectDetail extends ProjectSummary {
  requirements: string[];
  stretch: string[];
  mySubmission: Submission | null;
  gallery: (Submission & { learner: string })[];
}

export interface CertificateSummary {
  id: string;
  courseTitle: string;
  issuedAt: string;
}
