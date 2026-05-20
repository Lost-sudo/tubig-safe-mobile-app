# Mobile Application Architecture

## 1. Technology Stack

| Layer | Technology |
|-------|------------|
| Framework | React Native (v0.81.5) |
| Platform Layer | Expo SDK 54 |
| Navigation | Expo Router (file-based routing) |
| State Management | Zustand v5 |
| Local Database | expo-sqlite |
| UI Components | Lucide React Native icons, expo-blur |
| Language | TypeScript |

## 2. Project Structure

```
tubig-safe-mobile-app/
├── app/                          # Expo Router pages
│   ├── _layout.tsx               # Root layout (SQLiteProvider, ThemeProvider)
│   ├── modal.tsx                 # Modal screen
│   └── (tabs)/                   # Tab navigation group
│       ├── _layout.tsx           # Tab bar configuration
│       ├── index.tsx             # Dashboard screen
│       ├── history.tsx           # History screen
│       └── settings.tsx          # Settings screen
├── components/                   # Reusable UI components
│   ├── ui/
│   │   ├── GlassCard.tsx         # Frosted glass card container
│   │   ├── WaterOrb.tsx          # Animated water quality orb
│   │   └── WaveBackground.tsx    # Decorative wave animation
│   ├── GuidedSensingFlow.tsx     # Step-by-step analysis wizard
│   ├── themed-text.tsx           # Themed typography component
│   └── themed-view.tsx           # Themed container component
├── hooks/                        # Custom React hooks
│   ├── useSensorData.ts          # Historical data from SQLite
│   ├── useWiFi.ts                # ESP32 communication & polling
│   └── useColorScheme.ts         # Theme detection
├── services/                     # Business logic layer
│   └── databaseService.ts        # SQLite CRUD operations
├── store/                        # Zustand state management
│   └── useSensorStore.ts         # Global sensor state
├── utils/                        # Utility functions
│   └── dataMapper.ts             # JSON parsing & status classification
└── constants/
    └── theme.ts                  # Color palette & typography tokens
```

## 3. Navigation Architecture

The app uses **Expo Router**, which provides file-based routing. The root layout (`app/_layout.tsx`) wraps the entire application with:

- **ThemeProvider**: Provides light/dark theme context from `@react-navigation/native`
- **SQLiteProvider**: Initializes the SQLite database and exposes the database context to all children
- **Stack Navigator**: Contains the tab group and a modal screen

The tab layout (`app/(tabs)/_layout.tsx`) configures three bottom tabs:

| Tab | Route | Screen Component | Icon |
|-----|-------|-----------------|------|
| Home | `index` | DashboardScreen | Home |
| History | `history` | HistoryScreen | History |
| Settings | `settings` | SettingsScreen | Settings |

The tab bar uses a translucent frosted glass effect via `BlurView` with platform-adaptive styling (higher intensity on iOS, opaque background on Android).

## 4. Screen Architecture

### 4.1 Dashboard Screen (`index.tsx`)

The primary interface for real-time monitoring. It has two distinct visual states:

**Disconnected State:**
- Animated WaterOrb with warning indicator
- Connection prompt card explaining next steps
- Wi-Fi network credentials display (SSID, password)
- "Start Monitoring" button that triggers `useWiFi.toggleConnection()`

**Connected State:**
- WaterOrb with animated fill level and status classification (SAFE/WARNING/DANGER)
- 2x2 grid of SensorCard components showing:
  - Temperature (°C)
  - pH Level
  - Total Dissolved Solids (ppm)
  - Turbidity (NTU)
- Sync status indicator with last-update timestamp
- "Guided Analysis Flow" button for step-by-step inspection

### 4.2 History Screen (`history.tsx`)

Displays historical sensor readings retrieved from the SQLite database:

- Weekly overview chart placeholder (interactive chart integration point)
- Scrollable list of recent log entries, each showing:
  - Timestamp
  - pH and Temperature values
  - Color-coded status badge
- Pull-to-refresh support
- Filter and Export icon buttons (UI shells)

### 4.3 Settings Screen (`settings.tsx`)

System configuration interface organized into groups:

- **Profile section**: User avatar, name, membership status
- **System group**: Wi-Fi network name, sensor IP address, threshold configuration, push notification toggle
- **Support group**: Help Center link, Logout action
- App version display

## 5. State Management (Zustand)

The global state is managed through a single Zustand store (`useSensorStore`) with the following shape:

```typescript
interface SensorState {
  currentReading: SensorReading | null;
  historicalReadings: SensorReading[];
  isConnected: boolean;
  lastUpdate: string | null;
}
```

Key actions:
- `setCurrentReading` — Updates the current reading and records the update timestamp
- `addReading` — Appends a reading to the history buffer (capped at 50 entries) and updates current reading
- `setConnectionStatus` — Tracks Wi-Fi connection state
- `setHistoricalReadings` — Bulk loads history from SQLite

This store is consumed by both the Dashboard screen (for live display) and the History screen (for log listing).

## 6. Theming System

The app supports light and dark modes via a centralized `Colors` constant object. Each color scheme defines:

- Text and background colors
- Status indicator colors (success, warning, danger)
- Water-themed accent colors (waterPrimary, waterSecondary)
- Glass morphism colors for translucent UI elements

The theme is toggled automatically based on the system preference via `useColorScheme()`.

## 7. Core UI Components

### GlassCard
A reusable frosted-glass container with configurable blur intensity, rounded corners, and soft shadows. Used extensively across all screens as the primary content container.

### WaterOrb
An animated circular visualization that represents overall water quality through:
- Fill level (proportional to pH/quality)
- Color (green for safe, amber for warning, red for danger)
- Pulse animation while connected

### WaveBackground
A decorative full-screen wave animation rendered behind scrollable content, providing visual depth and water-themed ambiance.

### GuidedSensingFlow
A modal wizard that guides users through each sensor parameter sequentially (pH → Temperature → TDS → Turbidity), with explanations and save capability. This bridges the gap between raw data display and user comprehension.

## 8. Service Layer

The service layer (`services/databaseService.ts`) encapsulates all SQLite operations:

- `initDatabase` — Creates tables, sets WAL journal mode, applies migrations
- `saveReading` — Inserts a new sensor reading
- `getReadings` — Retrieves recent readings with a configurable limit
- `getStatsByDay` — Aggregates readings by day for chart data
- `clearOldReadings` — Prunes records older than a configurable number of days

## 9. Error Handling Architecture

Connection errors are classified into a three-tier system:

| ConnectionIssue | Meaning | User-Facing Message |
|-----------------|---------|-------------------|
| `no-wifi` | No network connection | "No network connection. Turn on Wi-Fi and connect to [SSID]" |
| `wrong-network` | Connected but not on sensor AP | "You are on mobile data. Switch to the [SSID] Wi-Fi network." |
| `sensor-unreachable` | Connected to AP but ESP32 not responding | "Sensor not responding. Make sure the IoT device is powered on." |

The UI adapts to each error state, providing contextual guidance to the user.
