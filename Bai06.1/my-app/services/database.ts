import * as SQLite from "expo-sqlite";

let db: SQLite.SQLiteDatabase | null = null;

try {
  db = SQLite.openDatabaseSync("app.db");
} catch (error) {
  console.warn("SQLite initialization failed (expected on Expo Go):", error);
}

export default db;