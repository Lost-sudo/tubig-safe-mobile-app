import { create } from 'zustand';

export type WaterStatus = 'safe' | 'warning' | 'danger';

export interface SensorReading {
  temperature: number;
  ph: number;
  tds: number;
  turbidity: number;
  status: WaterStatus;
  timestamp: string;
}

interface SensorState {
  currentReading: SensorReading | null;
  historicalReadings: SensorReading[];
  isConnected: boolean;
  lastUpdate: string | null;
  
  setCurrentReading: (reading: SensorReading) => void;
  setHistoricalReadings: (readings: SensorReading[]) => void;
  setConnectionStatus: (status: boolean) => void;
  addReading: (reading: SensorReading) => void;
}

export const useSensorStore = create<SensorState>((set) => ({
  currentReading: null,
  historicalReadings: [],
  isConnected: false,
  lastUpdate: null,
  
  setCurrentReading: (reading) => set({ 
    currentReading: reading,
    lastUpdate: new Date().toISOString()
  }),
  
  setHistoricalReadings: (readings) => set({ historicalReadings: readings }),
  
  setConnectionStatus: (status) => set({ isConnected: status }),
  
  addReading: (reading) => set((state) => ({
    currentReading: reading,
    lastUpdate: new Date().toISOString(),
    historicalReadings: [reading, ...state.historicalReadings].slice(0, 50)
  })),
}));
