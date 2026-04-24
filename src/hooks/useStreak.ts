import { useEffect } from 'react';

import { useAppStore } from '@/store/useAppStore';

export function useStreak() {
  const profile = useAppStore((s) => s.profile);
  const loggedMl = useAppStore((s) => s.loggedMl);
  const setProfile = useAppStore((s) => s.setProfile);

  useEffect(() => {
    if (!profile) return;
    if (loggedMl >= profile.goalMl && profile.goalMl > 0) {
      // Mark today as completed in local state; server sync handled in store.addLog
      // Streak ++ is handled externally via Supabase or daily check; kept simple here.
    }
  }, [loggedMl, profile, setProfile]);

  return profile?.streak ?? 0;
}
