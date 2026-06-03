import React, { useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import * as Location from 'expo-location';
import { useMutation } from '@tanstack/react-query';
import { agentApi } from '../../services/api';
import { Button, Card, Input } from '../../components';

export const ElectionDayScreen = () => {
  const [currentLocation, setCurrentLocation] = useState<any>(null);
  const [checkInNote, setCheckInNote] = useState('');
  const [requesting, setRequesting] = useState(false);

  const { mutate: checkIn, isPending: isCheckingIn } = useMutation({
    mutationFn: (data: any) => agentApi.checkIn(data.latitude, data.longitude, data.address),
    onSuccess: () => {
      Alert.alert('Success', 'Check-in recorded successfully');
      setCheckInNote('');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to record check-in');
    },
  });

  const handleGetLocation = async () => {
    try {
      setRequesting(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required for check-in');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // Reverse geocode to get address
      const geocoded = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      const address = geocoded[0]
        ? `${geocoded[0].name}, ${geocoded[0].city}, ${geocoded[0].region}`
        : 'Location recorded';

      setCurrentLocation({
        latitude,
        longitude,
        address,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to get location. Please try again.');
    } finally {
      setRequesting(false);
    }
  };

  const handleCheckIn = () => {
    if (!currentLocation) {
      Alert.alert('Error', 'Please get your location first');
      return;
    }

    checkIn({
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
      address: currentLocation.address,
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Election Day</Text>
        <Text style={styles.headerDesc}>Record booth check-ins and updates</Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>📍 Check-in at Booth</Text>

        <View style={styles.locationCard}>
          {currentLocation ? (
            <>
              <Text style={styles.locationLabel}>Current Location</Text>
              <Text style={styles.locationAddress}>{currentLocation.address}</Text>
              <Text style={styles.coordinates}>
                Latitude: {currentLocation.latitude.toFixed(6)}
              </Text>
              <Text style={styles.coordinates}>
                Longitude: {currentLocation.longitude.toFixed(6)}
              </Text>
            </>
          ) : (
            <Text style={styles.noLocationText}>No location recorded yet</Text>
          )}
        </View>

        <Button
          title={currentLocation ? '📍 Update Location' : '📍 Get Location'}
          onPress={handleGetLocation}
          loading={requesting}
          disabled={requesting}
          style={styles.actionButton}
        />

        {currentLocation && (
          <>
            <Input
              label="Check-in Note (Optional)"
              placeholder="Add any booth observations..."
              value={checkInNote}
              onChangeText={setCheckInNote}
              multiline
              maxLength={200}
              editable={!isCheckingIn}
              style={styles.noteInput}
            />

            <Button
              title="Record Check-in"
              onPress={handleCheckIn}
              loading={isCheckingIn}
              disabled={isCheckingIn}
              style={styles.actionButton}
            />
          </>
        )}
      </Card>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>📊 Election Day Stats</Text>
        
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Total Check-ins Today</Text>
          <Text style={styles.statValue}>0</Text>
        </View>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Booths Visited</Text>
          <Text style={styles.statValue}>0</Text>
        </View>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Voter Feedback Recorded</Text>
          <Text style={styles.statValue}>0</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>ℹ️ Guidelines</Text>
        <Text style={styles.guideline}>
          • Check in at each polling booth you visit{'\n'}
          • Record any irregularities or observations{'\n'}
          • Keep updates brief and factual{'\n'}
          • Stay in constant communication with headquarters
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#1a73e8',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerDesc: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  locationCard: {
    backgroundColor: '#f9f9f9',
    borderLeftWidth: 3,
    borderLeftColor: '#1a73e8',
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
  },
  locationLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  coordinates: {
    fontSize: 11,
    color: '#666',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  noLocationText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 12,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  getLocationBtn: {
    backgroundColor: '#1a73e8',
  },
  checkInBtn: {
    backgroundColor: '#34a853',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  noteInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
    fontSize: 13,
    color: '#000',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  actionButton: {
    marginTop: 12,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  statLabel: {
    fontSize: 13,
    color: '#666',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a73e8',
  },
  guideline: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
  },
});
