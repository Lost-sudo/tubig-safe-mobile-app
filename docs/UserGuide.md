# Tubig Safe — User Guide

## Overview

Tubig Safe is a mobile application that monitors water quality in real time using an ESP32-based sensor device. The app connects to the sensor over Wi-Fi and displays key water parameters with an overall safety assessment.

---

## Getting Started

### Prerequisites
- A Tubig Safe sensor device (ESP32 with temperature, pH, TDS, and turbidity sensors)
- The Tubig Safe mobile app installed on your device
- Wi-Fi capability on your mobile device

### Connecting the Sensor

1. Power on the Tubig Safe sensor device.
2. Open your device's Wi-Fi settings and look for the network named **Tubig-Safe-AP** (or the SSID configured on your device).
3. Connect to that network. No password is required by default.
4. Open the Tubig Safe app.
5. On the **Dashboard** tab, tap the Wi-Fi button (top-right) to establish the connection.
6. Once connected, live sensor readings will appear automatically.

> **Note:** The app must be on the same Wi-Fi network as the sensor. If you cannot connect, check that the sensor is powered on and within range.

---

## Using the App

### Dashboard

The Dashboard is the main screen. It shows:

- **Water Quality Orb** — A visual indicator in the center. Its color reflects overall water quality:
  - <span style="color:#10B981">**Green**</span> — Safe
  - <span style="color:#F59E0B">**Yellow**</span> — Warning
  - <span style="color:#EF4444">**Red**</span> — Danger
  - **Gray** — No data / disconnected

  The water level inside the orb rises with higher quality scores. The percentage shown below the orb is the calculated quality score (0–100%).

- **Status Label** — Shows SAFE, WARNING, or DANGER based on the percentage score.

- **Sensor Cards** — Four cards displaying the individual readings:
  | Parameter | Ideal Range |
  |-----------|------------|
  | Temperature | 20–30 °C |
  | pH Level | 6.5–8.5 |
  | TDS (Total Dissolved Solids) | < 500 ppm |
  | Turbidity | < 5 NTU |

- **Save Button** — Saves the current reading to the local database for later review.

- **Wi-Fi Button** — Toggles the connection to the sensor.

### History

The History screen lists all saved sensor readings.

- Tap any entry to view its full details (all four parameters, quality percentage, status, and timestamp).
- Use the **Download** button (top-right) to export all readings as a CSV file. The CSV can be shared via email, messaging, or any other app.
- Pull down to refresh the list.

### Settings

The Settings screen contains:

- **System** — View the connected Wi-Fi network name and sensor IP address, and toggle push notifications.
- **Help Center** — Expand the "How to Use Tubig Safe" section to read this guide on-device.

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
- **Danger** — Any one parameter reaches an extreme level.
- **Warning** — Everything else (some values off but not extreme).

### Quality Percentage

Each parameter is scored individually (0–1) based on how far it is from its ideal range. The four scores are averaged and multiplied by 100 to produce a percentage:

| Score Range | Label | Orb Color |
|-------------|-------|-----------|
| 80–100% | Safe | Green |
| 50–79% | Warning | Yellow |
| 0–49% | Danger | Red |

---

## Saving and Exporting Data

1. On the **Dashboard**, tap the save icon (bottom of the screen) to store the current reading.
2. Go to the **History** tab to view all saved readings.
3. Tap the **Download** icon in the History header to generate a CSV file containing all readings.
4. Choose how to share or save the file using your device's share sheet.

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Cannot connect to sensor | Ensure the sensor is powered on and you are connected to its Wi-Fi network. |
| No readings appearing | Tap the Wi-Fi button on the Dashboard to reconnect. |
| App shows "Offline" | The app is not connected to the sensor. Follow the connection steps above. |
| Sensor values seem wrong | Check that the sensor is properly placed in the water and the probes are clean. |

---

## Version

Tubig Safe v1.0.0
