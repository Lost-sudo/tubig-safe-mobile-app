# ESP32 Firmware — Tubig Safe Water Quality Monitor v1.5

## Overview

The ESP32 runs as a Wi-Fi Access Point (`TubigSafe_AP`) exposing an HTTP server at `192.168.4.1`. It reads three sensors (DS18B20 temperature, analog pH probe, analog TDS sensor) every 2 seconds and serves the data as JSON at `/data`.

---

## Full Source Code

```cpp
#include <WiFi.h>
#include <WebServer.h>
#include <OneWire.h>
#include <DallasTemperature.h>

// ================================================================
// TubigSafe — Water Quality Monitor v1.5
// ESP32 Access Point | Sensors: DS18B20, pH, TDS
//
// Calibration log:
//   pH calibrated via two-point method (field calibration):
//     Tap water  → Act Volt: 2.263V → pH 7.4 (PH avg)
//     Vinegar    → Act Volt: 2.760V → pH 2.5
//     slope     = (2.5 - 7.4) / (2.760 - 2.263) = -5.91
//     intercept = 7.4 - (-5.91 × 2.263)          = 20.77
//   For tighter accuracy, recalibrate with pH 4.0 and
//   pH 7.0 buffer sachets (available at aquarium shops).
// ================================================================

// ---------------- PIN DEFINITIONS ----------------
#define ONE_WIRE_BUS 4
#define PH_PIN       34
#define TDS_PIN      35

// ---------------- SENSOR OBJECTS ----------------
OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature sensors(&oneWire);

// ---------------- WIFI ACCESS POINT ----------------
const char* ssid     = "TubigSafe_AP";
const char* password = "12345678";
WebServer server(80);

// ================================================================
// VOLTAGE DIVIDER
// Set this to R2 / (R1 + R2) for your actual resistor values.
//
//   Sensor signal ──[R1]──┬──> ESP32 ADC pin
//                         │
//                        [R2]
//                         │
//                        GND
// ================================================================
const float VOLTAGE_DIVIDER_RATIO = 0.5;

// ---------------- ADC CONSTANTS ----------------
const float ADC_VREF = 2.45;
const float ADC_MAX  = 4095.0;

// ---------------- pH CALIBRATION ----------------
float phSlope     = -5.91;
float phIntercept = 20.77;

// ---------------- CACHED SENSOR VALUES ----------------
float tempC    = 25.0;
float phValue  = 7.0;
float tdsValue = 0.0;

// ---------------- SENSOR TIMING ----------------
unsigned long lastRead = 0;
const unsigned long SENSOR_INTERVAL = 2000;

// ================================================================
// UTILITY — Averaged ADC Read
// ================================================================
float readAverage(int pin) {
  float sum = 0;
  for (int i = 0; i < 50; i++) {
    sum += analogRead(pin);
    delay(2);
  }
  return sum / 50.0;
}

// ================================================================
// VOLTAGE RECONSTRUCTION
// ================================================================
float reconstructVoltage(float adcRaw) {
  float dividedVolt = adcRaw * (ADC_VREF / ADC_MAX);
  return dividedVolt / VOLTAGE_DIVIDER_RATIO;
}

// ================================================================
// WATER QUALITY STATUS
// ================================================================
String calculateStatus(float temp, float ph, float tds) {
  if (ph > 9.5 || ph < 5.5)       return "danger";
  if (tds > 1200)                  return "danger";
  if (temp > 45.0 || temp < 5.0)  return "danger";

  float tempScore;
  if (temp >= 20.0 && temp <= 30.0)      tempScore = 1.0;
  else if (temp >= 10.0 && temp < 20.0)  tempScore = 0.5 + ((temp - 10.0) / 10.0) * 0.5;
  else if (temp > 30.0 && temp <= 45.0)  tempScore = 0.5 - ((temp - 30.0) / 15.0) * 0.5;
  else                                   tempScore = 0.0;

  float phScore;
  if (ph >= 6.5 && ph <= 8.5)            phScore = 1.0;
  else if (ph >= 6.0 && ph < 6.5)        phScore = 0.7;
  else if (ph > 8.5 && ph <= 9.0)        phScore = 0.7;
  else if (ph >= 5.5 && ph < 6.0)        phScore = 0.3;
  else if (ph > 9.0 && ph <= 9.5)        phScore = 0.3;
  else                                   phScore = 0.0;

  float tdsScore;
  if (tds <= 300)        tdsScore = 1.0;
  else if (tds <= 600)   tdsScore = 0.8;
  else if (tds <= 900)   tdsScore = 0.5;
  else if (tds <= 1200)  tdsScore = 0.2;
  else                   tdsScore = 0.0;

  float weighted   = (tempScore * 0.20) + (phScore * 0.40) + (tdsScore * 0.40);
  int   percentage = (int)(weighted * 100.0);

  if (percentage >= 80) return "safe";
  if (percentage >= 50) return "warning";
  return "danger";
}

// ================================================================
// SENSOR UPDATE
// ================================================================
void updateSensors() {
  // ---- Temperature (DS18B20) ----
  sensors.requestTemperatures();
  delay(750);
  float t = sensors.getTempCByIndex(0);
  if (t > -50.0 && t < 100.0) tempC = t;

  // ---- pH ----
  float phRaw    = readAverage(PH_PIN);
  float phActual = reconstructVoltage(phRaw);
  float ph       = (phSlope * phActual) + phIntercept;
  phValue        = constrain(ph, 0.0, 14.0);

  // --- TDS ----
  float tdsRaw    = readAverage(TDS_PIN);
  float tdsActual = reconstructVoltage(tdsRaw);
  float compCoeff = 1.0 + 0.02 * (tempC - 25.0);
  float compVolt  = tdsActual / compCoeff;
  float tds       = (133.42 * pow(compVolt, 3)
                  -  255.86 * pow(compVolt, 2)
                  +  857.39 * compVolt) * 0.5;
  tdsValue = max(tds, 0.0f);

  // ---- Serial Debug ----
  Serial.println("===== Sensor Update =====");
  Serial.printf("Temp         : %.1f C\n",   tempC);
  Serial.printf("pH Raw       : %.0f\n",     phRaw);
  Serial.printf("pH Volt(div) : %.4f V\n",   phRaw * (ADC_VREF / ADC_MAX));
  Serial.printf("pH Volt(act) : %.4f V\n",   phActual);
  Serial.printf("pH           : %.2f\n",     phValue);
  Serial.printf("TDS Raw      : %.0f\n",     tdsRaw);
  Serial.printf("TDS Volt(act): %.4f V\n",   tdsActual);
  Serial.printf("TDS          : %.0f ppm\n", tdsValue);
  Serial.printf("Status       : %s\n",       calculateStatus(tempC, phValue, tdsValue).c_str());
  Serial.println("=========================");
}

// ================================================================
// JSON BUILDER
// ================================================================
String getSensorJSON() {
  String json = "{";
  json += "\"temperature\":" + String(tempC, 1)    + ",";
  json += "\"ph\":"          + String(phValue, 2)  + ",";
  json += "\"tds\":"         + String(tdsValue, 0);
  json += "}";
  return json;
}

// ================================================================
// HTTP HANDLERS
// ================================================================
void handleData() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(200, "application/json", getSensorJSON());
}

void handleRoot() {
  String status = calculateStatus(tempC, phValue, tdsValue);
  String color  = "green";
  if (status == "warning") color = "orange";
  if (status == "danger")  color = "red";

  String html  = "<!DOCTYPE html><html><head>";
  html += "<meta charset='UTF-8'>";
  html += "<meta http-equiv='refresh' content='3'>";
  html += "<meta name='viewport' content='width=device-width, initial-scale=1'>";
  html += "<title>TubigSafe</title>";
  html += "<style>body{font-family:sans-serif;padding:20px;max-width:400px;margin:auto;}";
  html += ".badge{display:inline-block;padding:6px 16px;border-radius:12px;color:#fff;";
  html += "font-weight:bold;background:" + color + ";}</style></head><body>";
  html += "<h2>&#128167; TubigSafe Water Monitor</h2>";
  html += "<p><b>Temperature:</b> " + String(tempC, 1)    + " &deg;C</p>";
  html += "<p><b>pH:</b> "          + String(phValue, 2)  + "</p>";
  html += "<p><b>TDS:</b> "         + String(tdsValue, 0) + " ppm</p>";
  html += "<p><b>Status:</b> <span class='badge'>" + status + "</span></p>";
  html += "<hr><small>JSON API: <a href='/data'>/data</a> &nbsp;|&nbsp; Auto-refresh: 3s</small>";
  html += "</body></html>";
  server.send(200, "text/html", html);
}

// ================================================================
// SETUP
// ================================================================
void setup() {
  Serial.begin(115200);
  sensors.begin();

  analogReadResolution(12);
  analogSetPinAttenuation(PH_PIN,  ADC_11db);
  analogSetPinAttenuation(TDS_PIN, ADC_11db);

  WiFi.softAP(ssid, password);
  Serial.println("\nTubigSafe v1.5 — Water Quality Monitor");
  Serial.println("WiFi Access Point started");
  Serial.print("IP Address: ");
  Serial.println(WiFi.softAPIP());

  server.on("/",          handleRoot);
  server.on("/dashboard", handleRoot);
  server.on("/data",      handleData);
  server.begin();
  Serial.println("HTTP server started");

  updateSensors();
}

// ================================================================
// LOOP
// ================================================================
void loop() {
  server.handleClient();
  if (millis() - lastRead > SENSOR_INTERVAL) {
    lastRead = millis();
    updateSensors();
  }
}
```

