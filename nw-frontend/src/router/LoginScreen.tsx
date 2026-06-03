import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import api from '../../services/api';
import { useAuthStore } from '../../store/auth.store';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { setAuth } = useAuthStore();

  const handleLogin = async () => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token, user } = res.data.data;
      await setAuth(token, user);
    } catch (err) {
      console.error('Login failed', err);
    }
  };

  return (
    <View className="flex-1 justify-center p-6 bg-slate-900">
      <Text className="text-3xl font-bold text-white mb-8 text-center">NetaWin</Text>
      
      <TextInput
        className="bg-slate-800 text-white p-4 rounded-lg mb-4"
        placeholder="Email Address"
        placeholderTextColor="#94a3b8"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        className="bg-slate-800 text-white p-4 rounded-lg mb-6"
        placeholder="Password"
        placeholderTextColor="#94a3b8"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      
      <TouchableOpacity className="bg-primary-500 p-4 rounded-lg" onPress={handleLogin}>
        <Text className="text-white font-bold text-center">Sign In</Text>
      </TouchableOpacity>
    </View>
  );
}