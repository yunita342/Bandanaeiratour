// LoginScreen.js — Tema Alam, tanpa blur, aman untuk 1/lebih foto, logo tampil
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Image,
  ImageBackground,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { auth, db } from "./firebase/config";
import { signInWithEmailAndPassword } from "firebase/auth";
import { ref, get } from "firebase/database";
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

// ====== Gambar Alam (bebas ganti) ======
const BG_URLS = [
  "https://salsawisata.com/wp-content/uploads/2022/11/banda-neira-island.jpg",
];
const ROTATE_MS = 8000; // ganti gambar tiap 8 detik
const FADE_MS = 900;    // durasi fade

export default function LoginScreen() {
  const navigation = useNavigation();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [secure, setSecure]     = useState(true);
  const [loading, setLoading]   = useState(false);

  const [bgIndex, setBgIndex] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Prefetch untuk transisi mulus
    BG_URLS.forEach(u => Image.prefetch(u).catch(() => {}));
    // Rotasi hanya jika ada >1 gambar
    if (BG_URLS.length > 1) {
      const t = setInterval(() => {
        Animated.timing(fade, { toValue: 0, duration: FADE_MS, useNativeDriver: true }).start(() => {
          setBgIndex(i => (i + 1) % BG_URLS.length);
          Animated.timing(fade, { toValue: 1, duration: FADE_MS, useNativeDriver: true }).start();
        });
      }, ROTATE_MS);
      return () => clearInterval(t);
    }
  }, [fade]);

  const disabled = useMemo(() => !email || !password || loading, [email, password, loading]);

  const handleLogin = async () => {
    setErrorMsg("");
    if (!email || !password) {
      setErrorMsg("Email dan password harus diisi!");
      return;
    }
    try {
      setLoading(true);
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      const snap = await get(ref(db, `users/${user.uid}`));
      if (!snap.exists()) throw new Error("Data pengguna tidak ditemukan!");
      const { level } = snap.val() || {};

      if (level === 'admin') {
        // Reset ke AdminHome (tidak bisa back ke Login)
        navigation.reset({
          index: 0,
          routes: [{ name: 'AdminHome' }],
        });
      } else if (level === 'user') {
        // Reset ke Home (UserDrawer -> tab HomeScreen)
        navigation.reset({
          index: 0,
          routes: [{ name: 'Home' }], // jika perlu spesifik: { name:'Home', params:{ screen:'Explorer' } }
        });
      } else {
        throw new Error("Level pengguna tidak valid!");
      }
    } catch (error) {
      let msg = "Terjadi kesalahan saat login!";
      switch (error?.code) {
        case "auth/invalid-email":      msg = "Format email tidak valid!"; break;
        case "auth/user-not-found":     msg = "Email tidak terdaftar!"; break;
        case "auth/wrong-password":     msg = "Password salah!"; break;
        case "auth/missing-password":   msg = "Password harus diisi!"; break;
        case "auth/invalid-credential": msg = "Email atau password salah!"; break;
        default: msg = error?.message || msg;
      }
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const safeIndex = BG_URLS.length ? (bgIndex % BG_URLS.length) : 0;

  return (
    <ImageBackground
      source={BG_URLS.length ? { uri: BG_URLS[safeIndex] } : undefined}
      style={styles.background}
      resizeMode="cover"
      onError={() => setBgIndex(0)}
    >
      {/* Fade overlay untuk transisi halus */}
      <Animated.View style={[styles.fadeLayer, { opacity: fade }]} />

      {/* Tombol Kembali -> langsung ke Home (User) */}
      <TouchableOpacity
        style={styles.backBtn}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('Home')}
      >
        <View style={styles.backBtnCircle}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </View>
        <Text style={styles.backText}>Beranda</Text>
      </TouchableOpacity>

      {/* Gradient tipis agar teks tetap terbaca (tanpa blur) */}
      <LinearGradient
        colors={['rgba(0,0,0,0.45)', 'rgba(0,0,0,0.25)']}
        style={styles.overlay}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ width: '100%', alignItems: 'center' }}
        >
          {/* Kartu tanpa blur */}
          <View style={styles.card}>
            {/* Brand / Title */}
            <View style={styles.headerWrap}>
              <View style={styles.logoCircle}>
                {/* ✅ LOGO LOKAL — PASTI TAMPIL jika file ada */}
                <Image source={require('./assets/banda.jpg')} style={styles.logo} />
              </View>

              <Text style={styles.title}>Wisata Banda Neira</Text>
              <Text style={styles.subtitle}>Masuk untuk melanjutkan perjalananmu ✨</Text>
            </View>

            {/* Input Email */}
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={20} color="#cfe9ff" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Masukkan email"
                placeholderTextColor="#cfe9ff"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                returnKeyType="next"
              />
            </View>

            {/* Input Password + Toggle */}
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={20} color="#cfe9ff" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Masukkan password"
                placeholderTextColor="#cfe9ff"
                secureTextEntry={secure}
                value={password}
                onChangeText={setPassword}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
              <TouchableOpacity style={styles.eyeBtn} onPress={() => setSecure(s => !s)}>
                <Ionicons name={secure ? "eye-off-outline" : "eye-outline"} size={20} color="#cfe9ff" />
              </TouchableOpacity>
            </View>

            {/* Error message */}
            {!!errorMsg && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={18} color="#ffb3b3" />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            {/* Button Login */}
            <TouchableOpacity
              style={[styles.button, disabled && { opacity: 0.7 }]}
              disabled={disabled}
              onPress={handleLogin}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={disabled ? ['#5ba77e', '#4e8d6b'] : ['#3CB371', '#2E8B57']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.buttonGradient}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Login</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Links */}
            <View style={styles.linksRow}>
              <TouchableOpacity onPress={() => navigation.navigate('Registrasi')} style={styles.linkItem}>
                <Ionicons name="person-add-outline" size={16} color="#9fe8ff" />
                <Text style={styles.linkText}>Daftar</Text>
              </TouchableOpacity>
              <View style={styles.dot}/>
              <TouchableOpacity onPress={() => navigation.navigate('LupaPassword')} style={styles.linkItem}>
                <Ionicons name="help-circle-outline" size={16} color="#9fe8ff" />
                <Text style={styles.linkText}>Lupa Password</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, width: '100%', height: '100%' },
  fadeLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },

  // === Back button ===
  backBtn: {
    position: 'absolute',
    top: Platform.select({ ios: 50, android: 24, default: 24 }),
    left: 16,
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtnCircle: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1,
    borderRadius: 999,
    padding: 8,
  },
  backText: {
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 0.2,
    marginLeft: 8,
  },

  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 28,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 12,
  },
  headerWrap: { alignItems: 'center', marginBottom: 18 },
  logoCircle: {
    width: 64, height: 64, borderRadius: 32,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
    marginBottom: 10,
    overflow: 'hidden',
  },
  logo: {
    width: 64, height: 64, resizeMode: 'cover',
  },
  title: {
    fontSize: 26, fontWeight: '800', color: '#ffffff',
    letterSpacing: 0.5, textAlign: 'center',
  },
  subtitle: { color: '#d8f4ff', marginTop: 6, fontSize: 13, textAlign: 'center' },
  inputWrap: {
    width: '100%', height: 52, borderRadius: 16,
    borderWidth: 1, borderColor: 'rgba(204,234,255,0.35)',
    backgroundColor: 'rgba(10,28,24,0.25)',
    marginTop: 12, paddingLeft: 44, paddingRight: 44, justifyContent: 'center',
  },
  inputIcon: { position: 'absolute', left: 14 },
  input: { color: '#ffffff', fontSize: 16 },
  eyeBtn: { position: 'absolute', right: 12, padding: 6 },
  errorBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255, 77, 77, 0.12)',
    borderColor: 'rgba(255, 77, 77, 0.35)', borderWidth: 1,
    paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, marginTop: 12,
  },
  errorText: { color: '#ffb3b3', fontWeight: '600', flex: 1, fontSize: 13.5 },
  button: { width: '100%', height: 52, borderRadius: 16, overflow: 'hidden', marginTop: 16 },
  buttonGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700', letterSpacing: 0.3 },
  linksRow: { marginTop: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  linkItem: { flexDirection: 'row', alignItems: 'center' },
  linkText: { color: '#9fe8ff', fontSize: 14.5, textDecorationLine: 'underline', fontWeight: '600', marginLeft: 6 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.55)', marginHorizontal: 10 },
});
