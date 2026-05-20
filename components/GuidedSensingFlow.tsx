import React, { useState } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, Image } from 'react-native';
import { ThemedText } from './themed-text';
import { GlassCard } from './ui/GlassCard';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Droplets, Thermometer, Activity, Waves, CheckCircle2, ArrowRight, X } from 'lucide-react-native';
import { SensorReading } from '@/store/useSensorStore';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: () => void;
  currentReading: SensorReading | null;
}

const STEPS = [
  {
    id: 'ph',
    title: 'pH Level',
    icon: <Droplets size={32} color="#3B82F6" />,
    instruction: 'Dip the pH sensor into the water sample. Wait for the reading to stabilize.',
    unit: 'pH',
    key: 'ph',
  },
  {
    id: 'temp',
    title: 'Temperature',
    icon: <Thermometer size={32} color="#EF4444" />,
    instruction: 'Ensure the temperature probe is submerged. This helps calibrate other sensors.',
    unit: '°C',
    key: 'temperature',
  },
  {
    id: 'tds',
    title: 'TDS (Solids)',
    icon: <Activity size={32} color="#F59E0B" />,
    instruction: 'Place the TDS sensor in the water. This measures dissolved minerals.',
    unit: 'ppm',
    key: 'tds',
  },
  {
    id: 'turbidity',
    title: 'Turbidity',
    icon: <Waves size={32} color="#10B981" />,
    instruction: 'Finally, measure the water clarity with the turbidity sensor.',
    unit: 'NTU',
    key: 'turbidity',
  },
];

export const GuidedSensingFlow = ({ visible, onClose, onSave, currentReading }: Props) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completed, setCompleted] = useState(false);
  const colorScheme = useColorScheme() ?? 'light';

  const currentStep = STEPS[currentStepIndex];

  const handleNext = () => {
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      onSave();
      setCompleted(true);
    }
  };

  const handleFinish = () => {
    setCompleted(false);
    setCurrentStepIndex(0);
    onClose();
  };

  const handleClose = () => {
    setCurrentStepIndex(0);
    setCompleted(false);
    onClose();
  };

  if (completed) {
    return (
      <Modal visible={visible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.contentCard} intensity={40}>
             <View style={styles.successContainer}>
                <Image 
                  source={require('@/assets/images/icon.png')} 
                  style={styles.successLogo}
                  resizeMode="contain"
                />
                <CheckCircle2 size={32} color={Colors[colorScheme].success} style={styles.successCheck} />
                <ThemedText type="subtitle" style={styles.successTitle}>Analysis Complete!</ThemedText>
                <ThemedText style={styles.successDescription}>
                  All parameters have been successfully measured and recorded.
                </ThemedText>
                
                <TouchableOpacity style={styles.finishBtn} onPress={handleFinish}>
                  <ThemedText style={styles.finishBtnText}>Back to Dashboard</ThemedText>
                </TouchableOpacity>
             </View>
          </GlassCard>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <GlassCard style={styles.contentCard} intensity={40}>
          <View style={styles.header}>
            <View>
              <ThemedText style={styles.stepIndicator}>STEP {currentStepIndex + 1} OF {STEPS.length}</ThemedText>
              <ThemedText type="subtitle" style={styles.title}>{currentStep.title}</ThemedText>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <X size={24} color={Colors[colorScheme].text} />
            </TouchableOpacity>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${((currentStepIndex + 1) / STEPS.length) * 100}%`, backgroundColor: Colors[colorScheme].waterPrimary }
                ]} 
              />
            </View>
          </View>

          <View style={styles.body}>
            <View style={styles.iconContainer}>
              {currentStep.icon}
            </View>
            
            <ThemedText style={styles.instruction}>
              {currentStep.instruction}
            </ThemedText>

            <View style={styles.valueDisplay}>
              <ThemedText style={styles.currentValue}>
                {currentReading ? (currentReading as any)[currentStep.key].toFixed(currentStep.id === 'tds' ? 0 : 2) : '--.-'}
              </ThemedText>
              <ThemedText style={styles.unit}>{currentStep.unit}</ThemedText>
            </View>

            <View style={styles.statusIndicator}>
              <View style={[styles.pulse, { backgroundColor: Colors[colorScheme].success }]} />
              <ThemedText style={styles.statusText}>Live sensing...</ThemedText>
            </View>
          </View>

          <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
            <ThemedText style={styles.nextBtnText}>
              {currentStepIndex === STEPS.length - 1 ? 'Finish Test' : 'Next Step'}
            </ThemedText>
            <ArrowRight size={20} color="#FFF" />
          </TouchableOpacity>
        </GlassCard>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  contentCard: {
    width: '100%',
    maxWidth: 400,
    padding: 24,
    borderRadius: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  stepIndicator: {
    fontSize: 12,
    fontWeight: '700',
    opacity: 0.5,
    letterSpacing: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 4,
  },
  progressContainer: {
    marginBottom: 30,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  body: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  instruction: {
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 24,
    opacity: 0.7,
    marginBottom: 30,
  },
  valueDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 20,
  },
  currentValue: {
    fontSize: 64,
    fontWeight: '900',
    lineHeight: 70,
  },
  unit: {
    fontSize: 20,
    fontWeight: '600',
    opacity: 0.5,
    marginLeft: 8,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.6,
  },
  nextBtn: {
    backgroundColor: '#0EA5E9',
    flexDirection: 'row',
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  nextBtnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  successLogo: {
    width: 100,
    height: 100,
    borderRadius: 24,
    marginBottom: -15,
  },
  successCheck: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 2,
  },
  successTitle: {
    marginTop: 20,
    fontSize: 28,
    fontWeight: '800',
  },
  successDescription: {
    textAlign: 'center',
    opacity: 0.6,
    marginTop: 12,
    marginBottom: 32,
    lineHeight: 22,
  },
  finishBtn: {
    backgroundColor: '#0EA5E9',
    width: '100%',
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  finishBtnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  }
});
