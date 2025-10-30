import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  StatusBar,
  Image,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_W } = Dimensions.get('window');

// ===== Ganti ini jika nama rute Home berbeda =====
const HOME_ROUTE = 'HomeScreen';

// ===== Backgrounds =====
const backgroundImages = [
  'https://hypeabis.id/assets/content/202210120815_crop.jpg',
  'https://yachtsourcing.com/wp-content/uploads/banda-neira-trip.jpg',
  'https://cdngnfi2.sgp1.cdn.digitaloceanspaces.com/gnfi/uploads/images/2023/08/0622102023-Pulau-Nailaka-Banda-Neira-Maluku-1.jpg',
];

export default function IndexScreen() {
  const navigation = useNavigation();
  const [bgIndex, setBgIndex] = useState(0);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const id = setInterval(() => {
      Animated.timing(fadeAnim, { toValue: 0, duration: 650, useNativeDriver: true }).start(() => {
        setBgIndex((prev) => (prev + 1) % backgroundImages.length);
        Animated.timing(fadeAnim, { toValue: 1, duration: 650, useNativeDriver: true }).start();
      });
    }, 6000);
    return () => clearInterval(id);
  }, [fadeAnim]);

  const fullText = 'Jelajahi Surga Tersembunyi di Timur Indonesia';
  const [typedText, setTypedText] = useState('');
  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      setTypedText(fullText.slice(0, i));
      i++;
      if (i > fullText.length) clearInterval(timer);
    }, 38);
    return () => clearInterval(timer);
  }, []);

  // Prefetch gambar agar transisi halus
  useEffect(() => {
    backgroundImages.forEach((uri) => Image.prefetch(uri));
  }, []);

  // ===== Auto-pindah ke Home tanpa klik =====
  useEffect(() => {
    const t = setTimeout(() => {
      // pastikan rute HOME_ROUTE ada pada navigator
      // reset stack agar tidak bisa kembali ke Index
      navigation.reset({
        index: 0,
        routes: [{ name: HOME_ROUTE }],
      });
    }, 2500);
    return () => clearTimeout(t);
  }, [navigation]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ImageBackground
        source={{ uri: backgroundImages[bgIndex] }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.65)', 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0.6)']}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: fadeAnim }]} />
      </ImageBackground>

      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {/* LOGO BULAT & LEBIH BESAR */}
          <Image source={require('./assets/banda.jpg')} style={styles.logo} />
          <Text style={styles.brand}>Pesona Banda Naeira</Text>
        </View>
      </View>

      {/* Center hero card */}
      <View style={styles.centerWrap}>
        <View style={styles.glassCard}>
          <Text style={styles.title}>Wisata Banda Neira</Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            {typedText || ' '}
          </Text>
          {/* tombol Login / Daftar / Lihat Destinasi sudah DIHAPUS */}
        </View>

        {/* Chip "Tentang" — hapus blok ini jika tidak diperlukan */}
        <TouchableOpacity onPress={() => {}} activeOpacity={0.9} style={styles.aboutChip}>
          <Ionicons name="information-circle-outline" size={16} color="#fff" />
          <Text style={styles.aboutChipText}>Tentang</Text>
        </TouchableOpacity>
      </View>

      <Dots count={backgroundImages.length} activeIndex={bgIndex} />
    </View>
  );
}

function Dots({ count = 3, activeIndex = 0 }) {
  return (
    <View style={styles.dotsWrap}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={[styles.dot, i === activeIndex ? styles.dotActive : null]} />
      ))}
    </View>
  );
}

const CARD_W = Math.min(SCREEN_W * 0.9, 420);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },

  topBar: {
    position: 'absolute',
    top: Platform.select({ android: 28, ios: 46 }),
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 5,
  },

  // >>> LOGO BULAT & BESAR
  logo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.7)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },

  brand: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },

  glassCard: {
    width: CARD_W,
    paddingVertical: 22,
    paddingHorizontal: 20,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },

  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  subtitle: {
    color: '#E7F1FF',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 18,
    opacity: 0.95,
  },

  aboutChip: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  aboutChipText: { color: '#fff', fontSize: 13, fontWeight: '600', marginLeft: 8 },

  dotsWrap: {
    position: 'absolute',
    bottom: 110,
    alignSelf: 'center',
    flexDirection: 'row',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.35)',
    marginHorizontal: 3,
  },
  dotActive: {
    width: 18,
    borderRadius: 6,
    backgroundColor: '#fff',
  },
});
