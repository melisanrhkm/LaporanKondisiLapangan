# Aplikasi Laporan Kondisi Lapangan

Aplikasi Laporan Kondisi Lapangan merupakan aplikasi berbasis mobile yang dikembangkan menggunakan React Native dan Expo. Aplikasi ini digunakan untuk mencatat, mengelola, dan memantau kondisi lapangan berdasarkan lokasi dan status kondisi yang dilaporkan.

## 🚀 Teknologi yang Digunakan

- React Native
- Expo
- TypeScript
- SQLite (`expo-sqlite`)

## ✨ Fitur Aplikasi

- **Tambah Laporan:** Menambahkan laporan kondisi lapangan berdasarkan lokasi.
- **Lihat Laporan:** Menampilkan seluruh data laporan yang tersimpan.
- **Edit Laporan:** Mengubah informasi laporan yang sudah dibuat.
- **Hapus Laporan:** Menghapus laporan yang tidak diperlukan.
- **Status Kondisi:** Mengelompokkan kondisi lapangan menjadi:
  - Aman
  - Perlu Perbaikan
  - Bahaya
- **Penyimpanan Offline:** Data tersimpan secara lokal menggunakan SQLite sehingga tetap tersedia tanpa koneksi internet.

## 📁 Struktur Project

```text
LaporanKondisiLapangan/
├── src/
│   ├── components/
│   │   ├── FormLaporan.tsx
│   │   ├── ItemLaporan.tsx
│   │   └── StatusBadge.tsx
│   ├── database/
│   │   └── database.ts
│   ├── screens/
│   │   └── LaporanScreen.tsx
│   └── types/
│       └── laporan.ts
├── App.tsx
├── package.json
└── README.md
```

## ⚙️ Instalasi dan Menjalankan Aplikasi

1. Clone repository:

```bash
git clone https://github.com/melisanrhkm/LaporanKondisiLapangan.git
```

2. Masuk ke folder project:

```bash
cd LaporanKondisiLapangan
```

3. Install dependencies:

```bash
npm install
```

4. Install Expo SQLite:

```bash
npx expo install expo-sqlite
```

5. Jalankan aplikasi:

```bash
npx expo start
```

## 💾 Database

Aplikasi menggunakan SQLite sebagai penyimpanan lokal dengan nama database `laporan_lapangan.db`.

Tabel `laporan` menyimpan informasi:

- ID laporan
- Lokasi
- Kondisi
- Deskripsi
- Tanggal laporan

## 👩‍💻 Pengembang

**Melisa Nurhakim**

Project Aplikasi Laporan Kondisi Lapangan.