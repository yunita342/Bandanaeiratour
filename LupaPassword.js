import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ImageBackground,
  ActivityIndicator,
  Image,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from './firebase/config';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

// ====== SAMA dengan Registrasi ======
const BG_URL = 'https://salsawisata.com/wp-content/uploads/2022/11/banda-neira-island.jpg'; // background web (tanpa blur)
const LOGO_SRC = require('./assets/banda.jpg'); // logo sama persis dengan Registrasi

const LupaPassword = () => {
  const [email, setEmail]   = useState('');
  const [step, setStep]     = useState(1);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleNextStep = () => {
    if (!email) {
      Alert.alert('Peringatan', 'Email tidak boleh kosong.');
      return;
    }
    if (!emailRegex.test(email)) {
      Alert.alert('Format Salah', 'Masukkan email yang valid.');
      return;
    }
    setStep(2);
  };

  const handleResetPassword = async () => {
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setLoading(false);
      Alert.alert('Email Terkirim', 'Silakan cek inbox atau folder spam kamu.');
      navigation.goBack();
    } catch (error) {
      setLoading(false);
      Alert.alert('Gagal', error.message);
    }
  };

  return (
    <ImageBackground source={{ uri: BG_URL }} style={styles.background} resizeMode="cover">
      {/* Overlay gradient tipis agar kontras (tanpa blur) */}
      <LinearGradient colors={['rgba(0,0,0,0.55)', 'rgba(0,0,0,0.25)']} style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ width: '100%', alignItems: 'center' }}
        >
          {/* Card glass elegan (match Registrasi) */}
          <View style={styles.card}>
            <View style={styles.logoCircle}>
              <Image source={LOGO_SRC} style={styles.logo} />
            </View>

            <Text style={styles.title}>Lupa Password</Text>
            <Text style={styles.subtitle}>Kami akan kirimkan tautan untuk reset kata sandi</Text>

            {step === 1 && (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan email terdaftar"
                  placeholderTextColor="#cfe9ff"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <TouchableOpacity style={styles.button} onPress={handleNextStep} activeOpacity={0.9}>
                  <LinearGradient colors={['#3CB371', '#2E8B57']} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.buttonGradient}>
                    <Text style={styles.buttonText}>Lanjutkan</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </>
            )}

            {step === 2 && (
              <>
                <Text style={styles.confirmText}>Kirim link reset password ke:</Text>
                <Text style={styles.emailText}>{email}</Text>

                <TouchableOpacity
                  style={styles.button}
                  onPress={handleResetPassword}
                  disabled={loading}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={['#3CB371', '#2E8B57']}
                    start={{x:0,y:0}} end={{x:1,y:1}}
                    style={styles.buttonGradient}
                  >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Kirim Link Reset</Text>}
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => setStep(1)}>
                  <Text style={styles.linkText}>Ubah Email</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity style={{ marginTop: 12 }} onPress={() => navigation.goBack()}>
              <Text style={styles.linkText}>← Kembali ke Login</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: { flex: 1, width: '100%', height: '100%' },
  overlay: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    width: '100%', height: '100%', paddingHorizontal: 20, paddingVertical: 16,
  },

  // ====== Card & Logo (sama dengan Registrasi) ======
  card: {
    width: '100%', maxWidth: 420, padding: 22, borderRadius: 28, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)',
    shadowColor: '#000', shadowOffset: { width: 0, height: 14 }, shadowOpacity: 0.35, shadowRadius: 24, elevation: 12,
  },
  logoCircle: {
    width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', marginBottom: 12, overflow: 'hidden',
  },
  logo: { width: 84, height: 84, resizeMode: 'cover' },

  title: {
    fontSize: 26, fontWeight: '800', color: '#fff', textAlign: 'center', letterSpacing: 0.5,
  },
  subtitle: {
    color: '#d8f4ff', marginTop: 6, marginBottom: 10, fontSize: 13, textAlign: 'center',
  },

  input: {
    height: 52, width: '100%',
    borderWidth: 1, borderColor: 'rgba(204,234,255,0.35)',
    paddingHorizontal: 16, borderRadius: 16, marginTop: 12,
    backgroundColor: 'rgba(10,28,24,0.25)', fontSize: 16, color: '#fff',
  },

  button: {
    height: 52, width: '100%', borderRadius: 16, overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center', marginVertical: 12,
  },
  buttonGradient: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700', letterSpacing: 0.3 },

  confirmText: { color: '#cfe9ff', fontSize: 14, textAlign: 'center', marginTop: 4, marginBottom: 6 },
  emailText:   { color: '#9fe8ff', fontSize: 15.5, fontWeight: '700', textAlign: 'center', marginBottom: 6 },

  linkText: {
    color: '#9fe8ff', fontSize: 14.5, textDecorationLine: 'underline', fontWeight: '600',
    textAlign: 'center',
  },
});

export default LupaPassword;
