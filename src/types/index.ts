export type Mood = 'proud' | 'meh' | 'alarmed' | 'impressed' | 'indifferent';

export type ContainerKey = 'glass' | 'bottle' | 'gourd' | 'custom';

export type ActivityLevel = 'low' | 'moderate' | 'high';

export interface Container {
  key: ContainerKey;
  label: string;
  volumeMl: number;
  icon: string;
}

export interface LogEntry {
  id: string;
  userId: string;
  volumeMl: number;
  container: ContainerKey;
  loggedAt: string;
}

export interface DayProgress {
  date: string;
  totalMl: number;
  goalMl: number;
  entries: LogEntry[];
}

export interface UserProfile {
  id: string;
  weightKg: number;
  activityLevel: ActivityLevel;
  goalMl: number;
  streak: number;
  celebratedToday: boolean;
}
