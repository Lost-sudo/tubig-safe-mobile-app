import * as SQLite from 'expo-sqlite';

export interface SensorData {
  t: number;   // temperature
  p: number;   // ph
  d: number;   // tds
  u: number;   // turbidity
  s: string;   // status
}

export interface ReadingRow {
  id: number;
  temperature: number;
  ph: number;
  tds: number;
  turbidity: number;
  status: string;
  timestamp: string;
}

export const initDatabase = async (db: SQLite.SQLiteDatabase) => {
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
    CREATE INDEX IF NOT EXISTS idx_timestamp ON readings (timestamp);
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
  `);

  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM meta WHERE key = 'migration_v1'"
  );
  if (!row) {
    await db.runAsync('DELETE FROM readings');
    await db.runAsync("INSERT OR REPLACE INTO meta (key, value) VALUES ('migration_v1', 'done')");
  }
};

export const saveReading = async (db: SQLite.SQLiteDatabase, data: SensorData) => {
  await db.runAsync(
    'INSERT INTO readings (temperature, ph, tds, turbidity, status) VALUES (?, ?, ?, ?, ?)',
    [data.t, data.p, data.d, data.u, data.s]
  );
};

export const getReadings = async (db: SQLite.SQLiteDatabase, limit = 50): Promise<ReadingRow[]> => {
  return await db.getAllAsync<ReadingRow>(
    'SELECT * FROM readings ORDER BY timestamp DESC LIMIT ?',
    [limit]
  );
};

export const getStatsByDay = async (db: SQLite.SQLiteDatabase) => {
  return await db.getAllAsync(
    `SELECT 
      date(timestamp) as day, 
      avg(temperature) as avg_temp, 
      avg(ph) as avg_ph, 
      avg(tds) as avg_tds, 
      avg(turbidity) as avg_turbidity 
    FROM readings 
    GROUP BY day 
    ORDER BY day DESC 
    LIMIT 7`
  );
};

export const deleteAllReadings = async (db: SQLite.SQLiteDatabase) => {
  await db.runAsync('DELETE FROM readings');
};

export const clearOldReadings = async (db: SQLite.SQLiteDatabase, days = 30) => {
  await db.runAsync(
    "DELETE FROM readings WHERE timestamp < date('now', ?)",
    [`-${days} days`]
  );
};
