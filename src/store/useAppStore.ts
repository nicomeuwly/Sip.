import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { BLOB_COMMENTS, MILESTONES, type Milestone } from '@/constants/blobComments';
import { DEFAULT_VOLUME_ML } from '@/constants/containers';
import { supabase } from '@/lib/supabase';
import type { ContainerKey, LogEntry, UserProfile } from '@/types';

function pickMilestoneComment(
  milestone: number,
  seenIndices: Record<string, number[]>,
  newPct: number,
): { comment: string; updatedSeen: Record<string, number[]> } | null {
  const key = String(milestone);
  const all = BLOB_COMMENTS[milestone as Milestone];
  if (!all || all.length === 0) return null;

  let seen = [...(seenIndices[key] ?? [])];
  let pool = all.map((_, i) => i).filter((i) => !seen.includes(i));

  if (pool.length === 0) {
    seen = [];
    pool = all.map((_, i) => i);
  }

  const idx = pool[Math.floor(Math.random() * pool.length)];
  const raw = all[idx];
  const comment = raw.replace(/\{\{pct\}\}/g, String(Math.round(newPct)));
  return {
    comment,
    updatedSeen: { ...seenIndices, [key]: [...seen, idx] },
  };
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function uuid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

interface PersistedSlice {
  lastUsedVolume: number;
  activeContainer: ContainerKey;
  celebratedDate: string | null;
  seenCommentIndices: Record<string, number[]>;
  activeComment: string | null;
}

interface AppState extends PersistedSlice {
  profile: UserProfile | null;
  setProfile: (p: UserProfile | null) => void;

  loggedMl: number;
  entries: LogEntry[];
  currentDate: string;

  addLog: (volumeMl: number, container: ContainerKey) => Promise<void>;
  removeLog: (id: string) => Promise<void>;
  resetIfNewDay: () => void;
  hydrateEntriesFromRemote: () => Promise<void>;

  setLastUsedVolume: (v: number) => void;
  setActiveContainer: (c: ContainerKey) => void;

  markCelebrated: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      profile: null,
      setProfile: (p) => set({ profile: p }),

      loggedMl: 0,
      entries: [],
      currentDate: todayKey(),

      lastUsedVolume: DEFAULT_VOLUME_ML,
      activeContainer: 'glass',
      celebratedDate: null,
      seenCommentIndices: {},
      activeComment: null,

      markCelebrated: () => set({ celebratedDate: todayKey() }),

      resetIfNewDay: () => {
        const today = todayKey();
        if (get().currentDate !== today) {
          set({
            currentDate: today,
            loggedMl: 0,
            entries: [],
            celebratedDate: null,
            activeComment: null,
          });
        }
      },

      addLog: async (volumeMl, container) => {
        get().resetIfNewDay();
        const MAX_DAILY_ML = 20_000;
        const currentMl = get().loggedMl;
        if (currentMl + volumeMl > MAX_DAILY_ML) return;
        const profile = get().profile;
        const entry: LogEntry = {
          id: uuid(),
          userId: profile?.id ?? 'local',
          volumeMl,
          container,
          loggedAt: new Date().toISOString(),
        };

        let newComment: string | undefined;
        let updatedSeen: Record<string, number[]> | undefined;
        const goalMl = profile?.goalMl ?? 0;
        if (goalMl > 0) {
          const oldPct = (currentMl / goalMl) * 100;
          const newPct = ((currentMl + volumeMl) / goalMl) * 100;
          const crossed = MILESTONES.filter((m) => oldPct < m && newPct >= m);
          const top = crossed[crossed.length - 1];
          if (top !== undefined) {
            const result = pickMilestoneComment(top, get().seenCommentIndices, newPct);
            if (result) {
              newComment = result.comment;
              updatedSeen = result.updatedSeen;
            }
          }
        }

        set((s) => ({
          loggedMl: s.loggedMl + volumeMl,
          entries: [...s.entries, entry],
          lastUsedVolume: volumeMl,
          activeContainer: container,
          ...(newComment !== undefined ? { activeComment: newComment } : {}),
          ...(updatedSeen !== undefined ? { seenCommentIndices: updatedSeen } : {}),
        }));

        if (supabase && profile) {
          try {
            await supabase.from('logs').insert({
              user_id: profile.id,
              volume_ml: volumeMl,
              container,
              logged_at: entry.loggedAt,
            });
            await supabase.rpc('increment_community_total', { amount: volumeMl });
          } catch {
            // offline-tolerant: keep local state
          }
        }
      },

      hydrateEntriesFromRemote: async () => {
        get().resetIfNewDay();
        if (!supabase || !get().profile) return;
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        try {
          const { data } = await supabase
            .from('logs')
            .select('*')
            .eq('user_id', get().profile!.id)
            .gte('logged_at', start.toISOString())
            .order('logged_at', { ascending: true });
          if (data) {
            const entries: LogEntry[] = data.map((r: any) => ({
              id: r.id,
              userId: r.user_id,
              volumeMl: r.volume_ml,
              container: r.container,
              loggedAt: r.logged_at,
            }));
            const total = entries.reduce((sum, e) => sum + e.volumeMl, 0);
            set({ entries, loggedMl: total });
          }
        } catch {
          // keep local state
        }
      },

      removeLog: async (id) => {
        const entry = get().entries.find((e) => e.id === id);
        if (!entry) return;
        const { loggedMl, profile: profileSnap, activeComment } = get();
        const newLoggedMl = Math.max(0, loggedMl - entry.volumeMl);
        const goalMl = profileSnap?.goalMl ?? 0;
        let shouldClearComment = false;
        if (activeComment && goalMl > 0) {
          const crossedBefore = MILESTONES.filter((m) => (loggedMl / goalMl) * 100 >= m);
          const crossedAfter = MILESTONES.filter((m) => (newLoggedMl / goalMl) * 100 >= m);
          const oldHighest = crossedBefore.length > 0 ? crossedBefore[crossedBefore.length - 1] : 0;
          const newHighest = crossedAfter.length > 0 ? crossedAfter[crossedAfter.length - 1] : 0;
          shouldClearComment = newHighest < oldHighest;
        }
        set((s) => ({
          entries: s.entries.filter((e) => e.id !== id),
          loggedMl: newLoggedMl,
          ...(shouldClearComment ? { activeComment: null } : {}),
        }));
        const { profile } = get();
        if (supabase && profile) {
          try {
            await supabase.from('logs').delete().eq('id', id).eq('user_id', profile.id);
          } catch {
            // offline-tolerant
          }
        }
      },

      setLastUsedVolume: (v) => set({ lastUsedVolume: v }),
      setActiveContainer: (c) => set({ activeContainer: c }),
    }),
    {
      name: 'sip.app-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        lastUsedVolume: s.lastUsedVolume,
        activeContainer: s.activeContainer,
        celebratedDate: s.celebratedDate,
        profile: s.profile,
        loggedMl: s.loggedMl,
        entries: s.entries,
        currentDate: s.currentDate,
        seenCommentIndices: s.seenCommentIndices,
        activeComment: s.activeComment,
      }),
    }
  )
);

export function selectProgress(state: AppState): number {
  if (!state.profile || state.profile.goalMl <= 0) return 0;
  return state.loggedMl / state.profile.goalMl;
}

export function selectCelebratedToday(state: AppState): boolean {
  return state.celebratedDate === todayKey();
}
