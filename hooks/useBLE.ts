import { useState, useEffect } from 'react';
import { PermissionsAndroid, Platform, Alert } from 'react-native';
import { BleManager, Device } from 'react-native-ble-plx';
import { useSensorStore } from '@/store/useSensorStore';
import { mapBLEToSensorReading, BLEPacket } from '@/utils/dataMapper';
import { useSQLiteContext } from 'expo-sqlite';
import { saveReading } from '@/services/databaseService';
import { Buffer } from 'buffer';

// Safely instantiate BleManager to prevent crashes in Expo Go
let manager: BleManager | null = null;
try {
  manager = new BleManager();
} catch (e) {
  console.warn('BLE Manager could not be initialized. This is expected if you are running in Expo Go. BLE features require a Development Build.');
}

const SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
const DATA_CHAR_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';

export const useBLE = () => {
  const [device, setDevice] = useState<Device | null>(null);
  const addReading = useSensorStore((state) => state.addReading);
  const setConnectionStatus = useSensorStore((state) => state.setConnectionStatus);
  const db = useSQLiteContext();

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      const apiLevel = Platform.Version;
      if (apiLevel < 31) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        const result = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);

        return (
          result['android.permission.BLUETOOTH_SCAN'] === PermissionsAndroid.RESULTS.GRANTED &&
          result['android.permission.BLUETOOTH_CONNECT'] === PermissionsAndroid.RESULTS.GRANTED &&
          result['android.permission.ACCESS_FINE_LOCATION'] === PermissionsAndroid.RESULTS.GRANTED
        );
      }
    }
    return true;
  };

  const scanAndConnect = async () => {
    if (!manager) {
      Alert.alert('Error', 'BLE Manager not initialized');
      return;
    }

    // Always stop existing scan before starting a new one
    manager.stopDeviceScan();

    const state = await manager.state();
    console.log('Bluetooth State:', state);
    
    if (state !== 'PoweredOn') {
      Alert.alert(
        'Bluetooth Required',
        'Please turn on Bluetooth to start detecting water quality sensors.',
        [{ text: 'OK' }]
      );
      return;
    }

    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      Alert.alert(
        'Permissions Needed',
        'Tubig-Safe needs Bluetooth and Location permissions to scan for nearby sensors. Please enable them in Settings.',
        [{ text: 'OK' }]
      );
      return;
    }

    console.log('Starting device scan...');
    manager.startDeviceScan([SERVICE_UUID], null, (error, scannedDevice) => {
      if (error) {
        console.error('Scan error detail:', error);
        // Special case: if error code is "Location Services Disabled"
        const message = error.message.includes('Location services') 
          ? 'Please turn on Location (GPS) in your phone settings to scan for sensors.'
          : 'Could not start scanning. Error: ' + error.message;

        Alert.alert('Scan Failed', message, [{ text: 'OK' }]);
        manager?.stopDeviceScan();
        return;
      }

      if (scannedDevice) {
        console.log('Device found:', scannedDevice.name || scannedDevice.id);
        manager?.stopDeviceScan();
        connectToDevice(scannedDevice);
      }
    });
  };

  const connectToDevice = async (targetDevice: Device) => {
    try {
      const connectedDevice = await targetDevice.connect();
      setDevice(connectedDevice);
      setConnectionStatus(true);
      await connectedDevice.discoverAllServicesAndCharacteristics();
      startStreamingData(connectedDevice);
    } catch (e) {
      console.error('Connection failed', e);
      setConnectionStatus(false);
    }
  };

  const startStreamingData = (connectedDevice: Device) => {
    connectedDevice.monitorCharacteristicForService(
      SERVICE_UUID,
      DATA_CHAR_UUID,
      async (error, characteristic) => {
        if (error) {
          console.error('Monitor error:', error);
          if (error.errorCode === 2) { // Device disconnected
             setConnectionStatus(false);
             setDevice(null);
          }
          return;
        }
        
        if (characteristic?.value) {
          const rawData = Buffer.from(characteristic.value, 'base64').toString();
          try {
            const json: BLEPacket = JSON.parse(rawData);
            const reading = mapBLEToSensorReading(json);
            
            // Save to Local SQLite DB for offline history
            // We pass the mapped string status to match the database schema
            await saveReading(db, { 
              ...json, 
              s: reading.status 
            });
            
            // Update Global State for UI reactivity
            addReading(reading);
          } catch (e) {
            console.error('Data parsing failed', e);
          }
        }
      }
    );
  };

  const disconnect = async () => {
    if (device) {
      await device.cancelConnection();
      setDevice(null);
      setConnectionStatus(false);
    }
  };

  return {
    scanAndConnect,
    disconnect,
    device,
  };
};
