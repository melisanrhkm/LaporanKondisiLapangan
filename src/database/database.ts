import * as SQLite from 'expo-sqlite';
import type { KondisiLapangan, LaporanLapangan } from '../types/laporan';

const DATABASE_NAME = 'laporan_lapangan.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

export const getDBConnection = (): Promise<SQLite.SQLiteDatabase> => {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync(DATABASE_NAME).catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
};

export const initDatabase = async (): Promise<void> => {
  const db = await getDBConnection();

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS laporan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lokasi TEXT NOT NULL,
      kondisi TEXT NOT NULL,
      deskripsi TEXT,
      tanggal TEXT NOT NULL
    );
  `);
};

export const tambahLaporan = async (
  lokasi: string,
  kondisi: KondisiLapangan,
  deskripsi: string
): Promise<number> => {
  const db = await getDBConnection();
  const tanggal = new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const result = await db.runAsync(
    'INSERT INTO laporan (lokasi, kondisi, deskripsi, tanggal) VALUES (?, ?, ?, ?)',
    [lokasi, kondisi, deskripsi, tanggal]
  );

  return result.lastInsertRowId;
};

export const ambilSemuaLaporan = async (): Promise<LaporanLapangan[]> => {
  const db = await getDBConnection();

  return db.getAllAsync<LaporanLapangan>(
    'SELECT * FROM laporan ORDER BY id DESC'
  );
};

export const updateLaporan = async (
  id: number,
  lokasi: string,
  kondisi: KondisiLapangan,
  deskripsi: string
): Promise<void> => {
  const db = await getDBConnection();

  await db.runAsync(
    'UPDATE laporan SET lokasi = ?, kondisi = ?, deskripsi = ? WHERE id = ?',
    [lokasi, kondisi, deskripsi, id]
  );
};

export const hapusLaporan = async (id: number): Promise<void> => {
  const db = await getDBConnection();

  await db.runAsync('DELETE FROM laporan WHERE id = ?', [id]);
};
