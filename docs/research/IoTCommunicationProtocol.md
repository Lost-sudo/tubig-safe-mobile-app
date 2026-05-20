# IoT Communication Protocol

## 1. Overview

The mobile application communicates with the ESP32-based IoT sensor device using an HTTP polling model over a direct Wi-Fi connection. The ESP32 operates in Access Point (AP) mode, creating a dedicated wireless network that the mobile device connects to. The mobile app then periodically requests sensor data from a predefined HTTP endpoint on the ESP32.

## 2. Network Topology

```
┌─────────────────┐         Wi-Fi AP         ┌──────────────────┐
│  Mobile Device  │◄──────────────────────────►│  ESP32 (Server)  │
│  (HTTP Client)  │    192.168.4.0/24          │  192.168.4.1     │
│  React Native   │                            │  HTTP Endpoint   │
│  Expo App       │                            │  GET /data       │
└─────────────────┘                            └──────────────────┘
```

- **ESP32**: Hosts a Wi-Fi access point with SSID `TubigSafe_AP` and serves sensor data at `http://192.168.4.1/data`
- **Mobile App**: Connects to the ESP32's Wi-Fi network and polls the HTTP endpoint at 3-second intervals

## 3. Connection Lifecycle

The connection lifecycle is managed entirely by the `useWiFi` custom hook (`hooks/useWiFi.ts`). It follows four distinct phases:

### Phase 1: Network Validation
Before any data request, the app validates the current network state using `expo-network`:
1. Check if the device has any active network connection (`Network.getNetworkStateAsync()`)
2. Verify the connection type is Wi-Fi (not cellular)
3. If validation fails, classify the issue as `no-wifi` or `wrong-network`

### Phase 2: Data Polling
Once validated, the app enters a polling loop:
1. Send an HTTP GET request to `http://192.168.4.1/data`
2. Expect a JSON response with content type `application/json`
3. Parse the JSON into a typed `SensorDataJSON` structure
4. Process and store the data (see Data Pipeline)
5. Wait 3 seconds, then repeat

### Phase 3: Active Monitoring
While polling succeeds:
- The connection status is set to `true` in the Zustand store
- The sensor reading is updated on each successful response
- The UI reflects the connected state with live data

### Phase 4: Disconnection
Polling is stopped when:
- The user explicitly toggles the connection off
- The component unmounts (cleanup in `useEffect` return)

On disconnection:
- The polling interval is cleared
- Connection status is set to `false`
- The UI returns to the disconnected state

## 4. HTTP Protocol Details

### Request

```
GET http://192.168.4.1/data
Accept: application/json
```

### Response (JSON)

```json
{
  "temperature": 27.5,
  "ph": 7.12,
  "tds": 315,
  "turbidity": 4.8
}
```

| Field | Type | Range | Description |
|-------|------|-------|-------------|
| `temperature` | number | -10 – 100 | Water temperature in Celsius |
| `ph` | number | 0 – 14 | pH level |
| `tds` | number | 0 – 2000 | Total Dissolved Solids in ppm |
| `turbidity` | number | 0 – 100 | Turbidity in NTU |

### Polling Interval

The default polling interval is **3000 milliseconds** (3 seconds), defined as `POLL_INTERVAL` in `useWiFi.ts`. This provides near-real-time updates while keeping the Wi-Fi radio utilization moderate for mobile battery conservation.

## 5. Error Handling Strategy

Errors are handled at multiple levels:

| Error Scenario | Detection Method | User Feedback |
|----------------|-----------------|---------------|
| No Wi-Fi connection | `expo-network` API | "No network connection" + prompt to enable Wi-Fi |
| Cellular data active | Network type check | "Switch to the sensor's Wi-Fi network" |
| ESP32 powered off | HTTP timeout/refusal | "Sensor not responding" + connection instructions |
| ESP32 not serving data | HTTP error status | Console warning + connection status update |
| Malformed JSON | JSON parse error | Reading neglected, poll continues on next cycle |

The `connectionIssue` state variable provides a three-valued discriminator (`no-wifi`, `wrong-network`, `sensor-unreachable`) that the UI uses to render context-specific help content.

## 6. Connection State Machine

```
                     ┌─────────────────────────────────────┐
                     │         APP LAUNCHED                 │
                     └──────────┬──────────────────────────┘
                                │
                     ┌──────────▼──────────┐
                     │   CHECK NETWORK     │
                     │  (expo-network)     │
                     └──────────┬──────────┘
                                │
              ┌─────────────────┼─────────────────┐
              │                 │                 │
    ┌─────────▼───────┐ ┌──────▼───────┐ ┌───────▼────────┐
    │   NO WIFI       │ │ WRONG NET    │ │  WIFI OK       │
    │  (no-wifi)      │ │(wrong-network)│ │                │
    └─────────┬───────┘ └──────┬───────┘ └───────┬────────┘
              │                │                 │
              └────────────────┼─────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │  START POLLING      │
                    │  GET /data every 3s │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
    ┌─────────▼───────┐ ┌─────▼──────┐ ┌──────▼─────────┐
    │ HTTP SUCCESS    │ │ HTTP ERROR │ │ USER STOPS     │
    │ Update reading  │ │ Retry next │ │ Clear interval  │
    │ Set connected   │ │ cycle      │ │ Set disconnected│
    └─────────────────┘ └────────────┘ └─────────────────┘
```

## 7. Security Considerations

- The ESP32 operates as an open or WPA2-secured access point (password: `12345678`)
- Communication occurs over plain HTTP (no TLS), which is acceptable for a local-only network
- No authentication tokens are exchanged; access is controlled by network proximity
- The app uses cleartext traffic (`usesCleartextTraffic: true` in Android manifest for local HTTP)
- The polling endpoint is read-only (`GET`); no write operations are performed

## 8. Key Implementation: useWiFi Hook

The `useWiFi` hook encapsulates all communication logic:

```typescript
// Core API exposed by the hook
{
  startPolling,     // Begin the 3-second polling loop
  stopPolling,      // Stop polling and disconnect
  toggleConnection, // Toggle between start/stop
  isPolling,        // Boolean: is the timer active?
  isConnected,      // Boolean: last poll succeeded?
  error,            // String | null: current error message
  connectionIssue,  // ConnectionIssue enum for UI branching
  checkNetwork      // Async validation function
}
```

The hook manages its own polling interval using `useRef` for the timer, preventing stale closures and ensuring clean cleanup on unmount. A `pollingRef` flag prevents concurrent polls from stacking.

## 9. Platform-Specific Notes

- **Android**: The manifest includes `ACCESS_FINE_LOCATION` permission (required for Wi-Fi scanning on Android 10+) and `usesCleartextTraffic: true` for local HTTP
- **iOS**: Local network access requires the appropriate entitlement; the ESP32's AP must be within range
- **Cross-Platform**: `expo-network` abstracts platform differences for network state detection
