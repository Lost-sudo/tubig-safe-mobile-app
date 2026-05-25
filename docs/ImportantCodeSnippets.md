# Important Code Snippets — Tubig Safe Mobile App

## 1. Water Quality Classification Engine

**File:** `utils/dataMapper.ts`

The core water quality scoring algorithm uses a weighted formula with hard disqualifiers for dangerous readings.

### Hard Disqualifiers (Instant 0%)
pH < 5.5 or > 9.5, TDS > 1200 ppm, Temperature < 5°C or > 45°C.

### Weighted Scoring
| Parameter | Weight | Ideal Range |
|-----------|--------|-------------|
| pH        | 40%    | 6.5 – 8.5   |
| TDS       | 40%    | ≤ 300 ppm    |
| Temp      | 20%    | 20 – 30°C   |

```typescript
export const calculateWaterQualityPercentage = (data: SensorDataJSON): number => {
  if (data.ph > 9.5 || data.ph < 5.5) return 0;
  if (data.tds > 1200) return 0;
  if (data.temperature > 45 || data.temperature < 5) return 0;

  const tempScore = (): number => {
    if (data.temperature >= 20 && data.temperature <= 30) return 1;
    if (data.temperature >= 10 && data.temperature < 20)
      return 0.5 + ((data.temperature - 10) / 10) * 0.5;
    if (data.temperature > 30 && data.temperature <= 45)
      return 0.5 - ((data.temperature - 30) / 15) * 0.5;
    return 0;
  };

  const phScore = (): number => {
    if (data.ph >= 6.5 && data.ph <= 8.5) return 1;
    if (data.ph >= 6.0 && data.ph < 6.5) return 0.7;
    if (data.ph > 8.5 && data.ph <= 9.0) return 0.7;
    if (data.ph >= 5.5 && data.ph < 6.0) return 0.3;
    if (data.ph > 9.0 && data.ph <= 9.5) return 0.3;
    return 0;
  };

  const tdsScore = (): number => {
    if (data.tds <= 300) return 1;
    if (data.tds <= 600) return 0.8;
    if (data.tds <= 900) return 0.5;
    if (data.tds <= 1200) return 0.2;
    return 0;
  };

  const weightedScore = tempScore() * 0.2 + phScore() * 0.4 + tdsScore() * 0.4;
  return Math.round(weightedScore * 100);
};
```

---

## 2. ESP32 Communication & Polling

**File:** `hooks/useWiFi.ts`

HTTP polling of the ESP32 sensor endpoint every 3 seconds with network validation and AbortController timeout.

```typescript
export const ESP32_SSID = 'TubigSafe_AP';
export const ESP32_PASSWORD = '12345678';
export const ESP32_IP = '192.168.4.1';
const DATA_URL = `http://${ESP32_IP}/data`;
const POLL_INTERVAL = 3000;

const fetchData = async () => {
  const onWifi = await checkNetwork();
  if (!onWifi) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(DATA_URL, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const json: SensorDataJSON = await response.json();
    const reading = mapWiFiToSensorReading(json);
    setCurrentReading(reading);
    setConnectionStatus(true);
  } catch (err) {
    setConnectionStatus(false);
    setConnectionIssue('sensor-unreachable');
  } finally {
    clearTimeout(timeout);
  }
};

const startPolling = () => {
  if (timerRef.current) return;
  setIsPolling(true);
  fetchData();
  timerRef.current = setInterval(fetchData, POLL_INTERVAL);
};
```

### Connection Lifecycle
1. `checkNetwork()` — validates device is on Wi-Fi (not cellular) and connected
2. `fetchData()` — GET `192.168.4.1/data` with 5s timeout
3. `startPolling()` / `stopPolling()` — toggle 3s interval polling
4. Error types: `no-wifi`, `wrong-network`, `sensor-unreachable`

---

## 3. State Management

**File:** `store/useSensorStore.ts`

Zustand global store holding current reading, capped history (50 entries), and connection state.

```typescript
export type WaterStatus = 'safe' | 'warning' | 'danger';

export interface SensorReading {
  temperature: number;
  ph: number;
  tds: number;
  status: WaterStatus;
  timestamp: string;
}

export const useSensorStore = create<SensorState>((set) => ({
  currentReading: null,
  historicalReadings: [],
  isConnected: false,
  lastUpdate: null,

  addReading: (reading) => set((state) => ({
    currentReading: reading,
    lastUpdate: new Date().toISOString(),
    historicalReadings: [reading, ...state.historicalReadings].slice(0, 50)
  })),
}));
```

---

## 4. SQLite Persistence

**File:** `services/databaseService.ts`

Local SQLite database with WAL mode, auto-indexed timestamps, and migration support.

```sql
CREATE TABLE IF NOT EXISTS readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  temperature REAL,
  ph REAL,
  tds INTEGER,
  status TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_timestamp ON readings (timestamp);
