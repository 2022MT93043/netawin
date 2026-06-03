import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Phone, ShieldCheck, ArrowLeft } from 'lucide-react-native';
import api from '../../services/api';
import { useAuthStore } from '../../store/auth.store';

export default function OTPScreen({ navigation }: any) {
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const { setAuth } = useAuthStore();

  useEffect(() => {
    let interval: any;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timer]);

  const handleRequestOTP = async () => {
    if (!mobile || mobile.length < 10) {
      Alert.alert('Invalid Number', 'Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsLoading(true);
    try {
      // Endpoint from HLD/Prompt 33
      await api.post('/auth/otp/request', { mobile });
      setIsOtpSent(true);
      setTimer(60);
      Alert.alert('OTP Sent', `A verification code has been sent to ${mobile}`);
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to send OTP. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length < 4) {
      Alert.alert('Invalid OTP', 'Please enter the verification code sent to your phone.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.post('/auth/otp/verify', { mobile, code: otp });
      const { token, user } = res.data.data;
      
      // Persist token and user in zustand + SecureStore
      await setAuth(token, user);
      // Navigation state will update automatically if App.tsx listens to useAuthStore
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Invalid or expired OTP.';
      Alert.alert('Verification Failed', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-slate-900"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-6">
        <TouchableOpacity 
          onPress={() => isOtpSent ? setIsOtpSent(false) : navigation.goBack()}
          className="mt-12 mb-8"
        >
          <ArrowLeft color="#94a3b8" size={24} />
        </TouchableOpacity>

        <View className="items-center mb-10">
          <View className="w-20 h-20 bg-primary-500/20 rounded-full items-center justify-center mb-4">
            {isOtpSent ? (
              <ShieldCheck color="#3b82f6" size={40} />
            ) : (
              <Phone color="#3b82f6" size={40} />
            )}
          </View>
          <Text className="text-3xl font-bold text-white text-center">
            {isOtpSent ? 'Verify OTP' : 'Mobile Login'}
          </Text>
          <Text className="text-slate-400 mt-2 text-center px-4">
            {isOtpSent 
              ? `We've sent a 6-digit code to ${mobile}` 
              : 'Enter your registered mobile number to receive a secure login code.'}
          </Text>
        </View>

        <View className="space-y-4">
          <TextInput
            className="bg-slate-800 text-white p-4 rounded-xl text-lg border border-slate-700 focus:border-primary-500"
            placeholder={isOtpSent ? "Enter 6-digit code" : "Mobile Number"}
            placeholderTextColor="#64748b"
            keyboardType="number-pad"
            value={isOtpSent ? otp : mobile}
            onChangeText={isOtpSent ? setOtp : setMobile}
            maxLength={isOtpSent ? 6 : 10}
            editable={!isLoading}
          />

          <TouchableOpacity
            className={`p-4 rounded-xl flex-row justify-center items-center ${isLoading ? 'bg-primary-500/50' : 'bg-primary-500'}`}
            onPress={isOtpSent ? handleVerifyOTP : handleRequestOTP}
            disabled={isLoading}
          >
            {isLoading && <ActivityIndicator color="white" className="mr-3" />}
            <Text className="text-white font-bold text-lg">
              {isOtpSent ? 'Verify & Continue' : 'Get OTP'}
            </Text>
          </TouchableOpacity>

          {isOtpSent && (
            <View className="flex-row justify-center mt-4">
              <Text className="text-slate-400">Didn't receive the code? </Text>
              {timer > 0 ? (
                <Text className="text-primary-400 font-bold">
                  Resend in {timer}s
                </Text>
              ) : (
                <TouchableOpacity onPress={handleRequestOTP} disabled={isLoading}>
                  <Text className="text-primary-500 font-bold underline">
                    Resend Now
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}