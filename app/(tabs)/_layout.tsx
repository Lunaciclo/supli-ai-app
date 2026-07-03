import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../constants/theme';
import Svg, { Path, Rect, Polyline, Circle, Line } from 'react-native-svg';

function HomeIcon({ color }: { color: string }) {
  return (
    <Svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <Path d="M3 10.5L12 3L21 10.5V20H15V15H9V20H3Z" fill={color} />
    </Svg>
  );
}

function ProgressIcon({ color }: { color: string }) {
  return (
    <Svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="13" width="4" height="8" rx="1.5" fill={color} />
      <Rect x="10" y="8" width="4" height="13" rx="1.5" fill={color} />
      <Rect x="17" y="11" width="4" height="10" rx="1.5" fill={color} />
      <Polyline points="3,12 9,6.5 15,9.5 21,4.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </Svg>
  );
}

function ScannerIcon({ color, focused }: { color: string, focused: boolean }) {
  return (
    <Svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <Rect x="5" y="5" width="14" height="14" rx="2" stroke={color} strokeWidth="1.5" />
      <Line x1="9" y1="5" x2="9" y2="19" stroke={color} strokeWidth="1.5" />
      <Line x1="5" y1="9" x2="9" y2="9" stroke={color} strokeWidth="1.5" />
      <Circle cx="16" cy="15" r="3" fill={focused ? '#EDF7F2' : '#F5F2EC'} stroke={color} strokeWidth="1.5" />
      <Line x1="18.1" y1="17.1" x2="20" y2="19" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </Svg>
  );
}

function ProfileIcon({ color }: { color: string }) {
  return (
    <Svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" fill={color} />
      <Path d="M4 20C4 16.7 7.6 14 12 14S20 16.7 20 20" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}

function TabIcon({
  name,
  focused,
}: {
  name: 'home' | 'progress' | 'scanner' | 'profile';
  focused: boolean;
}) {
  const color = focused ? theme.accent : '#C0BDB8';
  return (
    <View style={[styles.iconWrap, focused && styles.iconActive]}>
      {name === 'home' && <HomeIcon color={color} />}
      {name === 'progress' && <ProgressIcon color={color} />}
      {name === 'scanner' && <ScannerIcon color={color} focused={focused} />}
      {name === 'profile' && <ProfileIcon color={color} />}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: true,
        tabBarLabelStyle: styles.label,
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: '#C0BDB8',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="home" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="progresso"
        options={{
          title: 'Progresso',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="progress" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="scanner"
        options={{
          title: 'Scanner',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="scanner" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="profile" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: theme.white,
    borderTopWidth: 1,
    borderTopColor: '#E8E3DA',
    height: Platform.OS === 'ios' ? 84 : 64,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    paddingTop: 8,
    elevation: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
  },
  label: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 10,
    marginTop: 3,
    letterSpacing: 0.1,
  },
  iconWrap: {
    width: 40,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  iconActive: {
    backgroundColor: '#EDF7F2',
  },
});
