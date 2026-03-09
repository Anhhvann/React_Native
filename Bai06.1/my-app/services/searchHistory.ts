import db from "./database";

export const initSearchHistoryTable = async () => {
  if (!db) {
    console.log("Database not available, skipping search history initialization");
    return;
  }
  
  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS search_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        keyword TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
  } catch (error) {
    console.warn("Failed to create search_history table:", error);
  }
};

export const saveSearchHistory = async (keyword: string) => {
  if (!db || !keyword.trim()) return;

  try {
    await db.runAsync(
      "INSERT INTO search_history (keyword) VALUES (?)",
      [keyword]
    );
  } catch (error) {
    console.warn("Failed to save search history:", error);
  }
};

export const getSearchHistory = async () => {
  if (!db) return [];
  
  try {
    return await db.getAllAsync(
      "SELECT * FROM search_history ORDER BY created_at DESC LIMIT 10"
    );
  } catch (error) {
    console.warn("Failed to get search history:", error);
    return [];
  }
};