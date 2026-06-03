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
import { agentApi } from '../../services/api';

export const AgentsScreen = () => {
  const { data: agents, isLoading, error, refetch } = useQuery({
    queryKey: ['agents'],
    queryFn: () => agentApi.list({ limit: 50 }).then((res) => res.data.data?.items || []),
  });

  const renderAgent = ({ item }: any) => {
    const statusStyle = (styles as any)[`status${item.status}`];
    return (
      <TouchableOpacity style={styles.agentCard}>
        <View style={styles.agentHeader}>
          <Text style={styles.agentName}>{item.name}</Text>
          <Text style={[styles.statusBadge, statusStyle]}>
            {item.status}
          </Text>
        </View>
        {item.email && <Text style={styles.agentEmail}>✉️ {item.email}</Text>}
        {item.phone && <Text style={styles.agentPhone}>📱 {item.phone}</Text>}
        <View style={styles.agentFooter}>
          <Text style={styles.checkInCount}>Check-ins: {item.checkInCount || 0}</Text>
          {item.lastLocationUpdate && (
            <Text style={styles.lastUpdate}>
              Last update: {new Date(item.lastLocationUpdate).toLocaleString()}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Agents</Text>
        <Text style={styles.headerDesc}>Monitor agent activity and check-ins</Text>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#1a73e8" />
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Failed to load agents</Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.retryBtn}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={agents}
          renderItem={renderAgent}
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
  agentCard: {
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
  agentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  agentName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    fontSize: 10,
    fontWeight: '600',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  statusACTIVE: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  statusINACTIVE: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
  },
  statusON_LEAVE: {
    backgroundColor: '#fff3cd',
    color: '#856404',
  },
  agentEmail: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  agentPhone: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  agentFooter: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 8,
    marginTop: 8,
  },
  checkInCount: {
    fontSize: 12,
    color: '#1a73e8',
    fontWeight: '500',
    marginBottom: 4,
  },
  lastUpdate: {
    fontSize: 11,
    color: '#999',
  },
});
