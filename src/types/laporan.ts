export type KondisiLapangan = 'Aman' | 'Perlu Perbaikan' | 'Bahaya';

export interface LaporanLapangan {
  id: number;
  lokasi: string;
  kondisi: KondisiLapangan;
  deskripsi: string;
  tanggal: string;
}
