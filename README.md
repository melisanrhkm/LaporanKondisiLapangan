# 📍 Laporan Kondisi Lapangan

**Catat kondisi lapangan jadi lebih mudah dalam satu aplikasi!**

Laporan Kondisi Lapangan adalah aplikasi mobile sederhana yang dibuat untuk membantu mencatat dan mengelola kondisi suatu lokasi secara praktis. Dengan aplikasi ini, pengguna bisa menambahkan laporan, melihat daftar laporan, mengedit informasi, hingga menghapus data yang sudah tidak diperlukan.

Aplikasi ini juga bisa digunakan secara offline karena data disimpan langsung di perangkat menggunakan SQLite. Jadi, nggak perlu khawatir kalau sedang tidak ada koneksi internet! 

## ✨ Apa saja yang bisa dilakukan?

- 📝 **Tambah Laporan** — Catat lokasi dan kondisi lapangan dengan mudah.
- 📋 **Lihat Laporan** — Lihat semua laporan yang sudah tersimpan.
- ✏️ **Edit Laporan** — Perbarui informasi jika ada perubahan kondisi.
- 🗑️ **Hapus Laporan** — Hapus data yang sudah tidak diperlukan.
- 🚦 **Status Kondisi** — Bedakan kondisi lapangan berdasarkan tiga status:
  - 🟢 Aman
  - 🟠 Perlu Perbaikan
  - 🔴 Bahaya
- 💾 **Penyimpanan Offline** — Data tetap tersimpan di perangkat meskipun aplikasi ditutup atau tidak terhubung ke internet.

## 🛠️ Teknologi yang Digunakan

Project ini dibuat menggunakan beberapa teknologi berikut:

| Teknologi | Kegunaan |
|---|---|
| React Native | Membangun aplikasi mobile |
| Expo | Mempermudah pengembangan aplikasi |
| TypeScript | Membantu penulisan kode lebih terstruktur |
| SQLite | Menyimpan data laporan secara lokal |

## 📂 Struktur Project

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

## 🚀 Cara Menjalankan Project

Mau mencoba aplikasi ini di perangkat sendiri? Ikuti langkah berikut!

**1. Clone repository**

```bash
git clone https://github.com/melisanrhkm/LaporanKondisiLapangan.git
```

**2. Masuk ke folder project**

```bash
cd LaporanKondisiLapangan
```

**3. Install dependencies**

```bash
npm install
```

**4. Install SQLite**

```bash
npx expo install expo-sqlite
```

**5. Jalankan aplikasi**

```bash
npx expo start
```

Setelah itu, buka aplikasi menggunakan Expo Go atau emulator Android.

## 💾 Tentang Database

Aplikasi ini menggunakan SQLite dengan nama database `laporan_lapangan.db`.

Data laporan yang disimpan meliputi:

- ID laporan
- Lokasi
- Kondisi lapangan
- Deskripsi
- Tanggal laporan

Seluruh data disimpan secara lokal di perangkat sehingga aplikasi dapat digunakan tanpa koneksi internet.

## 🎯 Tujuan Project

Project ini dibuat sebagai sarana belajar sekaligus penerapan pengembangan aplikasi mobile, khususnya dalam penggunaan React Native, TypeScript, SQLite, dan konsep CRUD (Create, Read, Update, Delete).

---

⭐ Terima kasih sudah mengunjungi repository ini. Semoga project sederhana ini bisa bermanfaat!