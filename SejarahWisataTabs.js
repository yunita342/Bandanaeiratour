import React, { useState } from 'react';
import { View, StyleSheet, useWindowDimensions, Text, TouchableOpacity } from 'react-native';
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

// Import UserChat yang sudah kamu buat
import UserChat from './User/UserChat';

const BAR_HEIGHT = 48;

const SejarahWisataTabs = () => {
  const navigation = useNavigation();
  const layout = useWindowDimensions();
  const [index, setIndex] = useState(0);

  const [routes] = useState([
    { key: 'obrolan', title: 'Chat Boot', icon: 'chatbubbles-outline' },
  ]);

  const renderScene = SceneMap({
    obrolan: UserChat,
  });

  const renderTabBar = (props) => (
    <View style={styles.tabBarWrap}>
      {/* ⬅️ Tombol Kembali */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={22} color="#fff" />
      </TouchableOpacity>

      <TabBar
        {...props}
        style={[styles.tabBar, { paddingLeft: 40 }]} // supaya label/tab tidak tertutup tombol
        indicatorStyle={{ backgroundColor: '#fff', height: 3, borderRadius: 2 }}
        renderLabel={({ route, focused }) => (
          <Text style={{ color: focused ? '#fff' : '#dbeafe', fontWeight: '700' }}>
            {route.title}
          </Text>
        )}
        renderIcon={({ route, focused }) => (
          <Ionicons
            name={route.icon}
            size={18}
            color={focused ? '#fff' : '#dbeafe'}
          />
        )}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        onIndexChange={setIndex}
        initialLayout={{ width: layout.width }}
        renderTabBar={renderTabBar}
      />
    </View>
  );
};

export default SejarahWisataTabs;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F6FF' },

  tabBarWrap: {
    height: BAR_HEIGHT,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
  },
  tabBar: {
    backgroundColor: '#2563eb',
    height: BAR_HEIGHT,
    elevation: 0,
  },

  backButton: {
    position: 'absolute',
    left: 10,
    zIndex: 10,
    height: BAR_HEIGHT,
    justifyContent: 'center',
  },
});
