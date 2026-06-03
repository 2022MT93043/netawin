import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../../services/api';
import { useAuthStore } from '../../store/auth.store';
import { Header, Card, Button } from '../../components';

export const HomeScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = React.useState(false);

  const { data: metrics, isLoading, error, refetch } = useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: () => analyticsApi.getDashboardMetrics().then((res) => res.data.data),
  });

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const renderStatCard = (title: string, value: string | number, color: string) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Header
        title={`Welcome, ${user?.name || 'User'}!`}
        subtitle={new Date().toLocaleDateString()}
      />

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1a73e8" />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Unable to load metrics</Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.metricsContainer}>
            {renderStatCard('Content Published', metrics?.contentPublished || 0, '#1a73e8')}
            {renderStatCard('Total Reach', metrics?.totalReach || 0, '#34a853')}
            {renderStatCard('Active Agents', metrics?.agentsActive || 0, '#fbbc04')}
            {renderStatCard(
              'Engagement Rate',
              `${(metrics?.engagementRate || 0).toFixed(1)}%`,
              '#ea4335'
            )}
          </View>

          <View style={styles.quickActionsContainer}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            
            <Card style={styles.actionCard}>
              <Text style={styles.actionIcon}>📄</Text>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Content Approval</Text>
                <Text style={styles.actionDesc}>Pending approvals</Text>
              </View>
              <Button title="Open" onPress={() => navigation.navigate('Content')} style={styles.actionButtonInline} />
            </Card>

            <Card style={styles.actionCard}>
              <Text style={styles.actionIcon}>👥</Text>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Voters</Text>
                <Text style={styles.actionDesc}>Track supporter data</Text>
              </View>
              <Button title="Open" onPress={() => navigation.navigate('Voters')} variant="secondary" style={styles.actionButtonInline} />
            </Card>

            <Card style={styles.actionCard}>
              <Text style={styles.actionIcon}>👤</Text>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Agents</Text>
                <Text style={styles.actionDesc}>Monitor agent activity</Text>
              </View>
              <Button title="Open" onPress={() => navigation.navigate('Agents')} variant="secondary" style={styles.actionButtonInline} />
            </Card>

            <Card style={styles.actionCard}>
              <Text style={styles.actionIcon}>🗳️</Text>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Election Day</Text>
                <Text style={styles.actionDesc}>Polling booth updates</Text>
              </View>
              <Button title="Open" onPress={() => navigation.navigate('ElectionDay')} variant="secondary" style={styles.actionButtonInline} />
            </Card>
          </View>
        </>
      )}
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
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#1a73e8',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  metricsContainer: {
    padding: 16,
    gap: 12,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statTitle: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  quickActionsContainer: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  actionIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  actionContent: {
    flex: 1,
  },
  actionButtonInline: {
    minWidth: 90,
    paddingHorizontal: 12,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  actionDesc: {
    fontSize: 12,
    color: '#999',
  },
  actionArrow: {
    fontSize: 20,
    color: '#ddd',
  },
});
