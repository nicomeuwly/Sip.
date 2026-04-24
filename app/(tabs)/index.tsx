import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Blob, type BlobHandle } from '@/components/blob/Blob';
import { CelebrationBanner } from '@/components/celebration/CelebrationBanner';
import { Confetti } from '@/components/celebration/Confetti';
import { LogButton } from '@/components/log/LogButton';
import { ContainerPicker } from '@/components/log/ContainerPicker';
import { AbsurdEquivalent } from '@/components/progress/AbsurdEquivalent';
import { ProgressBar } from '@/components/progress/ProgressBar';
import { BlobSpeech } from '@/components/ui/BlobSpeech';
import { Typography } from '@/components/ui/Typography';
import { Colors } from '@/constants/colors';
import { useBackgroundColor } from '@/hooks/useBackgroundColor';
import { getMood, useHydration } from '@/hooks/useHydration';
import { selectCelebratedToday, useAppStore } from '@/store/useAppStore';
import type { ContainerKey } from '@/types';

export default function Home() {
  const router = useRouter();

  const { loggedMl, goalMl, progress, streak } = useHydration();
  const entries = useAppStore((s) => s.entries);
  const addLog = useAppStore((s) => s.addLog);
  const lastUsedVolume = useAppStore((s) => s.lastUsedVolume);
  const activeContainer = useAppStore((s) => s.activeContainer);
  const celebratedToday = useAppStore(selectCelebratedToday);
  const markCelebrated = useAppStore((s) => s.markCelebrated);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showBanner, setShowBanner] = useState(false);

  const blobRef = useRef<BlobHandle>(null);

  const bgColor = useBackgroundColor(progress);
  const animatedBgStyle = useAnimatedStyle(() => ({ backgroundColor: bgColor.value }));

  const activeComment = useAppStore((s) => s.activeComment);

  const mood = useMemo(() => getMood(progress, streak), [progress, streak]);
  const comment = activeComment ?? "Une gorgée, même petite, ça compte.";
  const cumulative = useMemo(() => entries.reduce((s, e) => s + e.volumeMl, 0) + 0, [entries]);

  useEffect(() => {
    if (progress >= 1 && !celebratedToday && goalMl > 0) {
      markCelebrated();
      setShowConfetti(true);
      setShowBanner(true);
      blobRef.current?.celebrate();
    }
  }, [progress, celebratedToday, goalMl, markCelebrated]);

  const handleLog = useCallback(
    (volumeMl: number) => {
      blobRef.current?.gulp();
      addLog(volumeMl, activeContainer);
    },
    [addLog, activeContainer]
  );

  const handleLongPress = () => setPickerOpen(true);

  const handlePickerConfirm = (volumeMl: number, container: ContainerKey) => {
    setPickerOpen(false);
    blobRef.current?.gulp();
    addLog(volumeMl, container);
  };

  return (
    <Animated.View style={[styles.root, animatedBgStyle]}>
      <SafeAreaView style={styles.safe}>
        {showBanner && (
          <CelebrationBanner streak={streak} onDismiss={() => setShowBanner(false)} />
        )}
        {showConfetti && <Confetti onComplete={() => setShowConfetti(false)} />}

        <View style={styles.header}>
          <Typography variant="display" color={Colors.tealDeep}>
            sip.
          </Typography>
          <Pressable onPress={() => router.push('/profile')} hitSlop={12}>
            <Ionicons name="person-circle-outline" size={32} color={Colors.tealDeep} />
          </Pressable>
        </View>

        <View style={styles.blobZone}>
          <Blob ref={blobRef} mood={mood} size={160} />
          <BlobSpeech comment={comment} mood={mood} />
        </View>

        <View style={styles.progressZone}>
          <Typography variant="heading" align="center">
            {loggedMl} ml
          </Typography>
          <Typography variant="bodySmall" align="center" color="#51625C">
            {goalMl > 0 ? `sur ${goalMl} ml` : ''}
          </Typography>
          <View style={styles.progressBar}>
            <ProgressBar value={loggedMl} max={goalMl} />
          </View>
          <AbsurdEquivalent totalMl={cumulative} />
        </View>

        <View style={styles.logZone}>
          <LogButton
            defaultVolume={lastUsedVolume}
            onLog={handleLog}
            onLongPress={handleLongPress}
          />
          <Typography variant="bodySmall" align="center" color="#51625C" style={{ marginTop: 8 }}>
            Appui long pour changer de contenant
          </Typography>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.statPill}>
            <Typography variant="label" color={Colors.tealDeep}>
              Série
            </Typography>
            <Typography variant="subheading" color={Colors.tealDeep}>
              {`🔥 ${streak}`}
            </Typography>
          </View>
          <View style={styles.statPill}>
            <Typography variant="label" color={Colors.tealDeep}>
              Progrès
            </Typography>
            <Typography variant="subheading" color={Colors.tealDeep}>
              {`${Math.round(progress * 100)}%`}
            </Typography>
          </View>
        </View>

        <ContainerPicker
          visible={pickerOpen}
          selected={activeContainer}
          onClose={() => setPickerOpen(false)}
          onConfirm={handlePickerConfirm}
        />
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 24 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  blobZone: { alignItems: 'center', marginTop: 8 },
  progressZone: { marginTop: 24, alignItems: 'center', gap: 4 },
  progressBar: { width: '100%', marginTop: 12 },
  logZone: { alignItems: 'center', marginTop: 'auto', marginBottom: 16 },
  bottomRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    marginBottom: 8,
  },
  statPill: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 12,
    alignItems: 'center',
    gap: 2,
  },
});
