# Tutorial Smart Contract di Remix IDE

Panduan lengkap langkah-demi-langkah untuk menyalin (*copy-paste*), mengompilasi, meluncurkan (*deploy*), dan mencoba smart contract menggunakan **Remix IDE**.

---

## 1. Buka Remix IDE & Buat File Baru

1. Buka browser dan kunjungi: **[https://remix.ethereum.org](https://remix.ethereum.org)**.
2. Jika muncul pop-up sambutan, klik **Next** atau tutup (**Close**).
3. Lihat panel di sebelah kiri (**File Explorer**). Klik folder `contracts`.
4. Klik ikon **New File** (ikon kertas dengan tanda `+` kecil) di bagian atas panel File Explorer.
5. Ketik nama file berikut lalu tekan **Enter**:
   ```text
   BukuTamu.sol
   ```

---

## 2. Copy-Paste Kode Smart Contract

Salin seluruh kode di bawah ini (atau buka [materi/BukuTamu.sol](materi/BukuTamu.sol)), lalu tempel (*paste*) ke dalam file `BukuTamu.sol` yang baru dibuat di Remix:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract BukuTamu {
    string public namaTerakhir;
    string public pesanTerakhir;
    uint256 public totalTamu;

    constructor() {
        namaTerakhir = "Pemateri";
        pesanTerakhir = "Selamat datang di Smart Contract pertama!";
    }

    function isiBukuTamu(string memory _nama, string memory _pesan) public {
        namaTerakhir = _nama;
        pesanTerakhir = _pesan;
        totalTamu += 1;
    }
}
```

### Penjelasan Singkat Isi Kode
- `namaTerakhir` — Menyimpan nama orang terakhir yang mengisi buku tamu.
- `pesanTerakhir` — Menyimpan pesan terakhir yang ditulis.
- `totalTamu` — Menghitung berapa kali buku tamu sudah diisi.
- `constructor()` — Dijalankan otomatis satu kali saat kontrak pertama kali di-deploy.
- `isiBukuTamu(...)` — Tombol fungsi untuk memasukkan nama dan pesan baru ke blockchain.

---

## 3. Compile Smart Contract

1. Di panel ikon paling kiri, klik ikon ke-3 dari atas (**Solidity Compiler**, bergambar huruf **S**).
2. Pastikan **COMPILER** berada di versi `0.8.20` atau lebih baru (biasanya sudah otomatis menyesuaikan).
3. Klik tombol biru **Compile BukuTamu.sol**.
4. Pastikan muncul tanda **centang hijau** di ikon Solidity Compiler. Artinya kode tidak memiliki error.

---

## 4. Deploy Smart Contract

1. Di panel ikon paling kiri, klik ikon ke-4 dari atas (**Deploy & Run Transactions**, bergambar ikon Ethereum / colokan).
2. Pada dropdown **ENVIRONMENT** di bagian paling atas:
   - **Untuk jaringan Testnet (MetaMask):** Pilih **Injected Provider - MetaMask**.
     - Pop-up MetaMask akan muncul meminta izin koneksi -> klik **Next** -> **Connect**.
     - Pastikan MetaMask sudah berada di jaringan yang diinginkan (misal **Base Sepolia**).
   - **Untuk latihan lokal tanpa wallet/saldo:** Pilih **Remix VM (Cancun)**.
3. Pastikan bagian **CONTRACT** sudah terpilih `BukuTamu - contracts/BukuTamu.sol`.
4. Klik tombol oranye **Deploy**.
5. Jika memakai MetaMask, klik **Confirm** pada pop-up MetaMask untuk menyetujui biaya gas (*gas fee*), lalu tunggu beberapa detik hingga status di terminal bawah Remix bertanda centang hijau.

---

## 5. Cara Mencoba & Interaksi dengan Kontrak

Setelah berhasil deploy, lihat bagian paling bawah panel kiri di bawah tulisan **Deployed Contracts**. Klik tanda panah `>` di samping nama `BUKUTAMU` untuk membuka semua tombol fungsinya.

### A. Membaca Data (Tombol Biru — Gratis, tanpa gas fee)
- Klik **namaTerakhir** -> Menampilkan `"Pemateri"`.
- Klik **pesanTerakhir** -> Menampilkan `"Selamat datang di Smart Contract pertama!"`.
- Klik **totalTamu** -> Menampilkan `0`.

### B. Mengisi Buku Tamu (Tombol Oranye — Mengubah data di blockchain)
1. Klik tanda panah kecil di sebelah kanan tombol oranye **isiBukuTamu** agar kolom inputnya terbuka.
2. Isi kolom `_nama` dengan namamu (contoh: `Budi`).
3. Isi kolom `_pesan` dengan pesanmu (contoh: `Halo Web3!`).
4. Klik tombol **transact** (atau **isiBukuTamu**).
5. Jika memakai MetaMask, klik **Confirm** pada pop-up yang muncul.
6. Setelah selesai, klik lagi tombol biru **namaTerakhir**, **pesanTerakhir**, dan **totalTamu** untuk melihat datanya berubah menjadi `Budi`, `Halo Web3!`, dan `1`.

---

## 6. Cek Hasil di Blockchain Explorer (Khusus Testnet)

1. Pada bagian **Deployed Contracts**, klik ikon **Copy** di sebelah alamat kontrak (`0x...`).
2. Buka explorer jaringan yang dipakai (contoh untuk Base Sepolia: **[https://sepolia.basescan.org](https://sepolia.basescan.org)**).
3. Tempel alamat kontrak di kolom pencarian, lalu tekan **Enter** untuk melihat kontrak dan riwayat transaksinya.
