# Sistem Parkir Kendaraan (Offline Web App)

Aplikasi web manajemen parkir kendaraan yang berjalan **100% offline** di browser tanpa memerlukan database server maupun koneksi internet. Data transaksi parkir disimpan secara lokal di browser menggunakan `localStorage`.

## Struktur Folder

```text
parkir-offline/
├── index.html   # Halaman utama aplikasi
├── style.css    # Gaya tampilan bertema warna soft
├── app.js       # Logika parkir, tarif, filter, dan localStorage
└── README.md    # Dokumentasi dan panduan menjalankan di localhost
```

## Fitur Utama

- **Ringkasan Statistik**: Menampilkan jumlah kendaraan *Sedang Parkir*, *Sudah Keluar*, dan *Total Pendapatan*.
- **Catat Kendaraan Masuk**: Input plat nomor (otomatis huruf kapital dan validasi agar plat yang masih parkir tidak tercatat ganda), jenis kendaraan, serta catatan/slot opsional.
- **Perhitungan Biaya Otomatis**: Saat tombol **Keluar** ditekan, durasi dihitung dalam satuan jam (pembulatan ke atas, minimal 1 jam):
  - **Motor**: Rp 2.000 / jam
  - **Mobil**: Rp 5.000 / jam
- **Pencarian & Filter**: Cari berdasarkan plat nomor atau catatan, filter status (`Semua Status`, `Sedang Parkir`, `Sudah Keluar`), hapus data per baris, atau `Reset Data`.

---

## Panduan Menjalankan di `localhost`

Pilih salah satu cara berikut untuk menjalankan aplikasi di `localhost`:

### 1. Menggunakan Python (Paling Cepat)

1. Buka terminal (PowerShell / CMD) lalu masuk ke folder `parkir-offline`:
   ```powershell
   cd d:\.vscode\Latihan\parkir-offline
   ```
2. Jalankan server lokal Python:
   ```powershell
   python -m http.server 8000
   ```
3. Buka browser dan akses:
   ```text
   http://localhost:8000
   ```
4. Untuk menghentikan server, tekan `Ctrl + C` di terminal.

### 2. Menggunakan VS Code (Live Server)

1. Buka folder `parkir-offline` di VS Code.
2. Pastikan ekstensi **Live Server** sudah terpasang.
3. Klik kanan pada file `index.html`, lalu pilih **Open with Live Server**.
4. Browser akan terbuka otomatis di alamat seperti `http://127.0.0.1:5500/index.html`.

### 3. Menggunakan XAMPP (Apache)

1. Salin folder `parkir-offline` ke dalam direktori `htdocs` XAMPP (misalnya `C:\xampp\htdocs\parkir-offline`).
2. Buka **XAMPP Control Panel** lalu klik **Start** pada modul **Apache** *(MySQL tidak diperlukan)*.
3. Buka browser dan akses:
   ```text
   http://localhost/parkir-offline
   ```

---

## Menjalankan Tanpa Server (Langsung Klik File)

Jika tidak ingin memakai `localhost`, cukup klik dua kali file `index.html` untuk membukanya langsung di browser (`file:///...`).

> **Catatan Penyimpanan Data:**  
> `localStorage` terikat pada masing-masing alamat (*origin*). Data yang disimpan saat membuka `http://localhost:8000` tidak otomatis muncul di `http://localhost/parkir-offline` atau saat membuka `index.html` langsung via `file://`.
