import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { ScrollView, StyleSheet, View, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/ui/GlassCard';
import { WaveBackground } from '@/components/ui/WaveBackground';
import { User, Shield, Bell, Cpu, ChevronRight, HelpCircle, LogOut } from 'lucide-react-native';

export default function SettingsScreen() {
  const colorScheme = useColorScheme() ?? 'light';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: Colors[colorScheme].background }]}>
      <WaveBackground />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>Settings</ThemedText>
        </View>

        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <User size={36} color={Colors[colorScheme].waterPrimary} />
          </View>
          <View>
            <ThemedText type="defaultSemiBold" style={{ fontSize: 18 }}>John Doe</ThemedText>
            <ThemedText style={{ opacity: 0.5 }}>Premium Member</ThemedText>
          </View>
        </View>

        <SettingsGroup title="System">
          <SettingsItem icon={<Cpu size={20} color={Colors[colorScheme].waterPrimary} />} label="Device Connection" value="ESP32-Aqua" />
          <SettingsItem icon={<Shield size={20} color={Colors[colorScheme].secondary} />} label="Threshold Config" />
          <SettingsItem icon={<Bell size={20} color={Colors[colorScheme].warning} />} label="Push Notifications" hasSwitch defaultValue={true} />
        </SettingsGroup>

        <SettingsGroup title="Support">
          <SettingsItem icon={<HelpCircle size={20} color={Colors[colorScheme].text} />} label="Help Center" />
          <SettingsItem icon={<LogOut size={20} color={Colors[colorScheme].danger} />} label="Logout" isLast />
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
  const colorScheme = useColorScheme() ?? 'light';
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
        ) : (
          <ChevronRight size={20} color={Colors[colorScheme].textSecondary} />
        )}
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
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 32,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0, 116, 217, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 116, 217, 0.2)',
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