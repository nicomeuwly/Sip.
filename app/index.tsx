import AsyncStorage from '@react-native-async-storage/async-storage';
import { Redirect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Colors } from '@/constants/colors';

const ONBOARDING_KEY = 'sip.onboardingDone';

export default function Index() {
  const [done, setDone] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_KEY)
      .then((v) => setDone(v === 'true'))
      .catch(() => setDone(false));
  }, []);

  if (done === null) {
    return <View style={{ flex: 1, backgroundColor: Colors.offWhite }} />;
  }

  return <Redirect href={done ? '/(tabs)' : '/onboarding'} />;
}
