import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuthStore } from '../store/auth.store';
import { ActivityIndicator, View } from 'react-native';

// Auth Screens
import { LoginScreen } from '../screens/auth/LoginScreen';
import { OTPScreen } from '../screens/auth/OTPScreen';

// Dashboard Screens
import { HomeScreen } from '../screens/dashboard/HomeScreen';
import { ContentScreen } from '../screens/content/ContentScreen';
import { VotersScreen } from '../screens/voters/VotersScreen';
import { AgentsScreen } from '../screens/agents/AgentsScreen';
import { ElectionDayScreen } from '../screens/election-day/ElectionDayScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Stack Navigator
const AuthNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#fff' },
      }}
    >
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ animationEnabled: false }}
      />
      <Stack.Screen
        name="OTP"
        component={OTPScreen}
        options={{ animationEnabled: true }}
      />
    </Stack.Navigator>
  );
};

// App Tab Navigator
const AppTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: '#1a73e8',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#e0e0e0',
          paddingBottom: 8,
        },
        headerStyle: {
          backgroundColor: '#1a73e8',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: 'Dashboard',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>🏠</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Content"
        component={ContentScreen}
        options={{
          title: 'Content Approval',
          tabBarLabel: 'Content',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>📄</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Voters"
        component={VotersScreen}
        options={{
          title: 'Voters',
          tabBarLabel: 'Voters',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>👥</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Agents"
        component={AgentsScreen}
        options={{
          title: 'Agents',
          tabBarLabel: 'Agents',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>👤</Text>
          ),
        }}
      />
      <Tab.Screen
        name="ElectionDay"
        component={ElectionDayScreen}
        options={{
          title: 'Election Day',
          tabBarLabel: 'Election',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>🗳️</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Main App Navigator
export const AppNavigator = () => {
  const { isAuthenticated, isLoading, restoreToken, user } = useAuthStore();

  React.useEffect(() => {
    const bootstrap = async () => {
      await restoreToken();
    };
    bootstrap();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1a73e8" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated && user ? <AppTabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

// Helper for Text component
import { Text } from 'react-native';
