import { useEffect, useCallback } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { useSensorStore } from '@/store/useSensorStore';
import { getReadings, ReadingRow } from '@/services/databaseService';

export const useSensorData = () => {
  const db = useSQLiteContext();
  const setHistoricalReadings = useSensorStore((state) => state.setHistoricalReadings);
  const historicalReadings = useSensorStore((state) => state.historicalReadings);
  const currentReading = useSensorStore((state) => state.currentReading);
  const isConnected = useSensorStore((state) => state.isConnected);
  const lastUpdate = useSensorStore((state) => state.lastUpdate);

  const fetchHistory = useCallback(async () => {
    try {
      const rows = await getReadings(db, 50);
      const mappedReadings = rows.map((row: ReadingRow) => ({
        temperature: row.temperature,
        ph: row.ph,
        tds: row.tds,
        turbidity: row.turbidity,
        status: row.status as any,
        timestamp: row.timestamp,
      }));
      setHistoricalReadings(mappedReadings);
    } catch (e) {
      console.error('Failed to fetch history:', e);
    }
  }, [db, setHistoricalReadings]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return {
    currentReading,
    historicalReadings,
    isConnected,
    lastUpdate,
    refreshHistory: fetchHistory,
  };
};
