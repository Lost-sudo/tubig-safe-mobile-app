import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { ScrollView, StyleSheet, View, RefreshControl, TouchableOpacity, Alert, Modal, Pressable, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/ui/GlassCard';
import { WaveBackground } from '@/components/ui/WaveBackground';
import { Filter, Download, X, Thermometer, Droplets, Activity, Waves } from 'lucide-react-native';
import { useSensorData } from '@/hooks/useSensorData';
import { SensorReading } from '@/store/useSensorStore';
import { calculateWaterQualityPercentage, getQualityLabel } from '@/utils/dataMapper';
import * as FileSystem from 'expo-file-system/legacy';

export default function HistoryScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const { historicalReadings, refreshHistory } = useSensorData();
  const [refreshing, setRefreshing] = React.useState(false);
  const [selectedReading, setSelectedReading] = React.useState<SensorReading | null>(null);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshHistory();
    setRefreshing(false);
  };

  const handleDownload = async () => {
    if (historicalReadings.length === 0) {
      Alert.alert('No Data', 'No sensor readings to export.');
      return;
    }

    const headers = 'Timestamp,Temperature (°C),pH,TDS (ppm),Turbidity (NTU),Status\n';
    const rows = historicalReadings
      .map(
        (r) =>
          `${r.timestamp},${r.temperature},${r.ph},${r.tds},${r.turbidity},${r.status}`
      )
      .join('\n');
    const csv = headers + rows;

    const fileUri = FileSystem.documentDirectory + 'tubig-safe-readings.csv';
    await FileSystem.writeAsStringAsync(fileUri, csv, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    await Share.share(
      { message: csv, title: 'Tubig Safe Readings' },
      { dialogTitle: 'Export Sensor Readings' }
    );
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
            <TouchableOpacity onPress={handleDownload}>
              <GlassCard style={styles.iconBtn}>
                <Download size={20} color={Colors[colorScheme].text} />
              </GlassCard>
            </TouchableOpacity>
          </View>
        </View>

        <ThemedText type="subtitle" style={styles.sectionTitle}>Recent Logs</ThemedText>
        
        {historicalReadings.length > 0 ? (
          historicalReadings.map((item, index) => (
            <TouchableOpacity key={`${item.timestamp}-${index}`} onPress={() => setSelectedReading(item)}>
              <HistoryItem 
                date={new Date(item.timestamp).toLocaleString()} 
                status={item.status} 
                ph={item.ph.toFixed(1)} 
                temp={item.temperature.toFixed(1) + '°C'} 
              />
            </TouchableOpacity>
          ))
        ) : (
          <GlassCard style={{ padding: 40, alignItems: 'center' }}>
            <ThemedText style={{ opacity: 0.4 }}>No logs found yet.</ThemedText>
          </GlassCard>
        )}
      </ScrollView>

      <Modal visible={selectedReading != null} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setSelectedReading(null)}>
          <Pressable style={[styles.modalCard, { backgroundColor: Colors[colorScheme].surface }]}>
            <View style={styles.modalHeader}>
              <ThemedText type="defaultSemiBold" style={styles.modalTitle}>Reading Details</ThemedText>
              <TouchableOpacity onPress={() => setSelectedReading(null)}>
                <X size={20} color={Colors[colorScheme].text} />
              </TouchableOpacity>
            </View>

            {selectedReading && (
              <>
                <View style={[styles.modalStatusBar, { backgroundColor: (Colors[colorScheme] as any)[selectedReading.status] + '20' }]}>
                  <View style={[styles.modalStatusDot, { backgroundColor: (Colors[colorScheme] as any)[selectedReading.status] }]} />
                  <View>
                    <ThemedText style={[styles.modalStatusLabel, { color: (Colors[colorScheme] as any)[selectedReading.status] }]}>
                      {getQualityLabel(calculateWaterQualityPercentage(selectedReading)).toUpperCase()}
                    </ThemedText>
                    <ThemedText style={styles.modalPercentage}>
                      {calculateWaterQualityPercentage(selectedReading)}% Quality
                    </ThemedText>
                  </View>
                </View>

                <View style={styles.modalBody}>
                  <DetailRow icon={<Thermometer size={18} color={Colors[colorScheme].waterPrimary} />}
                    label="Temperature" value={`${selectedReading.temperature.toFixed(1)} °C`} />
                  <DetailRow icon={<Droplets size={18} color={Colors[colorScheme].secondary} />}
                    label="pH Level" value={selectedReading.ph.toFixed(1)} />
                  <DetailRow icon={<Activity size={18} color={Colors[colorScheme].warning} />}
                    label="TDS" value={`${selectedReading.tds} ppm`} />
                  <DetailRow icon={<Waves size={18} color={Colors[colorScheme].danger} />}
                    label="Turbidity" value={`${selectedReading.turbidity.toFixed(1)} NTU`} />
                </View>

                <ThemedText style={styles.modalTimestamp}>
                  {new Date(selectedReading.timestamp).toLocaleString()}
                </ThemedText>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function DetailRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailLabel}>
        {icon}
        <ThemedText style={styles.detailLabelText}>{label}</ThemedText>
      </View>
      <ThemedText type="defaultSemiBold">{value}</ThemedText>
    </View>
  );
}

function HistoryItem({ date, status, ph, temp }: { date: string; status: string; ph: string; temp: string }) {
  const colorScheme = useColorScheme() ?? 'light';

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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
  },
  modalStatusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  modalStatusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  modalStatusLabel: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  modalPercentage: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 2,
  },
  modalBody: {
    gap: 4,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(128,128,128,0.15)',
  },
  detailLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailLabelText: {
    fontSize: 14,
    opacity: 0.7,
  },
  modalTimestamp: {
    fontSize: 12,
    opacity: 0.4,
    textAlign: 'center',
    marginTop: 4,
  },
});