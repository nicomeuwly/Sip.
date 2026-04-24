import { useAppStore, selectProgress } from '@/store/useAppStore';
import type { Mood } from '@/types';

export function useHydration() {
  const loggedMl = useAppStore((s) => s.loggedMl);
  const entries = useAppStore((s) => s.entries);
  const goalMl = useAppStore((s) => s.profile?.goalMl ?? 0);
  const progress = useAppStore(selectProgress);
  const streak = useAppStore((s) => s.profile?.streak ?? 0);

  return { loggedMl, entries, goalMl, progress, streak };
}

export function getMood(progress: number, streak: number): Mood {
  if (streak >= 7) return 'impressed';
  if (progress >= 1) return 'proud';
  if (progress >= 0.4) return 'meh';
  if (progress > 0) return 'alarmed';
  return 'indifferent';
}
