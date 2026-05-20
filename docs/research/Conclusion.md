# Conclusion and Future Work

## 1. Summary

This paper presented the architecture and implementation of Tubig Safe, a React Native mobile application for real-time water quality monitoring over a direct Wi-Fi connection to an ESP32 IoT sensor device. The key contributions are:

1. **A modular mobile application architecture** built with Expo Router, Zustand, and expo-sqlite that separates concerns across screens, components, hooks, services, and utilities.

2. **A polling-based IoT communication protocol** that establishes a reliable data channel between the mobile app and ESP32 via a dedicated Wi-Fi access point. The protocol includes comprehensive network validation, structured error classification, and a lifecycle-managed polling loop.

3. **An end-to-end data pipeline** that fetches raw sensor JSON, applies a threshold-based classification algorithm to determine water safety status, and persists readings both in-memory (Zustand for UI reactivity) and on-disk (SQLite for offline access and history).

4. **A connection state machine** with four distinct states and three error classifications that provides clear, context-aware user feedback when the communication link is disrupted.

## 2. Limitations

- **Polling-based communication**: The 3-second polling interval introduces inherent latency. Real-time applications requiring sub-second response times would benefit from WebSocket or Server-Sent Events (SSE).

- **Single-device topology**: The current implementation supports one mobile device per ESP32. Multi-user or multi-sensor scenarios would require a more complex network architecture.

- **No cloud synchronization**: Data is stored locally only. There is no remote backup, multi-device sync, or remote monitoring capability.

- **Local network only**: Both devices must be within Wi-Fi range of each other. Remote monitoring over the internet is not supported.

## 3. Future Work

### 3.1 Communication Enhancements
- **WebSocket support**: Replace HTTP polling with persistent WebSocket connections for true real-time updates with lower latency and reduced network overhead.
- **Bluetooth Low Energy (BLE) fallback**: Implement BLE as an alternative transport for scenarios where Wi-Fi is unavailable or power consumption is a concern.
- **Multi-device mesh**: Extend the protocol to support multiple mobile clients simultaneously and multiple ESP32 sensor nodes.

### 3.2 Mobile App Enhancements
- **Push notifications**: Implement local and remote push notifications for critical water quality alerts when the app is in the background.
- **Advanced charting**: Replace placeholder chart components with interactive time-series visualizations using Victory Native or react-native-chart-kit.
- **Data export**: Add CSV and PDF report generation for sharing water quality logs.
- **Offline data sync**: Implement a synchronization mechanism that buffers readings while disconnected and uploads them when connectivity is restored.

### 3.3 Extended Capabilities
- **Predictive analytics**: Integrate machine learning models to predict water quality trends and detect anomalies before thresholds are breached.
- **GIS water source mapping**: Add geolocation tagging to readings and visualize water sources on a map.
- **Multi-language support**: Internationalize the application for broader accessibility in non-English-speaking regions.
