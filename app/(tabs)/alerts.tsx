import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/ui/GlassCard';
import { WaveBackground } from '@/components/ui/WaveBackground';
import { AlertTriangle, CheckCircle, Info, Trash2 } from 'lucide-react-native';

export default function AlertsScreen() {
  const colorScheme = useColorScheme() ?? 'light';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: Colors[colorScheme].background }]}>
      <WaveBackground />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>Alerts</ThemedText>
          <GlassCard style={styles.clearBtn}>
            <Trash2 size={18} color={Colors[colorScheme].text} />
          </GlassCard>
        </View>

        <AlertItem 
          type="danger" 
          title="Critical pH Level" 
          message="pH level dropped to 5.8. Water is currently acidic and unsafe." 
          time="10 mins ago" 
        />
        <AlertItem 
          type="warning" 
          title="High TDS Detected" 
          message="TDS level reached 450 ppm. Consider checking the filter soon." 
          time="2 hours ago" 
        />
        <AlertItem 
          type="success" 
          title="System Calibrated" 
          message="Sensor calibration was successful. Readings are now accurate." 
          time="Yesterday" 
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function AlertItem({ type, title, message, time }: { type: 'danger' | 'warning' | 'success'; title: string; message: string; time: string }) {
  const colorScheme = useColorScheme() ?? 'light';
  
  const getIcon = () => {
    switch (type) {
      case 'danger': return <AlertTriangle size={24} color={Colors[colorScheme].danger} />;
      case 'warning': return <Info size={24} color={Colors[colorScheme].warning} />;
      case 'success': return <CheckCircle size={24} color={Colors[colorScheme].success} />;
    }
  };

  const getBorderColor = () => {
    return Colors[colorScheme][type] + '40';
  };

  return (
    <GlassCard style={[styles.alertItem, { borderLeftColor: Colors[colorScheme][type], borderLeftWidth: 4 }]}>
      <View style={styles.alertHeader}>
        <View style={styles.iconContainer}>{getIcon()}</View>
        <View style={styles.alertTitleRow}>
          <ThemedText type="defaultSemiBold">{title}</ThemedText>
          <ThemedText style={styles.alertTime}>{time}</ThemedText>
        </View>
      </View>
      <ThemedText style={styles.alertMessage}>{message}</ThemedText>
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
  clearBtn: {
    padding: 10,
    borderRadius: 14,
  },
  alertItem: {
    marginBottom: 16,
    padding: 16,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTitleRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alertTime: {
    fontSize: 10,
    opacity: 0.4,
  },
  alertMessage: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
});