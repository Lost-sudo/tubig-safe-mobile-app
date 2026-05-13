import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { ScrollView, StyleSheet, View, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/ui/GlassCard';
import { WaveBackground } from '@/components/ui/WaveBackground';
import { Calendar, Filter, Download } from 'lucide-react-native';
import { useSensorData } from '@/hooks/useSensorData';

export default function HistoryScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const { historicalReadings, refreshHistory } = useSensorData();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshHistory();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: Colors[colorScheme].background }]}>
      <WaveBackground />
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>History</ThemedText>
          <View style={styles.headerActions}>
            <GlassCard style={styles.iconBtn}>
              <Filter size={20} color={Colors[colorScheme].text} />
            </GlassCard>
            <GlassCard style={styles.iconBtn}>
              <Download size={20} color={Colors[colorScheme].text} />
            </GlassCard>
          </View>
        </View>

        <GlassCard style={styles.chartPlaceholder}>
          <View style={styles.chartHeader}>
            <ThemedText type="defaultSemiBold">Weekly Overview</ThemedText>
            <View style={styles.dateSelector}>
              <Calendar size={14} color={Colors[colorScheme].textSecondary} />
              <ThemedText style={styles.dateText}>Real-time History</ThemedText>
            </View>
          </View>
          <View style={styles.mockChart}>
             <ThemedText style={{ opacity: 0.3 }}>[ Interactive Chart Placeholder ]</ThemedText>
          </View>
        </GlassCard>

        <ThemedText type="subtitle" style={styles.sectionTitle}>Recent Logs</ThemedText>
        
        {historicalReadings.length > 0 ? (
          historicalReadings.map((item, index) => (
            <HistoryItem 
              key={`${item.timestamp}-${index}`}
              date={new Date(item.timestamp).toLocaleString()} 
              status={item.status} 
              ph={item.ph.toFixed(1)} 
              temp={item.temperature.toFixed(1) + '°C'} 
            />
          ))
        ) : (
          <GlassCard style={{ padding: 40, alignItems: 'center' }}>
            <ThemedText style={{ opacity: 0.4 }}>No logs found yet.</ThemedText>
          </GlassCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function HistoryItem({ date, status, ph, temp }: { date: string; status: string; ph: string; temp: string }) {
  const colorScheme = useColorScheme() ?? 'light';
  const isSafe = status === 'safe';

  return (
    <GlassCard style={styles.historyItem}>
      <View style={styles.historyInfo}>
        <ThemedText style={styles.historyDate}>{date}</ThemedText>
        <View style={styles.historyMetrics}>
          <ThemedText style={styles.metric}>pH: <ThemedText type="defaultSemiBold">{ph}</ThemedText></ThemedText>
          <ThemedText style={styles.metric}>Temp: <ThemedText type="defaultSemiBold">{temp}</ThemedText></ThemedText>
        </View>
      </View>
      <View style={[styles.statusBadge, { backgroundColor: (Colors[colorScheme] as any)[status] + '20' }]}>
        <ThemedText style={[styles.statusText, { color: (Colors[colorScheme] as any)[status] || Colors[colorScheme].text }]}>
          {status.toUpperCase()}
        </ThemedText>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  iconBtn: {
    padding: 10,
    borderRadius: 14,
  },
  chartPlaceholder: {
    height: 220,
    marginBottom: 30,
    justifyContent: 'space-between',
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 12,
    opacity: 0.6,
  },
  mockChart: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    marginBottom: 16,
    opacity: 0.8,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    padding: 16,
  },
  historyInfo: {
    flex: 1,
  },
  historyDate: {
    fontSize: 12,
    opacity: 0.5,
    marginBottom: 4,
  },
  historyMetrics: {
    flexDirection: 'row',
    gap: 12,
  },
  metric: {
    fontSize: 14,
    opacity: 0.8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
});