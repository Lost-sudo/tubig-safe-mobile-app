import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { ScrollView, StyleSheet, View, SafeAreaView } from 'react-native';
import { GlassCard } from '@/components/ui/GlassCard';
import { WaveBackground } from '@/components/ui/WaveBackground';
import { Calendar, Filter, Download } from 'lucide-react-native';

export default function HistoryScreen() {
  const colorScheme = useColorScheme() ?? 'light';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: Colors[colorScheme].background }]}>
      <WaveBackground />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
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
              <ThemedText style={styles.dateText}>Oct 18 - Oct 24</ThemedText>
            </View>
          </View>
          <View style={styles.mockChart}>
             {/* Chart will go here */}
             <ThemedText style={{ opacity: 0.3 }}>[ Interactive Chart Placeholder ]</ThemedText>
          </View>
        </GlassCard>

        <ThemedText type="subtitle" style={styles.sectionTitle}>Recent Logs</ThemedText>
        
        <HistoryItem 
          date="Oct 24, 02:30 PM" 
          status="Safe" 
          ph="7.1" 
          temp="24.5°C" 
        />
        <HistoryItem 
          date="Oct 24, 10:15 AM" 
          status="Warning" 
          ph="6.2" 
          temp="25.1°C" 
        />
        <HistoryItem 
          date="Oct 23, 04:45 PM" 
          status="Safe" 
          ph="7.3" 
          temp="23.8°C" 
        />
        <HistoryItem 
          date="Oct 23, 11:00 AM" 
          status="Safe" 
          ph="7.2" 
          temp="24.0°C" 
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function HistoryItem({ date, status, ph, temp }: { date: string; status: string; ph: string; temp: string }) {
  const colorScheme = useColorScheme() ?? 'light';
  const isSafe = status === 'Safe';

  return (
    <GlassCard style={styles.historyItem}>
      <View style={styles.historyInfo}>
        <ThemedText style={styles.historyDate}>{date}</ThemedText>
        <View style={styles.historyMetrics}>
          <ThemedText style={styles.metric}>pH: <ThemedText type="defaultSemiBold">{ph}</ThemedText></ThemedText>
          <ThemedText style={styles.metric}>Temp: <ThemedText type="defaultSemiBold">{temp}</ThemedText></ThemedText>
        </View>
      </View>
      <View style={[styles.statusBadge, { backgroundColor: isSafe ? Colors[colorScheme].success + '20' : Colors[colorScheme].warning + '20' }]}>
        <ThemedText style={[styles.statusText, { color: isSafe ? Colors[colorScheme].success : Colors[colorScheme].warning }]}>
          {status}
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