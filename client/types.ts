export type Track = 'coding' | 'design' | 'data' | 'marketing';
export type CourseLevel = 'beginner' | 'intermediate' | 'job-ready';
export type LangCode = 'en' | 'hi';
export type InterestOption = Track | 'not_sure';
export type DeviceAccess = 'phone_only' | 'shared_computer' | 'own_laptop';
export type InternetQuality = 'low_data' | 'steady_data';

export interface Course {
  id: number;
  title: string;
  provider: string;
  url: string;
  track: Track;
  level: CourseLevel;
  language: string;
  duration: string;
  mobile_friendly: number;
  has_certificate: number;
  is_active: number;
  last_verified: string;
}

export interface PrePostSurvey {
  q1: number;
  q2: number;
  q3: number;
}

export interface StudentProfile {
  educationLevel: string;
  interest: InterestOption;
  basicsComputer: number;
  basicsEnglish: number;
  basicsMath: number;
  weeklyHours: number;
  deviceAccess: DeviceAccess;
  internetQuality: InternetQuality;
}

export interface RoadmapWeek {
  week: number;
  title: string;
  goal: string;
  hours: number;
  resources: Course[];
}

export interface RoadmapResult {
  track: Track;
  level: CourseLevel;
  weekCount: number;
  trackIntro: string;
  skillGapsSummary: string;
  weeks: RoadmapWeek[];
  source: 'gemini' | 'fallback';
}

export interface AdminStats {
  cards: {
    totalSessions: number;
    roadmapsGenerated: number;
    completionRate: number;
    avgHelpfulness: number;
    feedbackCount: number;
  };
  awarenessOverall: {
    preAvg: number;
    postAvg: number;
    count: number;
  };
  awarenessByTrack: Array<{
    track: Track;
    preAvg: number;
    postAvg: number;
    count: number;
  }>;
  recentFeedback: Array<{
    id: number;
    firstName: string;
    track: string;
    educationLevel: string | null;
    preAvg: number;
    postAvg: number;
    helpful: number;
    comment: string | null;
    createdAt: string;
  }>;
}
