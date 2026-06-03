import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  FlatList,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { voterApi } from '../../services/api';

export const VotersScreen = () => {
  const { data: voters, isLoading, error, refetch } = useQuery({
    queryKey: ['voters'],
    queryFn: () => voterApi.list({ limit: 50 }).then((res) => res.data.data?.items || []),
  });

  const renderVoter = ({ item }: any) => {
    const supportStyle = (styles as any)[`support${item.supportStatus}`];
    return (
      <TouchableOpacity style={styles.voterCard}>
        <View style={styles.voterHeader}>
          <Text style={styles.voterName}>{item.name}</Text>
          <Text style={[styles.supportBadge, supportStyle]}>
            {item.supportStatus}
          </Text>
        </View>
        {item.phone && <Text style={styles.voterPhone}>📱 {item.phone}</Text>}
        {item.boothNumber && <Text style={styles.voterBooths}>🗳️ Booth: {item.boothNumber}</Text>}
        <Text style={styles.lastContact}>
          Last contact: {item.lastContactAt ? new Date(item.lastContactAt).toLocaleDateString() : 'Never'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Voters</Text>
        <Text style={styles.headerDesc}>Track voter interactions and support</Text>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#1a73e8" />
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Failed to load voters</Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.retryBtn}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={voters}
          renderItem={renderVoter}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          scrollEnabled={false}
        />
      )}
    </View>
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: '#1a73e8',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
  },
  voterCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  voterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  voterName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  supportBadge: {
    fontSize: 10,
    fontWeight: '600',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  supportUNKNOWN: {
    backgroundColor: '#f3f3f3',
    color: '#666',
  },
  supportSUPPORTER: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  supportSTRONG_SUPPORTER: {
    backgroundColor: '#c3e6cb',
    color: '#0c5221',
  },
  supportNEUTRAL: {
    backgroundColor: '#fff3cd',
    color: '#856404',
  },
  supportOPPOSED: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
  },
  voterPhone: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  voterBooths: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  lastContact: {
    fontSize: 11,
    color: '#999',
  },
});
