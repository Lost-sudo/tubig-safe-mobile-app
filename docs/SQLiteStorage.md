# Local Storage & Data Persistence Guide (SQLite)

## 1. Introduction
To ensure full offline functionality, the Tubig-Safe app uses **SQLite** for local data persistence. This allows the application to store sensor readings received via BLE and display historical data even when the hardware is disconnected or no internet is available.

---

## 2. Technology Stack
- **Database Engine**: SQLite
- **Library**: `expo-sqlite`
- **ORM (Optional)**: `Drizzle ORM` or `Kysely` (for type-safety), or raw SQL.
- **State Integration**: `Zustand` (for reactive updates from DB).

---

## 3. Database Schema

### 3.1 Table: `readings`
This table stores every data packet received from the ESP32.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Unique ID. |
| `temperature` | REAL | NOT NULL | Water temperature. |
| `ph` | REAL | NOT NULL | pH level. |
| `tds` | INTEGER | NOT NULL | Total Dissolved Solids. |
| `turbidity` | REAL | NOT NULL | Water clarity. |
| `status` | TEXT | NOT NULL | "safe", "warning", or "danger". |
| `timestamp` | DATETIME | DEFAULT CURRENT_TIMESTAMP | When the reading was saved. |

---

## 4. Integration Workflow

### 4.1 Data Ingestion (BLE -> SQLite)
When a BLE notification is received by the `useBLE` hook:
1.  Parse the JSON packet.
2.  Execute an `INSERT` statement into the `readings` table.
3.  Notify the Zustand store to update the "Current Reading" in the UI.

### 4.2 Data Retrieval (SQLite -> UI)
- **History Screen**: Fetches logs from `readings` ordered by `timestamp DESC`.
- **History Charts**: Aggregates data by hour/day for visualization.

---

## 5. Offline Synchronization
Since the ESP32 might store data while the phone is away (Offline Sync Buffer):
1.  The App connects to BLE.
2.  The App reads the `Sync Buffer` characteristic.
3.  The App performs a **Bulk Insert** into SQLite for all historical packets.
4.  The App clear the ESP32 buffer (if applicable).

---

## 6. Implementation Guide

### 6.1 Installation
Run the following in your project root:
```bash
npx expo install expo-sqlite
```

### 6.2 Database Initialization (`services/db.ts`)
```typescript
import * as SQLite from 'expo-sqlite';

export const initDatabase = async () => {
  const db = await SQLite.openDatabaseAsync('tubig_safe.db');
  
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      temperature REAL,
      ph REAL,
      tds INTEGER,
      turbidity REAL,
      status TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  
  return db;
};
```

### 6.3 Saving a Reading
```typescript
export const saveReading = async (db, data) => {
  await db.runAsync(
    'INSERT INTO readings (temperature, ph, tds, turbidity, status) VALUES (?, ?, ?, ?, ?)',
    [data.t, data.p, data.d, data.u, data.s]
  );
};
```

---

## 7. Performance & Cleanup
- **Indexing**: Add an index on `timestamp` for faster historical queries.
- **Pruning**: Implement a cleanup task to delete logs older than 30 days to keep the app lightweight.
- **Vacuum**: Occasionally run `VACUUM` to optimize file size.
