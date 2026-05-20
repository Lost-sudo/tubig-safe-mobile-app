# Data Pipeline

## 1. Overview

The data pipeline describes the complete journey of a sensor reading from the moment it arrives at the mobile application until it is displayed on screen. The pipeline consists of four stages: **Fetch**, **Map**, **Store**, and **Render**.

```
┌─────────┐    ┌─────────┐    ┌──────────┐    ┌─────────┐
│ FETCH   │───►│ MAP     │───►│ STORE    │───►│ RENDER  │
│ (WiFi)  │    │ (utils) │    │ (SQLite) │    │ (UI)    │
└─────────┘    └─────────┘    └──────────┘    └─────────┘
     │              │               │              │
     │              │               │              │
  HTTP GET     JSON Parse       Zustand +     Dashboard
   /data       + Classify       SQLite I/O    Screen
```

## 2. Stage 1: Fetch

The fetch stage is executed by the `useWiFi` hook's internal `fetchData` function.

**Input:** None (HTTP request to ESP32)
**Output:** `SensorDataJSON` (raw sensor values)

**Process:**
1. Validate network state via `expo-network`
2. Send `GET` request to `http://192.168.4.1/data`
3. Await JSON response with `Accept: application/json`
4. If HTTP error or network failure, classify error and abort pipeline

## 3. Stage 2: Map (Data Transformation)

The mapping stage transforms raw JSON into typed application data using `utils/dataMapper.ts`.

### Input
```typescript
interface SensorDataJSON {
  temperature: number;
  ph: number;
  tds: number;
  turbidity: number;
}
```

### Classification Algorithm (`calculateStatus`)

The water quality status is determined by evaluating each parameter against defined thresholds:

```typescript
Status = SAFE   : All parameters within safe range
Status = DANGER : Any parameter at extreme level
Status = WARNING: One or more parameters slightly off
```

**Threshold Table:**

| Parameter | Safe Range | Danger Threshold |
|-----------|-----------|------------------|
| Temperature | 20°C – 30°C | — |
| pH | 6.5 – 8.5 | < 5.0 or > 10.0 |
| TDS | < 500 ppm | > 1000 ppm |
| Turbidity | < 5 NTU | > 20 NTU |

**Algorithm logic:**
1. If temperature is between 20–30°C AND pH is between 6.5–8.5 AND TDS < 500 AND turbidity < 5 → return `"safe"`
2. If pH < 5.0 OR pH > 10.0 OR TDS > 1000 OR turbidity > 20 → return `"danger"`
3. Otherwise → return `"warning"`

### Output
```typescript
interface SensorReading {
  temperature: number;
  ph: number;
  tds: number;
  turbidity: number;
  status: WaterStatus;   // "safe" | "warning" | "danger"
  timestamp: string;     // ISO 8601
}
```

## 4. Stage 3: Store

The processed reading is persisted in two layers:

### 4.1 In-Memory State (Zustand)

The reading is immediately pushed to the Zustand store via `addReading()`:

```
addReading(reading)
  → Updates currentReading
  → Prepends to historicalReadings array (capped at 50)
  → Updates lastUpdate timestamp
```

This provides instant UI reactivity without waiting for database I/O.

### 4.2 Persistent Storage (SQLite)

The reading is also saved to the SQLite database via `databaseService.saveReading()`:

```sql
INSERT INTO readings (temperature, ph, tds, turbidity, status)
VALUES (?, ?, ?, ?, ?)
```

The database uses Write-Ahead Logging (WAL) mode for concurrent read/write performance. An index on `timestamp` accelerates historical queries.

### Database Schema

```sql
CREATE TABLE readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  temperature REAL,
  ph REAL,
  tds INTEGER,
  turbidity REAL,
  status TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_timestamp ON readings (timestamp);
```

## 5. Stage 4: Render

The rendering stage is driven by the Zustand store's reactive updates:

### Dashboard Screen
- `currentReading` drives the WaterOrb animation (fill level + color)
- Individual `SensorCard` components display each parameter
- Status is shown as a badge and the orb's primary color

### History Screen
- `historicalReadings` is read on mount and displayed as a scrollable list
- `useSensorData` hook fetches from SQLite on mount and provides `refreshHistory` for pull-to-refresh
- Each reading is rendered as a `HistoryItem` card with timestamp, metrics, and status badge

## 6. Data Flow Diagram (Complete Cycle)

```
ESP32 (sensor)
    │
    │ HTTP GET /data
    ▼
useWiFi.fetchData()          ─── Stage 1: Fetch
    │
    │ raw JSON
    ▼
dataMapper.mapWiFiToSensorReading()  ─── Stage 2: Map
    │
    ├──► calculateStatus()
    │
    │ SensorReading
    ▼
useSensorStore.addReading()  ─── Stage 3a: Zustand (memory)
    │
    │ SensorReading
    ▼
databaseService.saveReading() ─── Stage 3b: SQLite (disk)
    │
    │ Zustand reactive update
    ▼
DashboardScreen re-renders   ─── Stage 4: Render
    │
    ├──► WaterOrb (status color + fill)
    ├──► SensorCard (temperature)
    ├──► SensorCard (pH)
    ├──► SensorCard (TDS)
    └──► SensorCard (turbidity)
```

## 7. Offline Behavior

When the ESP32 is unreachable or the device is disconnected:
- The pipeline stops at Stage 1 (Fetch)
- The Zustand store retains the last successful reading
- The UI shows the "Disconnected" state with the last known reading cleared
- The SQLite database retains all previously stored readings
- The History screen remains fully functional with cached data

## 8. Data Retention

The database includes a cleanup mechanism:
- `clearOldReadings(db, days)` — Deletes readings older than the specified number of days (default: 30)
- This prevents unbounded database growth on the mobile device
- The in-memory Zustand store caps historical data at 50 entries
