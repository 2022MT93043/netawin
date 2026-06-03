import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useAuthStore } from '../../store/auth.store';
import { Button, Input, Card } from '../../components';

export const OTPScreen = ({ navigation }: any) => {
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const { requestOTP, verifyOTP, isLoading } = useAuthStore();

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (countdown > 0) {
      interval = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [countdown]);

  const handleRequestOTP = async () => {
    if (!mobile || mobile.length < 10) {
      Alert.alert('Error', 'Please enter a valid mobile number');
      return;
    }

    try {
      await requestOTP(mobile);
      setOtpSent(true);
      setCountdown(300);
      Alert.alert('Success', 'OTP sent to your mobile number');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to send OTP');
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length < 4) {
      Alert.alert('Error', 'Please enter a valid OTP');
      return;
    }

    try {
      await verifyOTP(mobile, otp);
    } catch (error: any) {
      Alert.alert('Verification Failed', error.response?.data?.message || 'Invalid OTP. Please try again.');
    }
  };

  const formatCountdown = () => {
    const minutes = Math.floor(countdown / 60);
    const seconds = countdown % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Go back button">
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>OTP Verification</Text>
        <Text style={styles.subtitle}>Enter your mobile number and one-time code</Text>
      </View>

      <Card style={styles.form}>
        <Input
          label="Mobile Number"
          placeholder="Enter 10-digit mobile number"
          value={mobile}
          onChangeText={setMobile}
          keyboardType="phone-pad"
          maxLength={10}
          editable={!otpSent && !isLoading}
        />

        {!otpSent ? (
          <Button
            title="Request OTP"
            onPress={handleRequestOTP}
            loading={isLoading}
            disabled={isLoading || otpSent}
          />
        ) : (
          <>
            <Input
              label="Enter OTP"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChangeText={setOtp}
              keyboardType="number-pad"
              maxLength={6}
              editable={!isLoading}
            />
            <Text style={styles.helperText}>
              {countdown > 0 ? `Resend OTP in ${formatCountdown()}` : 'OTP expired. Request a new one.'}
            </Text>
            <Button
              title="Verify OTP"
              onPress={handleVerifyOTP}
              loading={isLoading}
              disabled={isLoading || countdown === 0}
            />
            {countdown === 0 && (
              <TouchableOpacity onPress={() => {
                setOtpSent(false);
                setOtp('');
              }} style={styles.resendLink} accessibilityRole="button" accessibilityLabel="Request new OTP button">
                <Text style={styles.resendText}>Request OTP again</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </Card>

      <View style={styles.footer}>
        <Text style={styles.footerText}>We'll send you a 6-digit code via SMS</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    marginBottom: 30,
    marginTop: 20,
  },
  backButton: {
    fontSize: 14,
    color: '#1a73e8',
    marginBottom: 16,
    fontWeight: '500',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  form: {
    padding: 24,
  },
  helperText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 10,
  },
  resendLink: {
    alignItems: 'center',
    marginTop: 16,
  },
  resendText: {
    color: '#1a73e8',
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    marginTop: 30,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});

