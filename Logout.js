// ./Logout.js
import React, { useCallback } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

// (Opsional) jika pakai Firebase Auth
// Pastikan firebase sudah di-init di ./firebase/config
import { getAuth, signOut } from 'firebase/auth';

// (Opsional) jika kamu simpan token/session di AsyncStorage
// npm i @react-native-async-storage/async-storage
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Logout() {
  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      const doLogout = async () => {
        try {
          // 1) Hapus session lokal (opsional)
          try {
            await AsyncStorage.multiRemove([
              'user',
              'token',
              'profile',
              // tambahkan key lain yang kamu gunakan
            ]);
          } catch {}

          // 2) Firebase signOut (opsional)
          try {
            const auth = getAuth(); // gunakan default app
            await signOut(auth);
          } catch {}

        } finally {
          if (!cancelled) {
            // 3) Reset ke Splash (hapus semua history)
            navigation.reset({
              index: 0,
              routes: [{ name: 'Home' }],
            });
          }
        }
      };

      doLogout();

      return () => {
        cancelled = true;
      };
    }, [navigation])
  );

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" />
      <Text style={styles.text}>Keluar…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  text: { marginTop: 12, fontSize: 14, fontWeight: '600', color: '#333' },
});
