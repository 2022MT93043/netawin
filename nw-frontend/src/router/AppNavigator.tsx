import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, FileText, Users, Map } from 'lucide-react-native';

// Placeholders for screens
const HomeScreen = () => <></>;
const ContentScreen = () => <></>;
const VotersScreen = () => <></>;
const ElectionDayScreen = () => <></>;

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <Tab.Navigator screenOptions={{ tabBarActiveTintColor: '#3b82f6' }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: ({ color }) => <Home color={color} size={20} /> }} />
      <Tab.Screen name="Content" component={ContentScreen} options={{ tabBarIcon: ({ color }) => <FileText color={color} size={20} /> }} />
      <Tab.Screen name="Voters" component={VotersScreen} options={{ tabBarIcon: ({ color }) => <Users color={color} size={20} /> }} />
      <Tab.Screen name="Election" component={ElectionDayScreen} options={{ tabBarIcon: ({ color }) => <Map color={color} size={20} /> }} />
    </Tab.Navigator>
  );
}