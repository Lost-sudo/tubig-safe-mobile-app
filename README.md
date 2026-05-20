# Tubig Safe — Mobile Water Quality Monitor

Tubig Safe is a React Native (Expo) mobile application that connects to an ESP32-based IoT sensor device over Wi-Fi to monitor water quality in real time. The app polls sensor data (temperature, pH, TDS, turbidity) from the ESP32's HTTP endpoint, classifies water safety status, and provides a modern dashboard for live readings, historical logs, and system configuration.

## Features

- **Real-time monitoring** — Live sensor dashboard with animated water quality orb
- **Direct IoT communication** — Polls ESP32 over local Wi-Fi AP at `192.168.4.1/data`
- **Water quality classification** — Threshold-based status (Safe / Warning / Danger)
- **Historical records** — SQLite-backed log with timeline view and pull-to-refresh
- **Dark mode** — Automatic theme switching via system preference
- **Guided sensing flow** — Step-by-step analysis wizard for each parameter
- **Offline-capable** — Local SQLite persistence for history without internet

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React Native 0.81.5 + Expo SDK 54 |
| Routing | Expo Router (file-based) |
| State | Zustand v5 |
| Database | expo-sqlite (SQLite with WAL mode) |
| Icons | Lucide React Native |
| Language | TypeScript |

## Project Structure

```
app/              — Screens and navigation (Expo Router)
components/       — Reusable UI (GlassCard, WaterOrb, WaveBackground)
hooks/            — useWiFi, useSensorData, useColorScheme
services/         — databaseService (SQLite CRUD)
store/            — useSensorStore (Zustand)
utils/            — dataMapper (JSON parsing + status classification)
constants/        — theme.ts (color palette, typography)
docs/             — Project documentation
```

## Getting Started

```bash
npm install
npx expo start
```

For native build instructions (required for BLE), see [Dev Build Guide](docs/DevBuildGuide.md).

## Research Documentation

Docs covering the app architecture and IoT communication protocol are in `docs/research/`:

| Document | Description |
|----------|-------------|
| [Abstract](docs/research/Abstract.md) | Research summary |
| [Introduction](docs/research/Introduction.md) | Problem context and objectives |
| [MobileAppArchitecture](docs/research/MobileAppArchitecture.md) | App structure, navigation, screens, state management |
| [IoTCommunicationProtocol](docs/research/IoTCommunicationProtocol.md) | WiFi polling, connection lifecycle, error handling |
| [DataPipeline](docs/research/DataPipeline.md) | End-to-end fetch → map → store → render flow |
| [Conclusion](docs/research/Conclusion.md) | Summary, limitations, future work |
