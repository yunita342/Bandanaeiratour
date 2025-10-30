import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  Animated,
  Platform,
  KeyboardAvoidingView,
  Image as RNImage,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { ref, set } from 'firebase/database';
import { auth, db } from './firebase/config';
import { LinearGradient } from 'expo-linear-gradient';

// ====== Background dari web (tanpa blur). Tambah/hapus URL sesukamu ======
const BG_URLS = [
  'https://salsawisata.com/wp-content/uploads/2022/11/banda-neira-island.jpg',
];
const ROTATE_MS = 8000; // ganti gambar tiap 8 detik
const FADE_MS = 900;    // durasi fade

// ====== LOGO disamakan dengan LoginScreen ======
const LOGO_SRC = require('./assets/banda.jpg'); // ganti ke path/logo yang sama persis dengan LoginScreen

const Registrasi = () => {
  const navigation = useNavigation();
  const [email, setEmail]       = useState('');
  const [username, setUsername] = useState('');
  const [noTelp, setNoTelp]     = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage]   = useState('');      // ✅ pesan info sukses / error
  const [isSuccess, setIsSuccess] = useState(false); // ✅ untuk ganti warna pesan

  // ====== Banner notifikasi slide-down dari atas (tidak ubah logika) ======
  const slideY = useRef(new Animated.Value(-120)).current;
  useEffect(() => {
    if (!message) return;
    Animated.timing(slideY, { toValue: 0, duration: 350, useNativeDriver: true }).start();
    const t = setTimeout(() => {
      Animated.timing(slideY, { toValue: -120, duration: 350, useNativeDriver: true }).start();
    }, 2500);
    return () => clearTimeout(t);
  }, [message, slideY]);

  // ====== Rotating background + fade (sesuai gaya login tanpa blur) ======
  const [bgIndex, setBgIndex] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Prefetch semua gambar agar transisi mulus
    BG_URLS.forEach(u => RNImage.prefetch(u).catch(() => {}));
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

  const handleRegister = () => {
    setMessage(""); // reset pesan

    if (!email || !username || !noTelp || !password) {
      setIsSuccess(false);
      setMessage("Semua field wajib diisi!");
      return;
    }

    if (password.length < 6) {
      setIsSuccess(false);
      setMessage("Password harus minimal 6 karakter.");
      return;
    }

    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        const uid = userCredential.user.uid;
        return set(ref(db, 'users/' + uid), {
          email,
          username,
          noTelp,
          level: 'user',
        });
      })
      .then(() => {
        setIsSuccess(true);
        setMessage("✅ Akun Anda berhasil didaftarkan. Silakan login.");
        setTimeout(() => {
          navigation.navigate('Login');
        }, 2000);
      })
      .catch((error) => {
        console.error("Error saat registrasi:", error);
        setIsSuccess(false);

        let errorMessage = "Registrasi gagal!";
        if (error.code === "auth/email-already-in-use") {
          errorMessage = "Email sudah digunakan!";
        } else if (error.code === "auth/invalid-email") {
          errorMessage = "Format email tidak valid!";
        } else if (error.code === "auth/weak-password") {
          errorMessage = "Password terlalu lemah!";
        } else {
          errorMessage = error.message;
        }
        setMessage(errorMessage);
      });
  };

  const safeIndex = BG_URLS.length ? (bgIndex % BG_URLS.length) : 0;

  return (
    <ImageBackground
      style={styles.backgroundImage}
      source={{ uri: BG_URLS[safeIndex] }}
      resizeMode="cover"
    >
      {/* layer fade untuk transisi antar gambar (tanpa blur) */}
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'transparent', opacity: fade }]} />

      {/* Overlay gradient biar kontras dengan foto alam (match login, no blur) */}
      <LinearGradient colors={['rgba(0,0,0,0.55)', 'rgba(0,0,0,0.25)']} style={styles.overlay}>

        {/* ===== Banner notifikasi (slide-down) bergaya pill gradient ===== */}
        {message ? (
          <Animated.View style={[styles.bannerWrap, { transform: [{ translateY: slideY }] }]}>
            <LinearGradient
              colors={isSuccess ? ['#1fd87c', '#19b96a'] : ['#ff6b6b', '#e65a5a']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.bannerInner}
            >
              <Text style={styles.bannerText}>{message}</Text>
            </LinearGradient>
          </Animated.View>
        ) : null}

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ width: '100%', alignItems: 'center' }}
        >
          {/* ===== Card glass elegan (match login) ===== */}
          <View style={styles.modalContainer}>
            {/* Logo sama seperti login (dalam lingkaran transparan) */}
            <View style={styles.logoCircle}>
              <Image style={styles.imageLogo} source={LOGO_SRC} />
            </View>

            <Text style={styles.title}>Registrasi Akun</Text>
            <Text style={styles.subtitle}>Buat akun untuk mulai jelajah Banda Neira ✨</Text>

            {/* Input (match login style) */}
            <TextInput
              style={styles.inputText}
              placeholder="Masukkan email"
              placeholderTextColor="#cfe9ff"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.inputText}
              placeholder="Masukkan username"
              placeholderTextColor="#cfe9ff"
              value={username}
              onChangeText={setUsername}
            />
            <TextInput
              style={styles.inputText}
              placeholder="Masukkan no telepon"
              placeholderTextColor="#cfe9ff"
              value={noTelp}
              onChangeText={setNoTelp}
              keyboardType="phone-pad"
            />
            <TextInput
              style={styles.inputText}
              placeholder="Masukkan password"
              placeholderTextColor="#cfe9ff"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {/* Pesan fallback di dalam card (tetap) */}
            {message ? (
              <Text style={[styles.messageText, isSuccess ? styles.successText : styles.errorText]}>
                {message}
              </Text>
            ) : null}

            <TouchableOpacity style={styles.button} onPress={handleRegister} activeOpacity={0.9}>
              <LinearGradient colors={['#3CB371', '#2E8B57']} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.buttonGradient}>
                <Text style={styles.buttonText}>Daftar</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.linkText}>Sudah punya akun? Login di sini</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },

  // ===== Card & Logo (elegan, sama seperti login) =====
  modalContainer: {
    width: '100%',
    maxWidth: 420,
    padding: 22,
    borderRadius: 28,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 12,
  },
  logoCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    marginBottom: 12,
    overflow: 'hidden',
  },
  imageLogo: {
    width: 84,
    height: 84,
    resizeMode: 'cover',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitle: {
    color: '#d8f4ff',
    marginTop: 6,
    marginBottom: 8,
    fontSize: 13,
    textAlign: 'center',
  },

  // ===== Input elegan (match login) =====
  inputText: {
    height: 52,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(204,234,255,0.35)',
    paddingHorizontal: 16,
    borderRadius: 16,
    marginTop: 12,
    backgroundColor: 'rgba(10,28,24,0.25)',
    fontSize: 16,
    color: '#fff',
  },

  // ===== Button =====
  button: {
    height: 52,
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  buttonGradient: {
    flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // ===== Link =====
  linkText: {
    color: '#9fe8ff',
    fontSize: 14.5,
    marginTop: 2,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },

  // ===== Pesan fallback di dalam card =====
  messageText: {
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
    fontWeight: '600',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    width: '100%',
  },
  errorText:   { color: '#ffb3b3', backgroundColor: 'rgba(255, 77, 77, 0.12)', borderColor: 'rgba(255, 77, 77, 0.35)', borderWidth: 1 },
  successText: { color: '#b7ffde', backgroundColor: 'rgba(0, 255, 150, 0.12)', borderColor: 'rgba(0,255,150,0.35)', borderWidth: 1 },

  // ===== Banner notifikasi atas (match style login elegan) =====
  bannerWrap: {
    position: 'absolute',
    top: 0,
    left: 0, right: 0,
    marginTop: 12,
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 50,
  },
  bannerInner: {
    maxWidth: 560,
    width: '90%',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 10,
  },
  bannerText: {
    color: '#ffffff',
    textAlign: 'center',
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});

export default Registrasi;
