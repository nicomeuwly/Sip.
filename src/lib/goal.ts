import type { ActivityLevel } from '@/types';

export function computeGoal(weightKg: number, activity: ActivityLevel): number {
  const base = Math.round(weightKg * 33);
  const bonus = activity === 'high' ? 1000 : activity === 'moderate' ? 500 : 0;
  return base + bonus;
}
