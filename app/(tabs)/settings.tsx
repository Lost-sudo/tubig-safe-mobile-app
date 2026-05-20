import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { ScrollView, StyleSheet, View, Switch, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/ui/GlassCard';
import { WaveBackground } from '@/components/ui/WaveBackground';
import { Bell, Cpu, ChevronDown, ChevronRight, HelpCircle, Wifi } from 'lucide-react-native';
import { ESP32_SSID, ESP32_IP } from '@/hooks/useWiFi';

export default function SettingsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const [helpExpanded, setHelpExpanded] = React.useState(false);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: Colors[colorScheme].background }]}>
      <WaveBackground />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>Settings</ThemedText>
        </View>

        <SettingsGroup title="System">
          <SettingsItem icon={<Wifi size={20} color={Colors[colorScheme].waterPrimary} />} label="Wi-Fi Network" value={ESP32_SSID} />
          <SettingsItem icon={<Cpu size={20} color={Colors[colorScheme].waterPrimary} />} label="Sensor IP" value={ESP32_IP} />
          <SettingsItem icon={<Bell size={20} color={Colors[colorScheme].warning} />} label="Push Notifications" hasSwitch defaultValue={true} isLast />
        </SettingsGroup>

        <SettingsGroup title="Help Center">
          <TouchableOpacity onPress={() => setHelpExpanded(!helpExpanded)} activeOpacity={0.7}>
            <View style={styles.item}>
              <View style={styles.itemLeft}>
                <View style={styles.itemIcon}><HelpCircle size={20} color={Colors[colorScheme].text} /></View>
                <ThemedText>How to Use Tubig Safe</ThemedText>
              </View>
              {helpExpanded ? (
                <ChevronDown size={20} color={Colors[colorScheme].textSecondary} />
              ) : (
                <ChevronRight size={20} color={Colors[colorScheme].textSecondary} />
              )}
            </View>
          </TouchableOpacity>
          {helpExpanded && (
            <View style={styles.helpContent}>
              <ThemedText style={styles.helpHeading}>Connecting the Sensor</ThemedText>
              <ThemedText style={styles.helpText}>
                1. Ensure the Tubig Safe sensor device is powered on.{'\n'}
                2. Go to your Wi-Fi settings and connect to the network: <ThemedText type="defaultSemiBold">{ESP32_SSID}</ThemedText>.{'\n'}
                3. Return to the app and tap the Wi-Fi button on the dashboard to connect.{'\n'}
                4. Once connected, live sensor readings will appear.
              </ThemedText>

              <ThemedText style={styles.helpHeading}>Reading Water Quality</ThemedText>
              <ThemedText style={styles.helpText}>
                The dashboard displays four key parameters:{'\n'}
                • <ThemedText type="defaultSemiBold">Temperature</ThemedText> — optimal range is 20–30 °C{'\n'}
                • <ThemedText type="defaultSemiBold">pH Level</ThemedText> — safe range is 6.5–8.5{'\n'}
                • <ThemedText type="defaultSemiBold">TDS</ThemedText> — should be below 500 ppm{'\n'}
                • <ThemedText type="defaultSemiBold">Turbidity</ThemedText> — should be below 5 NTU
              </ThemedText>

              <ThemedText style={styles.helpHeading}>Understanding the Results</ThemedText>
              <ThemedText style={styles.helpText}>
                The water orb color shows the overall quality:{'\n'}
                • <ThemedText style={{ color: Colors[colorScheme].success }}>Green</ThemedText> — Safe (all parameters within ideal range){'\n'}
                • <ThemedText style={{ color: Colors[colorScheme].warning }}>Yellow</ThemedText> — Warning (some parameters are off){'\n'}
                • <ThemedText style={{ color: Colors[colorScheme].danger }}>Red</ThemedText> — Danger (parameters at extreme levels)
              </ThemedText>

              <ThemedText style={styles.helpHeading}>Saving & Exporting Data</ThemedText>
              <ThemedText style={styles.helpText}>
                • Tap the save button on the dashboard to store the current reading.{'\n'}
                • Go to the History tab to view past readings.{'\n'}
                • Use the download button in History to export all data as a CSV file.
              </ThemedText>
            </View>
          )}
        </SettingsGroup>

        <View style={styles.footer}>
          <ThemedText style={styles.version}>Tubig-Safe v1.0.0</ThemedText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <ThemedText style={styles.groupTitle}>{title}</ThemedText>
      <GlassCard style={styles.groupCard}>
        {children}
      </GlassCard>
    </View>
  );
}

function SettingsItem({ icon, label, value, hasSwitch, defaultValue, isLast }: { icon: React.ReactNode; label: string; value?: string; hasSwitch?: boolean; defaultValue?: boolean; isLast?: boolean }) {
  return (
    <View style={[styles.item, !isLast && { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' }]}>
      <View style={styles.itemLeft}>
        <View style={styles.itemIcon}>{icon}</View>
        <ThemedText>{label}</ThemedText>
      </View>
      <View style={styles.itemRight}>
        {value && <ThemedText style={styles.itemValue}>{value}</ThemedText>}
        {hasSwitch ? (
          <Switch value={defaultValue} />
        ) : null}
      </View>
    </View>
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
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },

  helpContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 16,
  },
  helpHeading: {
    fontSize: 15,
    fontWeight: '700',
    opacity: 0.8,
  },
  helpText: {
    fontSize: 14,
    opacity: 0.65,
    lineHeight: 22,
  },
  group: {
    marginBottom: 24,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: '700',
    opacity: 0.4,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginLeft: 4,
    letterSpacing: 1,
  },
  groupCard: {
    padding: 0,
    overflow: 'hidden',
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemValue: {
    fontSize: 14,
    opacity: 0.5,
  },
  footer: {
    marginTop: 20,
    alignItems: 'center',
  },
  version: {
    fontSize: 12,
    opacity: 0.3,
  },
});