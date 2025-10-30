import 'react-native-gesture-handler';
import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Text,
  View,
  Platform,
  Image,
  SafeAreaView,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';

/* ===== Screens (punya kamu) ===== */
// HAPUS SplashScreen
// import SplashScreen from './SplashScreen';
import LoginScreen from './LoginScreen';
import LupaPassword from './LupaPassword';
import Registrasi from './Registrasi';
import Logout from './Logout';

import Berita from './User/Berita';
import DaftarSejarah from './User/DaftarSejarah';
import DaftarTrip from './User/DaftarTrip';
import Detail from './User/Detail';
import HomeScreen from './User/home_screen';
import KontakKami from './User/KontakKami';
import LihatImage from './User/LihatImage';
import ProductDetailScreen from './User/product_detail_screen';
import ProfilSaya from './User/ProfilSaya';
import SettingScreen from './User/SettingScreen';
import Tentang from './User/Tentang';
import Descripsi from './User/descripsi';
import TabsWisataGaleri from './User/TabsWisataGaleri'
import GabunganGaleriDanSejarah from './GabunganGaleriDanSejarah';

/* ===== Yang sudah dipisah ke file sendiri ===== */
import WisataTourCustom from './User/WisataTourCustom';
import LihatWisataCustom from './LihatWisataCustom';

/* ===== Admin Screens ===== */
import AdminHomeScreen from './admin/AdminHome';
import AdminProfil from './admin/AdminProfil';
import EditProfile from './admin/EditProfile';
import Pengguna from './admin/Pengguna';
import Seting from './admin/Seting';
import TambahBerita from './admin/TambahBerita';
import TambahEvent from './admin/TambahEvent';
import TambahGambar from './admin/TambahGambar';
import TambahSejarah from './admin/TambahSejarah';
import TambahTrip from './admin/TambahTrip';
import TambahVirtualTour from './admin/TambahVirtualTour';

/* ===== File Kelola ===== */
import KelolaAlamTour from './admin/kelolaAlamTour';
import KelolaSejarahTour from './admin/KelolaSejarahTour';
import KelolaGaleriAlam from './admin/KelolaGaleriAlam';
import KelolaGaleriSejarah from './admin/KelolaGaleriSejarah';
import KelolaDaftarTrip from './admin/KelolaDaftarTrip';
import AdminChat from './admin/AdminChat';
import UserChat from './User/UserChat';
import SejarahWisataTabs from './SejarahWisataTabs';

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

