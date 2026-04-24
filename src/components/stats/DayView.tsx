import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useRef } from 'react';
import { FlatList, LayoutAnimation, StyleSheet, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { AbsurdEquivalent } from '@/components/progress/AbsurdEquivalent';
import { ProgressBar } from '@/components/progress/ProgressBar';
import { Typography } from '@/components/ui/Typography';
import { Colors } from '@/constants/colors';
import { Containers } from '@/constants/containers';
import type { LogEntry } from '@/types';
import { useAppStore } from '@/store/useAppStore';

const DELETE_RED = '#C0756A';

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function DeleteAction({
  drag,
  dragSync,
}: {
  drag: SharedValue<number>;
  dragSync: SharedValue<number>;
}) {
  // Sync drag → dragSync on the UI thread (used by EntryRow for border-radius animation)
  useAnimatedReaction(
    () => drag.value,
    (v) => { dragSync.value = v; }
  );

  const iconStyle = useAnimatedStyle(() => ({
    opacity: interpolate(drag.value, [-60, -15], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <View style={styles.deleteAction}>
      <Animated.View style={iconStyle}>
        <Ionicons name="trash-outline" size={22} color="#FFFFFF" />
      </Animated.View>
    </View>
  );
}

function EntryRow({ entry, onDelete }: { entry: LogEntry; onDelete: () => void }) {
  const swipeRef = useRef<SwipeableMethods>(null);
  const cont = Containers.find((c) => c.key === entry.container);

  const dragSync = useSharedValue(0);
  const deleteProgress = useSharedValue(0);

  const wrapStyle = useAnimatedStyle(() => ({
    opacity: interpolate(deleteProgress.value, [0, 1], [1, 0], Extrapolation.CLAMP),
  }));

  // Right corners square off as soon as the user starts swiping
  const bgStyle = useAnimatedStyle(() => ({
    borderTopRightRadius: interpolate(-dragSync.value, [0, 12], [12, 0], Extrapolation.CLAMP),
    borderBottomRightRadius: interpolate(-dragSync.value, [0, 12], [12, 0], Extrapolation.CLAMP),
  }));

  const handleDelete = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onDelete();
  };

  const triggerDelete = () => {
    deleteProgress.value = withTiming(1, { duration: 280 }, (done) => {
      if (done) runOnJS(handleDelete)();
    });
  };

  const renderRightActions = (_p: SharedValue<number>, drag: SharedValue<number>) => (
    <DeleteAction drag={drag} dragSync={dragSync} />
  );

  return (
    <Animated.View style={[styles.rowWrapper, wrapStyle]}>
      <ReanimatedSwipeable
        ref={swipeRef}
        renderRightActions={renderRightActions}
        rightThreshold={60}
        onSwipeableWillOpen={triggerDelete}
        containerStyle={styles.swipeContainer}
        childrenContainerStyle={styles.rowLayout}
      >
        <Animated.View style={[StyleSheet.absoluteFill, styles.rowBg, bgStyle]} />
        <Ionicons
          name={(cont?.icon ?? 'water-outline') as any}
          size={20}
          color={Colors.tealVivid}
        />
        <Typography variant="body" style={{ flex: 1 }}>
          {cont?.label ?? 'Boisson'}
        </Typography>
        <Typography variant="body" color={Colors.tealDeep}>
          +{entry.volumeMl} ml
        </Typography>
        <Typography variant="bodySmall" color="#8AA099">
          {formatTime(entry.loggedAt)}
        </Typography>
      </ReanimatedSwipeable>
    </Animated.View>
  );
}

export function DayView() {
  const entries = useAppStore((s) => s.entries);
  const loggedMl = useAppStore((s) => s.loggedMl);
  const goalMl = useAppStore((s) => s.profile?.goalMl ?? 0);
  const removeLog = useAppStore((s) => s.removeLog);

  const reversed = useMemo(() => [...entries].reverse(), [entries]);

  const ListHeader = useMemo(
    () => (
      <View>
        <View style={styles.summaryCard}>
          <Typography variant="heading" align="center">
            {loggedMl} / {goalMl} ml
          </Typography>
          <View style={{ marginTop: 8 }}>
            <ProgressBar value={loggedMl} max={goalMl} />
          </View>
          <AbsurdEquivalent totalMl={loggedMl} />
        </View>
        <Typography variant="label" color={Colors.tealDeep} style={styles.sectionLabel}>
          Historique
        </Typography>
      </View>
    ),
    [loggedMl, goalMl]
  );

  return (
    <FlatList
      data={reversed}
      keyExtractor={(e) => e.id}
      renderItem={({ item }) => (
        <EntryRow entry={item} onDelete={() => removeLog(item.id)} />
      )}
      ListHeaderComponent={ListHeader}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Typography variant="body" color="#51625C" align="center">
            Aucune entrée pour aujourd'hui.
          </Typography>
        </View>
      }
      contentContainerStyle={styles.contentContainer}
      style={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  contentContainer: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32 },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 4,
  },
  sectionLabel: { marginTop: 24, marginBottom: 8 },
  empty: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  // Outer wrapper: DELETE_RED fills any gap, overflow:hidden clips rounded corners.
  rowWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: DELETE_RED,
    marginBottom: 8,
  },
  swipeContainer: {},
  // Layout only — no background or border radius (handled by rowBg below)
  rowLayout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  // White card background: left corners always rounded, right corners animated to 0
  rowBg: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
    borderTopRightRadius: 12,    // overridden by bgStyle during swipe
    borderBottomRightRadius: 12, // overridden by bgStyle during swipe
  },
  deleteOverlay: {
    backgroundColor: DELETE_RED,
  },
  deleteAction: {
    width: 72,
    backgroundColor: DELETE_RED,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
