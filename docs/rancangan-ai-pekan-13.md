# Rancangan Arsitektur Fitur AI — CineList (`film-web`)
**Tugas Perkuliahan Pekan 13 — Integrasi Layanan Kecerdasan Buatan (AI) Berbasis API**

## 1. Tujuan Fitur AI

Menambahkan asisten ekstraksi metadata film pada halaman **Tambah Film** di aplikasi **CineList**. Pengguna cukup mengetik deskripsi atau catatan film dalam bahasa bebas (teks tidak terstruktur), lalu backend memanggil **Groq API** (Llama 3) untuk mengubahnya menjadi draf data form film yang terstruktur.

- **Input pengguna (teks bebas)**:
  > *"Film sci-fi Inception tahun 2010 garapan Christopher Nolan tentang pencurian mimpi berlapis, menurutku ratingnya 8.8 keren banget."*
- **Output terstruktur (JSON draf form)**:
  ```json
  {
    "judul": "Inception",
    "sutradara": "Christopher Nolan",
    "tahun": 2010,
    "genre": "Sci-Fi",
    "rating": 8.8
  }
  ```

---

## 2. Diagram Arsitektur & Trust Boundary

```text
+---------------------------------------------------------------------------------+
|                         UNTRUSTED ZONE (Browser / Klien)                        |
|                                                                                 |
|   [Pengguna] ---> [Frontend React: Halaman TambahFilm / FormFilm]               |
|                     - Input teks bebas deskripsi film                           |
|                     - Menerima draf JSON (TIDAK otomatis tersimpan)             |
|                     - Pengguna meninjau & klik "Konfirmasi & Simpan Film"       |
+-------------------------------------+-------------------------------------------+
                                      |
          ====================== TRUST BOUNDARY 1 ======================
          (HTTP/JSON + Header Authorization: Bearer <token>, tanpa API key AI)
                                      |
                                      v
+---------------------------------------------------------------------------------+
|                      TRUSTED ZONE (Backend NestJS :3000)                        |
|                                                                                 |
|   1. ApiAuthGuard      : Memverifikasi Bearer token autentikasi (401 jika tidak)|
|   2. EkstrakFilmDto    : Validasi input teks (string, trim 5–1000 karakter)     |
|   3. AiService         : Membaca GROQ_API_KEY dari backend/.env                 |
|                          Membungkus input user dalam delimiter & system prompt  |
|   4. normalizeFilmOutput(): Validasi ulang tipe/rentang/whitelist setiap field, |
|                          deteksi prompt injection, beri fallback aman           |
+-------------------------------------+-------------------------------------------+
                                      |
          ====================== TRUST BOUNDARY 2 ======================
          (HTTPS keluar ke pihak ketiga + Header Authorization: Bearer GROQ_API_KEY)
                                      |
                                      v
+---------------------------------------------------------------------------------+
|                   EXTERNAL UNTRUSTED ZONE (Provider AI: Groq)                   |
|                                                                                 |
|   POST https://api.groq.com/openai/v1/chat/completions                          |
|   Model: openai/gpt-oss-20b (via Groq API)                                      |
|   Output model diperlakukan sebagai UNTRUSTED DATA sampai dinormalisasi backend |
+---------------------------------------------------------------------------------+
```

### Penjelasan Trust Boundary & Penyimpanan API Key

1. **Trust Boundary 1 (Frontend Browser ↔ Backend NestJS)**:
   - Seluruh input dari browser (teks bebas pengguna maupun header autentikasi) dianggap **tidak tepercaya (untrusted)**.
   - Backend melindungi endpoint `POST /ai/ekstrak-film` menggunakan `ApiAuthGuard` dan memvalidasi payload lewat `EkstrakFilmDto` sebelum menyentuh layanan AI.
2. **Trust Boundary 2 (Backend NestJS ↔ Groq API)**:
   - **Lokasi penyimpanan API key**: `GROQ_API_KEY` hanya disimpan di file `backend/.env` (yang di-ignore oleh `.gitignore`) dan hanya dibaca oleh `AiService` untuk melayani endpoint `POST /ai/ekstrak-film`. API key **tidak pernah** dikirim ke browser atau ditanam di kode frontend.
   - Balasan dari Groq API juga dianggap **untrusted output** karena model LLM bisa berhalusinasi, mengembalikan format tidak valid, atau terpengaruh *prompt injection*. Oleh karena itu, seluruh hasil model wajib melewati `normalizeFilmOutput()` sebelum dikirim kembali ke frontend.

---

## 3. Prinsip Human-in-the-Loop

Hasil dari endpoint `POST /ai/ekstrak-film` **hanya mengisi input form sebagai draf** di halaman `TambahFilm`. Backend AI tidak menulis langsung ke tabel `Film` di PostgreSQL. Pengguna tetap harus memeriksa seluruh field (`judul`, `sutradara`, `tahun`, `genre`, `rating`), memperbaikinya bila perlu, lalu menekan tombol **"Konfirmasi & Simpan Film"** secara sadar.
