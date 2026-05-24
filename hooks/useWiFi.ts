import { useState, useEffect, useRef } from 'react';
import * as Network from 'expo-network';
import { useSensorStore } from '@/store/useSensorStore';
import { mapWiFiToSensorReading, SensorDataJSON } from '@/utils/dataMapper';

export const ESP32_SSID = 'TubigSafe_AP';
export const ESP32_PASSWORD = '12345678';
export const ESP32_IP = '192.168.4.1';
const DATA_URL = `http://${ESP32_IP}/data`;
const POLL_INTERVAL = 3000;

export type ConnectionIssue = 'no-wifi' | 'wrong-network' | 'sensor-unreachable' | null;

export const useWiFi = () => {
  const [isPolling, setIsPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connectionIssue, setConnectionIssue] = useState<ConnectionIssue>(null);
  const setCurrentReading = useSensorStore((state) => state.setCurrentReading);
  const setConnectionStatus = useSensorStore((state) => state.setConnectionStatus);
  const isConnected = useSensorStore((state) => state.isConnected);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const checkNetwork = async (): Promise<boolean> => {
    try {
      const state = await Network.getNetworkStateAsync();
      const onWifi = state.type === Network.NetworkStateType.WIFI;

      if (!state.isConnected) {
        setConnectionIssue('no-wifi');
        setError('No network connection. Turn on Wi-Fi and connect to ' + ESP32_SSID);
        return false;
      }

      if (!onWifi) {
        setConnectionIssue('wrong-network');
        setError('You are on mobile data. Switch to the "' + ESP32_SSID + '" Wi-Fi network.');
        return false;
      }

      setConnectionIssue(null);
      setError(null);
      return true;
    } catch {
      setConnectionIssue('no-wifi');
      setError('Could not check network state.');
      return false;
    }
  };

  const pollingRef = useRef(false);

  const fetchData = async () => {
    const onWifi = await checkNetwork();
    if (!onWifi) return;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(DATA_URL, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const json: SensorDataJSON = await response.json();
      const reading = mapWiFiToSensorReading(json);

      setCurrentReading(reading);
      setConnectionStatus(true);
      setConnectionIssue(null);
      setError(null);
    } catch (err) {
      console.warn('WiFi Fetch Error:', err);
      setConnectionStatus(false);
      setConnectionIssue('sensor-unreachable');
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('Request timed out. Check that the IoT device is powered on and try again.');
      } else {
        setError('Sensor not responding. Make sure the IoT device is powered on and you are connected to "' + ESP32_SSID + '".');
      }
    } finally {
      clearTimeout(timeout);
    }
  };

  const startPolling = () => {
    if (timerRef.current) return;
    pollingRef.current = true;
    setIsPolling(true);
    fetchData();
    timerRef.current = setInterval(fetchData, POLL_INTERVAL);
  };

  const stopPolling = () => {
    pollingRef.current = false;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPolling(false);
    setConnectionStatus(false);
  };

  const toggleConnection = () => {
    if (isPolling) {
      stopPolling();
    } else {
      startPolling();
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  return {
    startPolling,
    stopPolling,
    toggleConnection,
    isPolling,
    isConnected,
    error,
    connectionIssue,
    checkNetwork
  };
};
