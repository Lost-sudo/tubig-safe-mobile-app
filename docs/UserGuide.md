# Tubig Safe — User Guide

## Overview

Tubig Safe is a mobile application that monitors water quality in real time using an ESP32-based sensor device. The app connects to the sensor over Wi-Fi and displays four key water parameters — temperature, pH, Total Dissolved Solids (TDS), and turbidity — with an overall safety assessment.

---

## Getting Started

### Prerequisites
- A Tubig Safe sensor device (ESP32 with temperature, pH, TDS, and turbidity sensors)
- The Tubig Safe mobile app installed on your device
- Wi-Fi capability on your mobile device

### Connecting the Sensor

1. Power on the Tubig Safe sensor device.
2. Open your device's Wi-Fi settings and connect to the network named **TubigSafe_AP** with password **12345678**.
3. Open the Tubig Safe app.
4. On the **Dashboard** tab, tap the Wi-Fi button (top-right corner) to start monitoring.
5. Once connected, live sensor readings will appear automatically. The app polls the sensor every 3 seconds.

> **Note:** The app must be connected to the sensor's Wi-Fi network. If you see "No Wi-Fi," enable Wi-Fi on your device. If you see "Wrong Network," switch to the TubigSafe_AP network. If the sensor is unreachable, check that it is powered on and within range.

---

## Using the App

### Dashboard (Home Tab)

The Dashboard is the main screen of the app. It shows:

**Water Quality Orb** — A large animated orb in the center. Its color reflects overall water quality:
- **Green** — Safe
- **Yellow** — Warning
- **Red** — Danger
- **Gray** — No data / disconnected

The water level inside the orb rises with higher quality scores. The percentage below the orb is the calculated quality score (0–100%).

**Status Label** — Shows SAFE, WARNING, or DANGER based on the percentage score.

**Sensor Cards** — A 2x2 grid below the orb displays the individual readings:

| Parameter | Ideal Range |
|-----------|------------|
| Temperature | 20–30 °C |
| pH Level | 6.5–8.5 |
| TDS (Total Dissolved Solids) | < 500 ppm |
| Turbidity | < 5 NTU |

**Wi-Fi Button** (top-right) — Toggles the connection to the sensor. Tap to connect or disconnect.

**Guided Analysis Flow** — A step-by-step wizard that walks you through each sensor measurement (pH → Temperature → TDS → Turbidity). Tap "Start Guided Analysis Flow" on the dashboard to begin. Each step shows a live reading and instructions. On the final step, the reading is automatically saved.

**Save Button** — Saves the current reading to the local database for later review. Note: the save is handled automatically when completing the Guided Analysis Flow.

**Connection Info** — Shows the last synced time and a green "Connected" indicator when the sensor is active.

#### When Not Connected

When the app is not connected to the sensor, the dashboard shows:
- The SSID and password for the sensor network (`TubigSafe_AP` / `12345678`)
- A **Start Monitoring** button to begin polling
- Context-aware messages for connection issues (No Wi-Fi, Wrong Network, Sensor Offline)

### History (History Tab)

The History screen lists all saved sensor readings in reverse chronological order.

- Each entry shows the date/time, pH, temperature, and status badge.
- **Tap any entry** to view its full details in a modal window (all four parameters, quality percentage, status, and timestamp).
- **Download button** (top-right) — Exports all readings as a CSV file via your device's share sheet. You can email, message, or save the file to any app.
- **Filter button** (top-right, next to download) — For future use to filter readings.
- **Pull down** to refresh the list.

### Settings (Settings Tab)

The Settings screen contains two sections:

**System**
- **Wi-Fi Network** — Displays the sensor network name (`TubigSafe_AP`).
- **Sensor IP** — Displays the sensor IP address (`192.168.4.1`).
- **Push Notifications** — Toggle switch (UI placeholder for future use).

**Help Center**
- Expand the **"How to Use Tubig Safe"** section to read a quick guide on connecting the sensor, reading water quality parameters, understanding the results, and saving/exporting data — all within the app.

---

## Understanding the Results

### How Water Quality Is Calculated

The app evaluates four sensor parameters against defined thresholds:

| Parameter | Safe | Warning | Danger |
|-----------|------|---------|--------|
| Temperature | 20–30 °C | Slightly outside | — |
| pH | 6.5–8.5 | Between safe & extreme | < 5.0 or > 10.0 |
| TDS | < 500 ppm | 500–1000 ppm | > 1000 ppm |
| Turbidity | < 5 NTU | 5–20 NTU | > 20 NTU |

- **Safe** — All four parameters are within ideal range.
- **Danger** — Any one parameter reaches an extreme level (pH < 5.0 or > 10.0, TDS > 1000 ppm, or turbidity > 20 NTU).
- **Warning** — Everything else (some values off but not extreme).

### Quality Percentage

Each parameter is scored individually (0–1) based on how far it is from its ideal range. The four scores are averaged and multiplied by 100 to produce a percentage:

| Score Range | Label | Orb Color |
|-------------|-------|-----------|
| 80–100% | Safe | Green |
| 50–79% | Warning | Yellow |
| 0–49% | Danger | Red |

---

## Guided Analysis Flow

The Guided Analysis Flow is a step-by-step wizard that helps you systematically measure all water quality parameters:

1. Tap **"Start Guided Analysis Flow"** on the Dashboard.
2. The wizard steps through each parameter: **pH Level** → **Temperature** → **TDS (Solids)** → **Turbidity**.
3. For each step, follow the on-screen instruction (e.g., "Dip the pH sensor into the water sample").
4. Tap **"Next Step"** to advance. A progress bar shows your current position.
5. On the final step, tap **"Finish Test"** — the reading is automatically saved and a completion screen is shown.
6. Tap **"Back to Dashboard"** to return.

---

## Saving and Exporting Data

1. On the **Dashboard**, readings are saved automatically when you complete the Guided Analysis Flow.
2. Go to the **History** tab to view all saved readings.
3. Tap the **Download** icon in the History header to generate a CSV file containing all readings.
4. Choose how to share or save the file using your device's share sheet (email, messaging, file storage, etc.).

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Cannot connect to sensor | Ensure the sensor is powered on and your phone is connected to the `TubigSafe_AP` Wi-Fi network (password: `12345678`). |
| No readings appearing | Tap the Wi-Fi button on the Dashboard to connect. The app polls every 3 seconds. |
| App shows "Offline" | The app is not connected to the sensor. Follow the connection steps above. |
| App shows "Wrong Network" | Your phone is on mobile data or a different Wi-Fi. Switch to `TubigSafe_AP`. |
| App shows "Sensor Unreachable" | The sensor may be powered off, out of range, or the Wi-Fi connection was lost. |
| Request timed out | The sensor is not responding within 5 seconds. Check the sensor is powered on. |
| Sensor values seem wrong | Check that the sensor is properly placed in the water and the probes are clean. |

---

## Version

Tubig Safe v1.0.0
