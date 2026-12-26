import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { View, Platform, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeScreen            from './src/screens/HomeScreen';
import JournalScreen         from './src/screens/JournalScreen';
import HabitsScreen          from './src/screens/HabitsScreen';
import CoachScreen           from './src/screens/CoachScreen';
import InsightsScreen        from './src/screens/InsightsScreen';
import SettingsScreen        from './src/screens/SettingsScreen';
import AchievementsScreen    from './src/screens/AchievementsScreen';
import LockScreen            from './src/screens/LockScreen';
import MorningIntentionScreen from './src/screens/MorningIntentionScreen';
import SecurityScreen        from './src/screens/SecurityScreen';

import { colors } from './src/theme';
import { isLockEnabled } from './src/utils/lock';

const Tab   = createBottomTabNavigator();
const Stack = createStackNavigator();

const TABS = [
  { name: 'Home',     component: HomeScreen,     icon: 'home',                iconOut: 'home-outline' },
  { name: 'Journal',  component: JournalScreen,  icon: 'journal',             iconOut: 'journal-outline' },
  { name: 'Habits',   component: HabitsScreen,   icon: 'checkmark-circle',    iconOut: 'checkmark-circle-outline' },
  { name: 'Coach',    component: CoachScreen,    icon: 'chatbubble-ellipses', iconOut: 'chatbubble-ellipses-outline' },
  { name: 'Insights', component: InsightsScreen, icon: 'bar-chart',           iconOut: 'bar-chart-outline' },
  { name: 'Settings', component: SettingsScreen, icon: 'settings',            iconOut: 'settings-outline' },
];

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const tab = TABS.find(t => t.name === route.name);
        return {
          headerShown: false,
          tabBarIcon: ({ focused, color }) => (
            <View style={{ alignItems: 'center' }}>
              <Ionicons name={focused ? tab.icon : tab.iconOut} size={22} color={color} />
              {focused && <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.gold, marginTop: 3 }} />}
            </View>
          ),
          tabBarActiveTintColor:   colors.gold,
          tabBarInactiveTintColor: colors.t3,
          tabBarStyle: {
            backgroundColor: 'rgba(7,7,13,0.97)',
            borderTopColor:  colors.border,
            borderTopWidth:  1,
            paddingTop:      8,
            paddingBottom:   Platform.OS === 'ios' ? 20 : 10,
            height:          Platform.OS === 'ios' ? 80 : 65,
          },
          tabBarLabelStyle: { fontSize: 9, fontWeight: '600', letterSpacing: 0.3, marginTop: 2 },
        };
      }}
    >
      {TABS.map(tab => (
        <Tab.Screen key={tab.name} name={tab.name} component={tab.component} />
      ))}
    </Tab.Navigator>
  );
}

export default function App() {
  const [locked, setLocked]               = useState(false);
  const [showIntention, setShowIntention] = useState(false);
  const [showSecurity, setShowSecurity]   = useState(false);
  const [ready, setReady]                 = useState(false);

  useEffect(() => {
    (async () => {
      const lockEnabled = await isLockEnabled();
      setLocked(lockEnabled);
      setReady(true);

      // Show morning intention popup between 5am-10am if not set today
      const h = new Date().getHours();
      if (h >= 5 && h < 10) {
        const today = new Date().toISOString().split('T')[0];
        const raw   = await import('@react-native-async-storage/async-storage')
          .then(m => m.default.getItem('lumina_intentions_v1'));
        const all   = raw ? JSON.parse(raw) : [];
        const hasToday = all.some(e => e.date === today);
        if (!hasToday) setTimeout(() => setShowIntention(true), 1500);
      }
    })();
  }, []);

  if (!ready) return null;

  if (locked) {
    return (
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor={colors.void} />
        <LockScreen onUnlock={() => setLocked(false)} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor={colors.void} />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Main"         component={Tabs} />
          <Stack.Screen name="Achievements" component={AchievementsScreen}
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen name="Security"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          >
            {() => <SecurityScreen onClose={() => {}} />}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>

      {/* Morning Intention Modal */}
      <Modal visible={showIntention} animationType="slide" presentationStyle="pageSheet">
        <MorningIntentionScreen onClose={() => setShowIntention(false)} />
      </Modal>

    </SafeAreaProvider>
  );
}
