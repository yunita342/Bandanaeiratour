import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  Modal,
  TouchableOpacity,
  ScrollView,
  LayoutAnimation,
  Platform,
  UIManager,
  ActivityIndicator,
} from "react-native";
import { db } from "./firebase/config";
import { ref, onValue } from "firebase/database";
import { Ionicons } from "@expo/vector-icons";

if (
  (Platform.OS === "android" || Platform.OS === "web") &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const LihatWisataCustom = () => {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const r = ref(db, "sejarah/");
    const off = onValue(
      r,
      (snap) => {
        const val = snap.val();
        if (!val || typeof val !== "object") {
          setItems([]);
          setLoading(false);
          return;
        }
        const list = Object.keys(val).map((id) => ({ id, ...val[id] }));
        setItems(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => off && off();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((it) => {
      const name = (it.name || it.judul || "").toLowerCase();
      const lokasi = (it.location || it.lokasi || "").toLowerCase();
      const desk = (it.description || it.deskripsi || "").toLowerCase();
      return name.includes(q) || lokasi.includes(q) || desk.includes(q);
    });
  }, [items, search]);

  useEffect(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }, [filtered.length]);

  const Content = (
    <View style={styles.inner}>
      {/* ===== HEADER ===== */}
      <View style={styles.headerBlock}>
        <Text style={styles.headerTitle}>Galeri Wisata Sejarah</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Cari tempat…"
          placeholderTextColor="#7a8aa0"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Loader / Hasil */}
      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" />
          <Text style={styles.loadingText}>Memuat data…</Text>
        </View>
      ) : filtered.length === 0 ? (
        <Text style={styles.noData}>🙁 Tidak ada hasil ditemukan.</Text>
      ) : (
        <>
          <Text style={styles.resultInfo}>
            Menampilkan {filtered.length} lokasi
          </Text>

          {filtered.map((item) => {
            const pics =
              (Array.isArray(item.gambar) && item.gambar.length > 0 && item.gambar) ||
              (Array.isArray(item.images) && item.images.length > 0 && item.images) ||
              (item.image ? [item.image] : null) ||
              (item.thumbnail ? [item.thumbnail] : null) ||
              (item.url ? [item.url] : []);

            return (
              <View key={item.id} style={styles.card}>
                {/* Gambar */}
                <View style={styles.imagesWrap}>
                  {pics.length > 0 ? (
                    pics.map((uri, idx) => (
                      <TouchableOpacity
                        key={`${uri}-${idx}`}
                        activeOpacity={0.85}
                        onPress={() => {
                          setSelectedImage(uri);
                          setModalVisible(true);
                        }}
                        style={styles.imgBox}
                      >
                        <Image source={{ uri }} style={styles.image} />
                      </TouchableOpacity>
                    ))
                  ) : (
                    <View style={[styles.imgBox, styles.emptyImgBox]}>
                      <Text style={{ color: "#9aa7bd" }}>Tidak ada gambar</Text>
                    </View>
                  )}
                </View>

                {/* Detail */}
                <View style={styles.details}>
                  <Text style={styles.name}>
                    {item.name || item.judul || "(Tanpa judul)"}
                  </Text>
                  {!!(item.location || item.lokasi) && (
                    <Text style={styles.location}>
                      📍 {item.location || item.lokasi}
                    </Text>
                  )}
                  {!!(item.description || item.deskripsi) && (
                    <Text style={styles.description}>
                      {item.description || item.deskripsi}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {Platform.OS === "web" ? (
        <div style={{ height: "100vh", overflowY: "auto" }}>{Content}</div>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
          {Content}
        </ScrollView>
      )}

      {/* Modal Preview Gambar */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBackground}>
          <Image
            source={{ uri: selectedImage }}
            style={styles.fullImage}
            resizeMode="contain"
          />
          <TouchableOpacity
            onPress={() => setModalVisible(false)}
            style={styles.closeButton}
          >
            <Ionicons name="close-circle-outline" size={50} color="#fff" />
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F6FF" },
  inner: { paddingBottom: 40 },

 headerBlock: {
  backgroundColor: "#F2F6FF",
  borderBottomColor: "#E6EEF9",
  borderBottomWidth: 1,
  paddingHorizontal: 16,
  paddingVertical: 12,
  
},
headerTitle: {
  fontSize: 18,
  fontWeight: "700",
  marginBottom: 12,
  color: "#004b8d",
  textAlign: "center",       // ⬅️ pastikan teksnya center
  width: "100%",             // ⬅️ bantu textAlign bekerja di semua platform

  },
  searchInput: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#ddd",
    color: "#0f1c2e",
  },

  loadingBox: { alignItems: "center", padding: 30 },
  loadingText: { marginTop: 10, color: "#3a5f8a" },
  noData: { textAlign: "center", marginTop: 30, fontSize: 16, color: "#999" },

  resultInfo: { paddingHorizontal: 16, marginTop: 12, color: "#4b5d77" },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },

  imagesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
  },
  imgBox: { alignItems: "center", justifyContent: "center" },
  image: { width: 220, height: 150, borderRadius: 12 },
  emptyImgBox: {
    width: 220,
    height: 150,
    borderRadius: 12,
    backgroundColor: "#eef3ff",
    alignItems: "center",
    justifyContent: "center",
  },

  details: { marginTop: 8, alignItems: "center" },
  name: { fontSize: 18, fontWeight: "700", marginBottom: 6 },
  location: { fontSize: 14, color: "#666", marginBottom: 10 },
  description: { fontSize: 14, color: "#2a2a2a", textAlign: "justify" },

  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: { width: "90%", height: "75%", borderRadius: 12 },
  closeButton: { position: "absolute", top: 40, right: 25 },
});

export default LihatWisataCustom;