```

Key functions: `initDatabase`, `saveReading`, `getReadings` (last 50), `getStatsByDay` (7-day daily averages), `clearOldReadings` (30-day retention).

---

## 5. Animated Water Quality Orb

**File:** `components/ui/WaterOrb.tsx`

Reanimated + SVG animated water orb with dual-wave layers, fill level, and dynamic status color.

```typescript
export function WaterOrb({ level, percentage }: { level?: number; percentage?: number }) {
  const wave1Anim = useSharedValue(0);
  const wave2Anim = useSharedValue(0);

  useEffect(() => {
    wave1Anim.value = withRepeat(withTiming(1, { duration: 3000, easing: Easing.linear }), -1, true);
    wave2Anim.value = withRepeat(withTiming(1, { duration: 4500, easing: Easing.linear }), -1, true);
  }, []);

  const wave1Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: wave1Anim.value * -ORB_SIZE },
      { translateY: (1 - resolvedLevel) * ORB_SIZE }
    ],
  }));
  // ...
}
```

- Two wave SVG layers animated at 3s and 4.5s cycles
- Fill level: `0.1 + (percentage / 100) * 0.85`
- Color: green ≥80%, yellow ≥50%, red <50%

---

## 6. Dashboard — Connected & Disconnected States

**File:** `app/(tabs)/index.tsx`

Two distinct UI states:

**Disconnected:** WaterOrb at low fill (0.2), "OFFLINE"/"CONNECTING..." label, credential card showing `TubigSafe_AP` / `12345678`, context-aware error messages per connection issue type, "Start Monitoring" button.

**Connected:** Animated WaterOrb with quality percentage and status label, 2-column sensor card grid (Temperature °C, pH, TDS ppm), sync status bar with last synced time + green dot, "Start Guided Analysis Flow" button.

```typescript
<View style={styles.grid}>
  <SensorCard title="Temperature" value={currentReading?.temperature.toFixed(1) || '--.-'} unit="°C" icon={<Thermometer ... />} />
  <SensorCard title="pH Level" value={currentReading?.ph.toFixed(1) || '--.-'} unit="pH" icon={<Droplets ... />} />
  <SensorCard title="TDS" value={currentReading?.tds.toString() || '---'} unit="ppm" icon={<Activity ... />} />
</View>
```

---

## 7. History Screen with CSV Export

**File:** `app/(tabs)/history.tsx`

Historical readings with pull-to-refresh, tap-to-view detail modal, and CSV export via Share API.

```typescript
const handleDownload = async () => {
  const headers = 'Timestamp,Temperature (°C),pH,TDS (ppm),Status\n';
  const rows = historicalReadings
    .map((r) => `${r.timestamp},${r.temperature},${r.ph},${r.tds},${r.status}`)
    .join('\n');
  const csv = headers + rows;

  const fileUri = FileSystem.documentDirectory + 'tubig-safe-readings.csv';
  await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });
  await Share.share({ message: csv, title: 'Tubig Safe Readings' });
};
```

---

## 8. Guided Sensing Flow Wizard

**File:** `components/GuidedSensingFlow.tsx`

Three-step modal wizard: pH → Temperature → TDS. Each step shows instruction text, live current value, animated status indicator, and progress bar. Completion screen with logo + checkmark.

```typescript
const STEPS = [
  { id: 'ph',   title: 'pH Level',         icon: <Droplets ... />,   instruction: 'Dip the pH sensor...',     unit: 'pH' },
  { id: 'temp', title: 'Temperature',      icon: <Thermometer ... />, instruction: 'Ensure the probe...',       unit: '°C' },
  { id: 'tds',  title: 'TDS (Solids)',     icon: <Activity ... />,   instruction: 'Place the TDS sensor...',  unit: 'ppm' },
];
```

---

## 9. Glassmorphism UI Components

**File:** `components/ui/GlassCard.tsx` — Reusable `BlurView` container with configurable intensity and adaptive tint for dark/light mode.

**File:** `constants/theme.ts` — Light and dark color palettes with water-themed colors: `waterPrimary: #0074D9`, `waterSecondary: #7FDBFF`, semantic colors for `success`, `warning`, `danger`.

**File:** `app/(tabs)/_layout.tsx` — Absolute-positioned frosted glass tab bar using `BlurView` with haptic feedback via `HapticTab`.

---

## 10. Root App Layout

**File:** `app/_layout.tsx`

```typescript
<ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
  <SQLiteProvider databaseName="tubig_safe.db" onInit={initDatabase}>
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
    </Stack>
  </SQLiteProvider>
</ThemeProvider>
```

Wraps the entire app in theme-aware provider and SQLite database initialized with `initDatabase`.

---

## Data Flow Summary

```
ESP32 (HTTP 192.168.4.1/data)
    ↓ GET /data (every 3s)
useWiFi.ts :: fetchData()
    ↓ JSON: { temperature, ph, tds }
dataMapper.ts :: mapWiFiToSensorReading()
    → calculateWaterQualityPercentage()
    → calculateStatus()
    ↓
useSensorStore.ts :: addReading()
    ├─→ Dashboard re-renders (WaterOrb, SensorCards)
    ↓
databaseService.ts :: saveReading()
    → SQLite (tubig_safe.db → readings table)
```