---

## Key Specifications

| Item | Detail |
|------|--------|
| **Board** | ESP32 (12-bit ADC) |
| **Wi-Fi Mode** | Soft Access Point (AP) |
| **SSID** | `TubigSafe_AP` |
| **Password** | `12345678` |
| **IP Address** | `192.168.4.1` |
| **HTTP Port** | 80 |
| **Sensor Interval** | 2000 ms (2 seconds) |
| **ADC Resolution** | 12-bit (0–4095) |
| **ADC Attenuation** | 11 dB (0–3.3V range) |
| **ADC VREF** | 2.45 V |
| **Voltage Divider Ratio** | 0.5 (R2/(R1+R2)) |

## Pin Mapping

| Pin | Function |
|-----|----------|
| GPIO 4 | DS18B20 (OneWire) |
| GPIO 34 | pH Sensor (Analog) |
| GPIO 35 | TDS Sensor (Analog) |

## API Endpoints

| Route | Method | Response |
|-------|--------|----------|
| `/` | GET | HTML dashboard (auto-refresh 3s) |
| `/data` | GET | `{"temperature":25.3,"ph":7.42,"tds":150}` |
| `/dashboard` | GET | Same as `/` |

## Sensor Calculations

### pH
```
Act Volt = ADC_raw × (VREF / 4095) / Divider_Ratio
pH = slope × Act_Volt + intercept
slope = -5.91, intercept = 20.77
```

### TDS
```
CompCoeff = 1 + 0.02 × (temp - 25)
CompVolt  = Act_Volt / CompCoeff
TDS = (133.42 × CompVolt³ - 255.86 × CompVolt² + 857.39 × CompVolt) × 0.5
```

### Temperature
Directly read from DS18B20 via DallasTemperature library.

## Calibration

pH calibrated using two-point method:
- **Tap water:** 2.263V → pH 7.4
- **Vinegar:** 2.760V → pH 2.5
- **Slope:** -5.91
- **Intercept:** 20.77

For tighter accuracy, recalibrate using pH 4.0 and pH 7.0 buffer sachets.
