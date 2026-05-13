import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { ScrollView, StyleSheet, View, StatusBar, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/ui/GlassCard';
import { WaterOrb } from '@/components/ui/WaterOrb';
import { WaveBackground } from '@/components/ui/WaveBackground';
import { Droplets, Thermometer, Activity, Waves, Bluetooth } from 'lucide-react-native';
import { useSensorData } from '@/hooks/useSensorData';
import { useBLE } from '@/hooks/useBLE';

export default function DashboardScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';

  const { currentReading, isConnected, lastUpdate } = useSensorData();
  const { scanAndConnect, disconnect } = useBLE();

  const handleBluetoothPress = () => {
    if (isConnected) {
      disconnect();
    } else {
      scanAndConnect();
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: Colors[colorScheme].background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <WaveBackground />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <ThemedText type="subtitle" style={styles.greeting}>Hello,</ThemedText>
            <ThemedText type="title" style={styles.title}>Water Safe</ThemedText>
          </View>
          <TouchableOpacity onPress={handleBluetoothPress}>
            <GlassCard style={[styles.notificationBtn, isConnected ? { borderColor: Colors[colorScheme].success + '80', borderWidth: 1 } : undefined]} intensity={20}>
              <Bluetooth size={20} color={isConnected ? Colors[colorScheme].success : Colors[colorScheme].text} />
            </GlassCard>
          </TouchableOpacity>
        </View>

        {!isConnected ? (
          <View style={styles.emptyStateContainer}>
            <View style={styles.orbContainer}>
              <WaterOrb level={0.2} status="warning" />
              <View style={styles.orbOverlay}>
                <Bluetooth size={48} color={Colors[colorScheme].text} style={{ opacity: 0.2, marginBottom: 10 }} />
                <ThemedText style={styles.statusLabel}>OFFLINE</ThemedText>
              </View>
            </View>
            
            <GlassCard style={styles.connectPromptCard} intensity={40}>
              <ThemedText type="subtitle" style={styles.promptTitle}>No Device Connected</ThemedText>
              <ThemedText style={styles.promptDescription}>
                Connect to your Tubig-Safe sensor node to start monitoring water quality in real-time.
              </ThemedText>
              <TouchableOpacity style={styles.startBtn} onPress={scanAndConnect}>
                <ThemedText style={styles.startBtnText}>Start Detecting</ThemedText>
              </TouchableOpacity>
            </GlassCard>
          </View>
        ) : (
          <>
            <View style={styles.orbContainer}>
              <WaterOrb 
                level={currentReading ? 0.4 + (currentReading.ph / 14) * 0.4 : 0.3} 
                status={currentReading?.status || 'warning'} 
              />
              <View style={styles.orbOverlay}>
                <ThemedText style={styles.statusLabel}>{currentReading?.status.toUpperCase() || 'CALCULATING'}</ThemedText>
                <ThemedText style={styles.percentageText}>{currentReading ? '94%' : '--%'}</ThemedText>
                <ThemedText style={styles.qualitySubtext}>
                  Quality: {currentReading?.status || 'Estimating...'}
                </ThemedText>
              </View>
            </View>

            <View style={styles.grid}>
              <SensorCard 
                title="Temperature" 
                value={currentReading?.temperature.toFixed(1) || '--.-'} 
                unit="°C" 
                status="Active" 
                icon={<Thermometer size={20} color={Colors[colorScheme].waterPrimary} />}
              />
              <SensorCard 
                title="pH Level" 
                value={currentReading?.ph.toFixed(1) || '--.-'} 
                unit="pH" 
                status="Active" 
                icon={<Droplets size={20} color={Colors[colorScheme].secondary} />}
              />
              <SensorCard 
                title="TDS" 
                value={currentReading?.tds.toString() || '---'} 
                unit="ppm" 
                status="Active" 
                icon={<Activity size={20} color={Colors[colorScheme].warning} />}
              />
              <SensorCard 
                title="Turbidity" 
                value={currentReading?.turbidity.toFixed(2) || '--.-'} 
                unit="NTU" 
                status="Active" 
                icon={<Waves size={20} color={Colors[colorScheme].success} />}
              />
            </View>

            <GlassCard style={styles.syncCard}>
              <ThemedText style={{ fontSize: 12, opacity: 0.6 }}>
                Last synced: {lastUpdate ? new Date(lastUpdate).toLocaleTimeString() : 'Never'}
              </ThemedText>
              <View style={[styles.dot, { backgroundColor: Colors[colorScheme].success }]} />
              <ThemedText style={{ fontSize: 12, color: Colors[colorScheme].success }}>
                Connected
              </ThemedText>
            </GlassCard>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SensorCard({ title, value, unit, status, icon }: { title: string; value: string; unit: string; status: string; icon: React.ReactNode }) {
  const colorScheme = useColorScheme() ?? 'light';
  const isActive = status === 'Active';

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
      <View style={[styles.statusBadge, { backgroundColor: isActive ? Colors[colorScheme].success + '20' : Colors[colorScheme].danger + '20' }]}>
        <ThemedText style={[styles.status, { color: isActive ? Colors[colorScheme].success : Colors[colorScheme].danger }]}>{status}</ThemedText>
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
    paddingBottom: 40,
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
  },
  emptyStateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  connectPromptCard: {
    width: '100%',
    alignItems: 'center',
    padding: 24,
    marginTop: 20,
  },
  promptTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  promptDescription: {
    fontSize: 14,
    opacity: 0.6,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  startBtn: {
    backgroundColor: '#0EA5E9',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  startBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});