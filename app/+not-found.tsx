import { Link, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { Typography } from '@/components/ui/Typography';

export default function NotFound() {
  return (
    <>
      <Stack.Screen options={{ title: 'Oops' }} />
      <View style={styles.wrapper}>
        <Typography variant="heading">Page introuvable</Typography>
        <Link href="/" style={{ marginTop: 16 }}>
          <Typography variant="body" color={Colors.tealVivid}>
            Retour à l'accueil
          </Typography>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.offWhite },
});
