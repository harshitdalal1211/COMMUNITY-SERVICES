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
  created_at?: string;
}

export interface PreSurvey {
  q1: number; // Tech & Coding awareness 1-5
  q2: number; // Design & Digital Marketing awareness 1-5
  q3: number; // Data & Free Certification awareness 1-5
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
