import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Typography } from '@/components/ui/Typography';
import { Colors } from '@/constants/colors';
import { Containers } from '@/constants/containers';
import type { ContainerKey } from '@/types';

interface ContainerPickerProps {
  visible: boolean;
  selected: ContainerKey;
  onClose: () => void;
  onConfirm: (volumeMl: number, container: ContainerKey) => void;
}

export function ContainerPicker({ visible, selected, onClose, onConfirm }: ContainerPickerProps) {
  const [active, setActive] = useState<ContainerKey>(selected);
  const [customValue, setCustomValue] = useState('100');
  const [isOpen, setIsOpen] = useState(false);

  const slideY = useSharedValue(400);
  const backdropOpacity = useSharedValue(0);
  const keyboardOffset = useSharedValue(0);
  const wasVisible = useRef(false);

  // Open / close with animated entrance and exit
  useEffect(() => {
    if (visible && !wasVisible.current) {
      setActive(selected);
      setIsOpen(true);
      slideY.value = 400;
      backdropOpacity.value = 0;
      slideY.value = withTiming(0, { duration: 320, easing: Easing.out(Easing.cubic) });
      backdropOpacity.value = withTiming(1, { duration: 250 });
    } else if (!visible && wasVisible.current) {
      Keyboard.dismiss();
      backdropOpacity.value = withTiming(0, { duration: 220 });
      slideY.value = withTiming(
        400,
        { duration: 280, easing: Easing.in(Easing.cubic) },
        (finished) => {
          if (finished) runOnJS(setIsOpen)(false);
        }
      );
    }
    wasVisible.current = visible;
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  // Follow keyboard animation in sync
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const show = Keyboard.addListener(showEvent, (e) => {
      const dur = Platform.OS === 'ios' ? (e.duration || 250) : 250;
      keyboardOffset.value = withTiming(e.endCoordinates.height, {
        duration: dur,
        easing: Easing.out(Easing.ease),
      });
    });
    const hide = Keyboard.addListener(hideEvent, (e) => {
      const dur = Platform.OS === 'ios' ? (e.duration || 250) : 250;
      keyboardOffset.value = withTiming(0, {
        duration: dur,
        easing: Easing.out(Easing.ease),
      });
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [keyboardOffset]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  // Sheet slides in from bottom and rides above the keyboard
  const sheetStyle = useAnimatedStyle(() => ({
    bottom: keyboardOffset.value,
    transform: [{ translateY: slideY.value }],
  }));

  // White fill that sits between sheet bottom and keyboard top,
  // hiding the transparent rounded corners of the keyboard
  const fillStyle = useAnimatedStyle(() => ({
    height: keyboardOffset.value,
  }));

  const activeDef = Containers.find((c) => c.key === active)!;
  const volume =
    active === 'custom' ? Math.max(0, parseInt(customValue || '0', 10)) : activeDef.volumeMl;

  return (
    <Modal transparent animationType="none" visible={isOpen} onRequestClose={onClose}>
      {/* Fading backdrop */}
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.backdropColor, backdropStyle]}
        pointerEvents="box-none"
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      {/* White fill behind keyboard's rounded top corners */}
      <Animated.View style={[styles.keyboardFill, fillStyle]} pointerEvents="none" />

      {/* Sheet slides up from bottom */}
      <Animated.View style={[styles.sheet, sheetStyle]}>
        <View style={styles.handle} />
        <Typography variant="subheading" style={styles.title}>
          Quel contenant ?
        </Typography>

        <View style={styles.row}>
          {Containers.map((c) => {
            const isActive = c.key === active;
            return (
              <Pressable
                key={c.key}
                onPress={() => setActive(c.key)}
                style={[styles.card, isActive && styles.cardActive]}
              >
                <Ionicons
                  name={c.icon as any}
                  size={26}
                  color={isActive ? Colors.tealVivid : Colors.tealDeep}
                />
                <Typography variant="bodySmall" style={styles.cardLabel}>
                  {c.label}
                </Typography>
                <Typography variant="label" color={Colors.tealDeep}>
                  {c.key === 'custom' ? '—' : `${c.volumeMl} ML`}
                </Typography>
              </Pressable>
            );
          })}
        </View>

        {active === 'custom' && (
          <View style={styles.customRow}>
            <TextInput
              keyboardType="number-pad"
              value={customValue}
              onChangeText={setCustomValue}
              style={styles.input}
              placeholder="ml"
              placeholderTextColor="#8AA099"
              autoFocus
            />
            <Typography variant="body">ml</Typography>
            <Pressable onPress={() => Keyboard.dismiss()} hitSlop={12}>
              <Ionicons name="checkmark-circle" size={28} color={Colors.tealVivid} />
            </Pressable>
          </View>
        )}

        <Pressable
          style={[styles.confirm, volume <= 0 && styles.confirmDisabled]}
          disabled={volume <= 0}
          onPress={() => onConfirm(volume, active)}
        >
          <Typography variant="subheading" color="#FFFFFF">
            {`Ajouter ${volume} ml`}
          </Typography>
        </Pressable>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdropColor: {
    backgroundColor: 'rgba(10,61,46,0.35)',
  },
  keyboardFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.offWhite,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: Colors.offWhite,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  handle: {
    width: 48,
    height: 5,
    backgroundColor: '#C7D4CD',
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: { marginBottom: 16 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  card: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    gap: 4,
  },
  cardActive: { borderColor: Colors.tealVivid, backgroundColor: Colors.tealLight },
  cardLabel: { marginTop: 4 },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    fontFamily: 'DMSans_500Medium',
    fontSize: 18,
    color: Colors.tealDeep,
  },
  confirm: {
    backgroundColor: Colors.tealVivid,
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: 'center',
  },
  confirmDisabled: { opacity: 0.4 },
});
