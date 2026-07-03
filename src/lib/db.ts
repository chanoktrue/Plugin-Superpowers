import fs from "node:fs/promises";
import path from "node:path";
import { open, type Database } from "sqlite";
import sqlite3 from "sqlite3";
import { schemaStatements } from "./schema";

export type PromptDb = Database<sqlite3.Database, sqlite3.Statement>;

const databaseFile = path.join(process.cwd(), "data", "prompt-server.db");

let dbPromise: Promise<PromptDb> | null = null;
let initPromise: Promise<void> | null = null;

async function ensureDatabaseFile(): Promise<void> {
  await fs.mkdir(path.dirname(databaseFile), { recursive: true });
}

export async function getDb(): Promise<PromptDb> {
  if (!dbPromise) {
    await ensureDatabaseFile();
    dbPromise = open({
      filename: databaseFile,
      driver: sqlite3.Database,
    });
  }

  if (!initPromise) {
    initPromise = (async () => {
      const db = await dbPromise;
      await db.exec("PRAGMA foreign_keys = ON;");
      for (const statement of schemaStatements) {
        await db.exec(statement);
      }
    })();
  }

  await initPromise;
  const databasePromise = dbPromise;
  if (!databasePromise) {
    throw new Error("Database was not initialized");
  }

  return databasePromise;
}

export async function withTransaction<T>(callback: (db: PromptDb) => Promise<T>): Promise<T> {
  const db = await getDb();
  await db.exec("BEGIN IMMEDIATE TRANSACTION;");

  try {
    const result = await callback(db);
    await db.exec("COMMIT;");
    return result;
  } catch (error) {
    await db.exec("ROLLBACK;");
    throw error;
  }
}
