import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { ScrollView, StyleSheet, View, SafeAreaView, StatusBar } from 'react-native';
import { GlassCard } from '@/components/ui/GlassCard';
import { WaterOrb } from '@/components/ui/WaterOrb';
import { WaveBackground } from '@/components/ui/WaveBackground';
import { Droplets, Thermometer, Activity, Waves, Bell } from 'lucide-react-native';

export default function DashboardScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: Colors[colorScheme].background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <WaveBackground />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <ThemedText type="subtitle" style={styles.greeting}>Good Afternoon,</ThemedText>
            <ThemedText type="title" style={styles.title}>System Status</ThemedText>
          </View>
          <GlassCard style={styles.notificationBtn} intensity={20}>
            <Bell size={20} color={Colors[colorScheme].text} />
          </GlassCard>
        </View>

        <View style={styles.orbContainer}>
          <WaterOrb level={0.82} status="safe" />
          <View style={styles.orbOverlay}>
            <ThemedText style={styles.statusLabel}>SAFE</ThemedText>
            <ThemedText style={styles.percentageText}>94%</ThemedText>
            <ThemedText style={styles.qualitySubtext}>Quality: Excellent</ThemedText>
          </View>
        </View>

        <View style={styles.grid}>
          <SensorCard 
            title="Temperature" 
            value="24.5" 
            unit="°C" 
            status="Safe" 
            icon={<Thermometer size={20} color={Colors[colorScheme].waterPrimary} />}
          />
          <SensorCard 
            title="pH Level" 
            value="7.2" 
            unit="pH" 
            status="Neutral" 
            icon={<Droplets size={20} color={Colors[colorScheme].secondary} />}
          />
          <SensorCard 
            title="TDS" 
            value="150" 
            unit="ppm" 
            status="Good" 
            icon={<Activity size={20} color={Colors[colorScheme].warning} />}
          />
          <SensorCard 
            title="Turbidity" 
            value="0.5" 
            unit="NTU" 
            status="Clear" 
            icon={<Waves size={20} color={Colors[colorScheme].success} />}
          />
        </View>

        <GlassCard style={styles.syncCard}>
          <ThemedText style={{ fontSize: 12, opacity: 0.6 }}>Last synced: Just now</ThemedText>
          <View style={styles.dot} />
          <ThemedText style={{ fontSize: 12, color: Colors[colorScheme].success }}>Connected</ThemedText>
        </GlassCard>
      </ScrollView>
    </SafeAreaView>
  );
}

function SensorCard({ title, value, unit, status, icon }: { title: string; value: string; unit: string; status: string; icon: React.ReactNode }) {
  const colorScheme = useColorScheme() ?? 'light';
  return (
    <GlassCard style={styles.card}>
      <View style={styles.cardHeader}>
        {icon}
        <ThemedText style={styles.cardTitle}>{title}</ThemedText>
      </View>
      <View style={styles.valueContainer}>
        <ThemedText type="defaultSemiBold" style={styles.value}>{value}</ThemedText>
        <ThemedText style={styles.unit}>{unit}</ThemedText>
      </View>
      <View style={[styles.statusBadge, { backgroundColor: Colors[colorScheme].success + '20' }]}>
        <ThemedText style={[styles.status, { color: Colors[colorScheme].success }]}>{status}</ThemedText>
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  greeting: {
    opacity: 0.6,
    fontSize: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  notificationBtn: {
    padding: 12,
    borderRadius: 16,
  },
  orbContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 40,
    position: 'relative',
  },
  orbOverlay: {
    position: 'absolute',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    opacity: 0.8,
    letterSpacing: 2,
  },
  percentageText: {
    fontSize: 48,
    fontWeight: '900',
  },
  qualitySubtext: {
    fontSize: 14,
    opacity: 0.6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  card: {
    width: '48%',
    padding: 16,
    marginBottom: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.6,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  value: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  unit: {
    marginLeft: 4,
    fontSize: 12,
    opacity: 0.6,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  status: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  syncCard: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22C55E',
  },
});