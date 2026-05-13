# BLE Communication Protocol Specification

## 1. Introduction
This document defines the communication protocol between the Tubig-Safe ESP32 hardware and the Mobile Application. The system uses Bluetooth Low Energy (BLE) to ensure reliable, offline-first data monitoring and synchronization.

---

## 2. Hardware/Software Stack

### ESP32 (Hardware/Server)
- **Framework**: Arduino / ESP-IDF
- **Core Library**: `BLEDevice.h`, `BLEServer.h`, `BLEUtils.h`, `BLE2902.h` (for notifications).

### Mobile App (Software/Client)
- **Framework**: React Native / Expo
- **Library**: `react-native-ble-plx`
- **Config Plugin**: `expo-dev-client` (required for native modules)
- **State Management**: `Zustand` (for handling real-time data flow)

---

## 3. BLE Configuration (GATT Profile)

The ESP32 will operate as a **Peripheral/Server**, hosting a custom GATT service.

### 3.1 Service UUID
- **UUID**: `4fafc201-1fb5-459e-8fcc-c5c9c331914b`

### 3.2 Characteristics

| Name | UUID | Type | Description |
| :--- | :--- | :--- | :--- |
| **Real-time Data** | `beb5483e-36e1-4688-b7f5-ea07361b26a8` | **NOTIFY** | Pushes sensor data packets every 3-5s. |
| **Calibration/Control** | `8b191697-996d-43a2-a255-a931483e054f` | **WRITE** | Receives calibration commands from the app. |
| **Sync Buffer** | `cba1d46e-de44-448d-8331-54cc612948e0` | **READ** | Used to retrieve offline historical data (if implemented). |

---

## 4. Data Packet Structure

Data is transmitted as a minified JSON string to minimize packet size and parsing overhead.

### 4.1 Real-time Broadcast (ESP32 -> App)
**Format:**
```json
{
  "t": 24.52,
  "p": 7.15,
  "d": 320,
  "u": 0.85,
  "s": 1,
  "b": 85
}
```
**Keys:**
- `t`: Water Temperature (°C)
- `p`: pH Level (0.0 - 14.0)
- `d`: TDS (Total Dissolved Solids in ppm)
- `u`: Turbidity (NTU)
- `s`: Safety Status (1: Safe, 2: Warning, 3: Danger)
- `b`: Battery Level (%)

---

## 5. Offline & Sync Logic

### 5.1 Connection Flow
1. **Advertising**: ESP32 advertises its name as `TubigSafe-XXXX`.
2. **Detection**: App scans for the specific Service UUID.
3. **Handshake**: App connects and subscribes to the **Real-time Data Characteristic**.
4. **Offline Mode**: If the app is disconnected, it logs the "Last Seen" timestamp. Upon reconnection, it resumes real-time updates.

### 5.2 Offline Data Sync (Future Implementation)
If the ESP32 is equipped with an SD card or uses its SPIFFS/LittleFS, it can store readings while the app is away.
- The App reads the `Sync Buffer` characteristic to fetch missed logs.
- Data is transmitted in chunks of 512 bytes (MTU size permitting).

---

## 6. Required Dependencies (Mobile)

To implement this, run the following commands in the `mobile/` directory:

```bash
# Core BLE library
npx expo install react-native-ble-plx

# Config plugin for native modules (Required for BLE on Expo)
npx expo install expo-dev-client

# State management
npm install zustand
```

---

## 7. App Configuration (`app.json`)

To enable Bluetooth on Android and iOS, the following permissions must be included:

```json
{
  "expo": {
    "plugins": [
      [
        "react-native-ble-plx",
        {
          "isBackgroundEnabled": true,
          "modes": ["peripheral", "central"],
          "bluetoothAlwaysPermission": "Allow Tubig-Safe to use Bluetooth to connect to your water sensor."
        }
      ]
    ],
    "android": {
      "permissions": [
        "BLUETOOTH",
        "BLUETOOTH_ADMIN",
        "BLUETOOTH_SCAN",
        "BLUETOOTH_ADVERTISE",
        "BLUETOOTH_CONNECT",
        "ACCESS_FINE_LOCATION"
      ]
    }
  }
}
```
