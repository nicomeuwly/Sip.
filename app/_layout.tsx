import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
  useFonts,
} from '@expo-google-fonts/dm-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { AppState, type AppStateStatus, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { useAppStore } from '@/store/useAppStore';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  const resetIfNewDay = useAppStore((s) => s.resetIfNewDay);
  const hydrateRemote = useAppStore((s) => s.hydrateEntriesFromRemote);
  const profile = useAppStore((s) => s.profile);

  useEffect(() => {
    if (fontsLoaded || fontsError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontsError]);

  useEffect(() => {
    resetIfNewDay();
    if (profile) hydrateRemote();
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active') {
        resetIfNewDay();
        if (profile) hydrateRemote();
      }
    });
    return () => sub.remove();
  }, [resetIfNewDay, hydrateRemote, profile]);

  if (!fontsLoaded && !fontsError) {
    return <View style={{ flex: 1, backgroundColor: Colors.offWhite }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.offWhite },
          }}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