/* =========================
   HEADER BAR (USER AREA) + TOMBOL LOGIN POJOK KANAN
========================= */
function HeaderBar({ routes, index, onPress }) {
  const navigation = useNavigation();

  return (
    <View>
      <View style={styles.headerBar}>
        <View style={styles.brandRow}>
          <Image source={require('./assets/banda.jpg')} style={styles.brandImg} resizeMode="cover" />
          <Text style={styles.brandText}>Pesona Banda Naeira</Text>
        </View>

        <View style={styles.flexSpacer} />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.menuScroll}
          contentContainerStyle={styles.menuRowRight}
        >
          {routes.map((r, i) => {
            const focused = index === i;
            return (
              <TouchableOpacity
                key={r.key}
                onPress={() => onPress(i)}
                activeOpacity={0.88}
                style={[styles.menuItem, focused && styles.menuItemActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: focused }}
              >
                <Text style={[styles.menuText, focused && styles.menuTextActive]}>{r.title}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* === TOMBOL LOGIN POJOK KANAN === */}
        <View style={styles.loginWrap}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            onLongPress={() => navigation.navigate('Registrasi')}
            delayLongPress={400}
            activeOpacity={0.9}
            style={styles.loginBtn}
            accessibilityRole="button"
            accessibilityLabel="Masuk"
            accessibilityHint="Ketuk untuk masuk, tekan lama untuk mendaftar"
          >
            <Icon name="user" size={14} color="#0B5ED7" style={{ marginRight: 8 }} />
            <Text style={styles.loginText}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

/* =========================
   USER: TAB UTAMA (custom header)
========================= */
function UserTabsCustom() {
  const routes = useMemo(
    () => [
      { key: 'home',  title: 'Home',           node: <HomeScreen /> },
      { key: 'tour',  title: 'Wisata Tour',    node: <WisataTourCustom /> },
      { key: 'lihat', title: 'Galeri Wisata',  node: <TabsWisataGaleri/> },
      { key: 'trip',  title: 'Open Trip',      node: <DaftarTrip /> },
      { key: 'profil',title: 'Profil',         node: <Detail /> },
    ],
    []
  );
  const [idx, setIdx] = useState(0); // idx=0 => Home duluan

  return (
    <View style={{ flex: 1 }}>
      <HeaderBar routes={routes} index={idx} onPress={setIdx} />
      <View style={{ flex: 1 }}>
        {routes[idx].node}
      </View>
    </View>
  );
}

/* =========================
   ADMIN: LEFT SIDEBAR
========================= */
const SIDEBAR_WIDTH = 220;

function AdminLeftOverlay({ title, currentRoute }) {
  const navigation = useNavigation();

  const items = [
    { to: 'AdminHomePage',         icon: 'home',        label: 'Admin Home' },
    { to: 'AdminDaftarWisataTour', icon: 'compass',     label: 'Daftar Wisata Tour' },
    { to: 'AdminDaftarGaleri',     icon: 'photo',       label: 'Daftar Galeri Wisata' },
    { to: 'AdminDaftarTrip',       icon: 'list-ul',     label: 'Daftar Trip' },
    { to: 'AdminSetingPage',       icon: 'sliders',     label: 'Pengaturan' },
  ];

  return (
    <SafeAreaView style={[styles.adminOverlay, { width: SIDEBAR_WIDTH }]} pointerEvents="box-none">
      <View style={styles.sidePanel} pointerEvents="auto">
        <View style={styles.sideHeader}>
          <Icon name="shield" size={18} color="#1D3557" />
          <Text style={styles.sideHeaderText}>Admin Panel</Text>
        </View>
        {!!title && <Text style={styles.sidePageTitle}>{title}</Text>}

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sideScrollContent}>
          {items.map((it) => {
            const active = currentRoute === it.to;
            return (
              <TouchableOpacity
                key={it.to}
                onPress={() => navigation.navigate(it.to)}
                activeOpacity={0.9}
                style={[styles.sideItem, active && styles.sideItemActive]}
                accessibilityRole="button"
              >
                <Icon
                  name={it.icon}
                  size={16}
                  color={active ? '#0B5ED7' : '#1D3557'}
                  style={{ marginRight: 10 }}
                />
                <Text style={[styles.sideItemText, active && styles.sideItemTextActive]}>
                  {it.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const withAdminLeftHeader = (ScreenComponent, titleText) => {
  return function Wrapped(props) {
    const title = titleText || props?.route?.name || 'Admin';
    const currentRoute = props?.route?.name;
    return (
      <View style={{ flex: 1 }}>
        <AdminLeftOverlay title={title} currentRoute={currentRoute} />
        <View style={{ flex: 1, marginLeft: SIDEBAR_WIDTH }}>
          <ScreenComponent {...props} />
        </View>
      </View>
    );
  };
};

/* =========================
   Segmented Tabs
========================= */
function SegTabs({ tabs = [], index = 0, onChange = () => {}, fullWidth = false }) {
  return (
    <View style={[styles.segRow, fullWidth && styles.segRowFull]}>
      {tabs.map((t, i) => {
        const active = i === index;
        return (
          <TouchableOpacity
            key={t.key || i}
            onPress={() => onChange(i)}
            activeOpacity={0.9}
            style={[
              styles.segChip,
              fullWidth && styles.segChipFull,
              active && (fullWidth ? styles.segChipFullActive : styles.segChipActive),
            ]}
          >
            {!!t.icon && (
              <Icon
                name={t.icon}
                size={12}
                color={active ? '#0B5ED7' : '#1F2937'}
                style={{ marginRight: 6 }}
              />
            )}
            <Text
              style={[
                styles.segChipText,
                active && styles.segChipTextActive,
              ]}
              numberOfLines={1}
            >
              {t.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

/* =========================
   Admin screens
========================= */
function AdminDaftarWisataTourScreen() {
  const tabs = [
    { key: 'alam', label: 'Wisata Alam',     icon: 'globe',       node: <KelolaAlamTour /> },
    { key: 'sej',  label: 'Wisata Sejarah',  icon: 'university',  node: <KelolaSejarahTour /> },
  ];
  const [idx, setIdx] = useState(0);
  return (
    <View style={{ flex: 1 }}>
      <SegTabs tabs={tabs} index={idx} onChange={setIdx} fullWidth />
      <View style={{ flex: 1 }}>{tabs[idx].node}</View>
    </View>
  );
}

function AdminDaftarGaleriScreen() {
  const tabs = [
    { key: 'gwA', label: 'Wisata Galeri Alam',     icon: 'image',   node: <KelolaGaleriAlam /> },
    { key: 'gwS', label: 'Wisata Galeri Sejarah',  icon: 'history', node: <KelolaGaleriSejarah /> },
  ];
  const [idx, setIdx] = useState(0);
  return (
    <View style={{ flex: 1 }}>
      <SegTabs tabs={tabs} index={idx} onChange={setIdx} fullWidth />
      <View style={{ flex: 1 }}>{tabs[idx].node}</View>
    </View>
  );
}

/* =========================
   Drawers & Root
========================= */
function AdminDrawer() {
  return (
    <Drawer.Navigator
      id="AdminDrawer"
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerPosition: 'left',
        drawerStyle: { width: 280, backgroundColor: '#F8FBFF' },
        sceneContainerStyle: { backgroundColor: '#FFFFFF' },
        swipeEdgeWidth: 40,
      }}
      drawerContent={(props) => <AdminSidebarContent {...props} />}
    >
      <Drawer.Screen
        name="AdminHomePage"
        component={withAdminLeftHeader(AdminHomeScreen, 'Admin Home')}
        options={{ title: 'Admin Home' }}
      />
      <Drawer.Screen
        name="AdminDaftarWisataTour"
        component={withAdminLeftHeader(AdminDaftarWisataTourScreen, 'Daftar Wisata Tour')}
        options={{ title: 'Daftar Wisata Tour' }}
      />
      <Drawer.Screen
        name="AdminDaftarGaleri"
        component={withAdminLeftHeader(AdminDaftarGaleriScreen, 'Daftar Galeri Wisata')}
        options={{ title: 'Daftar Galeri Wisata' }}
      />
      <Drawer.Screen
        name="AdminDaftarTrip"
        component={withAdminLeftHeader(KelolaDaftarTrip, 'Daftar Trip')}
        options={{ title: 'Daftar Trip' }}
      />
      <Drawer.Screen
        name="AdminSetingPage"
        component={withAdminLeftHeader(Seting, 'Pengaturan')}
        options={{ title: 'Pengaturan' }}
      />
    </Drawer.Navigator>
  );
}

function AdminSidebarContent({ navigation, state }) {
  const current = state?.routeNames?.[state.index];
  const Item = ({ to, icon, label }) => {
    const focused = current === to;
    return (
      <TouchableOpacity
        onPress={() => navigation.navigate(to)}
        style={[styles.drawerItem, focused && styles.drawerItemActive]}
        activeOpacity={0.85}
      >
        <Icon name={icon} size={16} color={focused ? '#1D3557' : '#395B8A'} />
        <Text style={[styles.drawerLabel, focused && styles.drawerLabelActive]}>{label}</Text>
      </TouchableOpacity>
    );
  };
  return (
    <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
      <View style={styles.drawerHeader}>
        <Icon name="cogs" size={18} color="#1D3557" />
        <Text style={styles.drawerTitle}>Menu Admin</Text>
      </View>
      <Item to="AdminHomePage"         icon="home"        label="Admin Home" />
      <Item to="AdminDaftarWisataTour" icon="compass"     label="Daftar Wisata Tour" />
      <Item to="AdminDaftarGaleri"     icon="photo"       label="Daftar Galeri Wisata" />
      <Item to="AdminDaftarTrip"       icon="list-ul"     label="Daftar Trip" />
      <Item to="AdminSetingPage"       icon="sliders"     label="Pengaturan" />
    </ScrollView>
  );
}

function UserDrawer() {
  return (
    <Drawer.Navigator
      id="LeftDrawer"
      screenOptions={{
        headerShown: false,
        drawerPosition: 'left',
        drawerType: 'front',
        drawerStyle: { width: 280 },
        drawerActiveBackgroundColor: '#e6f2ff',
        drawerActiveTintColor: '#1D3557',
      }}
    >
      <Drawer.Screen name="Explorer" component={UserTabsCustom} options={{ title: 'Banda Neira Explorer' }} />
      <Drawer.Screen name="ProfilSayaDrawer" component={ProfilSaya} options={{ title: 'Profil Saya' }} />
      <Drawer.Screen name="SettingScreen" component={SettingScreen} options={{ title: 'Pengaturan' }} />
      <Drawer.Screen name="KontakKami" component={KontakKami} options={{ title: 'Kontak Kami' }} />
      <Drawer.Screen name="Berita" component={Berita} options={{ title: 'Berita' }} />
      <Drawer.Screen name="LihatImage" component={LihatImage} options={{ title: 'Galeri' }} />
      <Drawer.Screen name="Detail" component={Detail} options={{ title: 'Detail' }} />
      <Drawer.Screen name="Descripsi" component={Descripsi} options={{ title: 'Deskripsi' }} />
    </Drawer.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      {/* LANGSUNG KE SISTEM USER */}
      <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
        {/* Splash DIHAPUS dari daftar screen */}
        <Stack.Screen name="Home" component={UserDrawer} />
        {/* screen lain tetap */}
        <Stack.Screen name="GabunganGaleriDanSejarah" component={GabunganGaleriDanSejarah} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Registrasi" component={Registrasi} />
        <Stack.Screen name="LupaPassword" component={LupaPassword} />
        <Stack.Screen name="Tentang" component={Tentang} />
        <Stack.Screen name="Logout" component={Logout} />
        <Stack.Screen name="AdminHome" component={AdminDrawer} />
        <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
        <Stack.Screen name="AdminProfil" component={AdminProfil} />
        <Stack.Screen name="EditProfile" component={EditProfile} />
        <Stack.Screen name="Pengguna" component={Pengguna} />
        <Stack.Screen name="TambahVirtualTour" component={TambahVirtualTour} />
        <Stack.Screen name="TambahGambar" component={TambahGambar} />
        <Stack.Screen name="TambahBerita" component={TambahBerita} />
        <Stack.Screen name="TambahEvent" component={TambahEvent} />
        <Stack.Screen name="TambahTrip" component={TambahTrip} />
        <Stack.Screen name="TambahSejarah" component={TambahSejarah} />
        <Stack.Screen name="KelolaAlamTour" component={KelolaAlamTour} />
        <Stack.Screen name="KelolaSejarahTour" component={KelolaSejarahTour} />
        <Stack.Screen name="KelolaGaleriAlam" component={KelolaGaleriAlam} />
        <Stack.Screen name="KelolaGaleriSejarah" component={KelolaGaleriSejarah} />
        <Stack.Screen name="KelolaDaftarTrip" component={KelolaDaftarTrip} />
        <Stack.Screen name="AdminChat" component={AdminChat} />
        <Stack.Screen name="UserChat" component={UserChat} />
        <Stack.Screen name="SejarahWisataTabs" component={SejarahWisataTabs} />
        <Stack.Screen name="TabsWisataGaleri" component={TabsWisataGaleri} />
        <Stack.Screen
          name="GabunganGaleriDanSejarahStack"
          component={GabunganGaleriDanSejarah}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

/* =========================
   STYLES
========================= */
const styles = StyleSheet.create({
  headerBar: {
    backgroundColor: '#F6FAFF',
    paddingTop: Platform.select({ ios: 14, android: 12 }),
    paddingBottom: 12,
    paddingHorizontal: 14,
    borderBottomColor: '#E6EEF9',
    borderBottomWidth: 1,
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center' },
  brandImg: { width: 40, height: 40, borderRadius: 20 },
  brandText: { fontSize: 16, fontWeight: '800', color: '#1D3557', letterSpacing: 0.3, marginLeft: 12 },
  flexSpacer: { flex: 1 },
  menuScroll: { maxHeight: 44, marginLeft: 8 },
  menuRowRight: { alignItems: 'center', justifyContent: 'flex-end', paddingRight: 6 },
  menuItem: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, marginLeft: 6 },
  menuItemActive: { borderBottomWidth: 3, borderBottomColor: '#1D3557' },
  menuText: { fontSize: 16, fontWeight: '800', color: '#1D3557', letterSpacing: 0.5, marginLeft: 20 },
  menuTextActive: { color: '#1D3557' },

  /* === Login button (pojok kanan) === */
  loginWrap: {
    marginLeft: 8,
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#EAF3FF',
    borderWidth: 1,
    borderColor: '#CFE1FF',
    borderRadius: 999,
    // iOS shadow
    shadowColor: '#0B5ED7',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    // Android elevation
    elevation: 2,
  },
  loginText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0B5ED7',
    letterSpacing: 0.3,
  },

  /* Admin sidebar & drawer styles (tak diubah) */
  adminOverlay: {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    zIndex: 30, elevation: 8,
    backgroundColor: 'transparent',
  },
  sidePanel: {
    flex: 1,
    backgroundColor: '#EAF3FF',
    borderRightWidth: 1,
    borderRightColor: '#CFE1FF',
    paddingHorizontal: 10,
    paddingTop: Platform.select({ ios: 8, android: 6 }),
    paddingBottom: 8,
  },
  sideHeader: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  sideHeaderText: { fontSize: 14, fontWeight: '800', color: '#1D3557', letterSpacing: 0.2, marginLeft: 8 },
  sidePageTitle: { marginTop: 2, fontSize: 11, color: '#395B8A', fontWeight: '700', letterSpacing: 0.2 },
  sideScrollContent: { paddingTop: 10, paddingBottom: 8 },
  sideItem: {
    width: '100%', paddingHorizontal: 10, paddingVertical: 10,
    borderRadius: 10, borderWidth: 1, borderColor: '#D6E4F5',
    backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center',
    marginBottom: 8,
  },
  sideItemActive: { backgroundColor: '#EAF3FF', borderColor: '#B7D3FF' },
  sideItemText: { fontSize: 13, fontWeight: '700', color: '#1D3557', letterSpacing: 0.2 },
  sideItemTextActive: { color: '#0B5ED7' },

  drawerHeader: {
    paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center',
    borderBottomWidth: 1, borderBottomColor: '#E6EEF9', marginBottom: 6,
  },
  drawerTitle: { fontSize: 14, fontWeight: '800', color: '#1D3557', letterSpacing: 0.3 },
  drawerItem: { paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', alignItems: 'center' },
  drawerItemActive: { backgroundColor: '#EAF3FF' },
  drawerLabel: { fontSize: 14, color: '#395B8A', fontWeight: '700', letterSpacing: 0.2 },
  drawerLabelActive: { color: '#1D3557' },

  pageHeader: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  pageTitle: { fontSize: 18, fontWeight: '800', color: '#111827' },
  pageSub: { fontSize: 12, fontWeight: '700', color: '#6B7280', marginTop: 2 },
  screenPad: { paddingHorizontal: 16, paddingBottom: 16 },

  segRow: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8 },
  segRowFull: {},
  segChip: {
    paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: '#F3F4F6', borderRadius: 999, borderWidth: 1, borderColor: '#E5E7EB',
    flexDirection: 'row', alignItems: 'center', marginRight: 8, marginBottom: 8,
  },
  segChipActive: { backgroundColor: '#E2EEFF', borderColor: '#B7D3FF' },
  segChipFull: { flex: 1, marginRight: 8, borderRadius: 12, justifyContent: 'center' },
  segChipFullActive: { backgroundColor: '#E2EEFF', borderColor: '#B7D3FF' },
  segChipText: { fontSize: 13, fontWeight: '800', color: '#1F2937' },
  segChipTextActive: { color: '#0B5ED7' },
});
