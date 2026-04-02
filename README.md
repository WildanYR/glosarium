# Glosarium

Glosarium adalah aplikasi offline-first yang dibangun menggunakan stack **Hono.js** untuk backend (API) dan **TanStack Router** untuk frontend. Project ini dikelola dalam satu repository menggunakan **pnpm workspaces**.

## Prasyarat (Prerequisites)

Sebelum menjalankan aplikasi, pastikan Anda telah menginstal Node.js dan pnpm di komputer Anda.

### 1. Install Node.js

* Unduh versi **LTS** (Long Term Support) dari [nodejs.org](https://nodejs.org/).
* Verifikasi instalasi dengan menjalankan: `node -v`

### 2. Install pnpm

pnpm adalah package manager yang cepat dan efisien. Jika Anda sudah memiliki Node.js (versi 16.13+), Anda bisa menginstalnya via Corepack:

```bash
corepack enable
corepack prepare pnpm@latest --activate

```

*Atau via npm:* `npm install -g pnpm`

---

## Cara Menjalankan Aplikasi

Ikuti langkah-langkah berikut untuk setup lokal:

### 1. Instalasi Dependensi

Jalankan perintah berikut di root directory untuk menginstal semua library yang dibutuhkan di seluruh workspace:

```bash
pnpm install

```

### 2. Konfigurasi Environment Variables

Aplikasi memerlukan koneksi database.

1. Masuk ke direktori `apps/api/`.
2. Ubah nama file `.env.example` menjadi `.env`.
3. Buka file `.env` tersebut dan sesuaikan `DB_URL` dengan kredensial database Anda:
```env
DATABASE_URL="mysql://user:password@localhost:3306/glosarium_db"

```



### 3. Migrasi Database

Untuk menyiapkan struktur tabel database menggunakan Drizzle ORM, jalankan perintah berikut dari **root directory**:

```bash
pnpm migrate

```

*(Command ini akan menjalankan `generate` dan `migrate` secara otomatis pada package API).*

### 4. Menjalankan Mode Pengembangan (Dev)

Untuk menjalankan aplikasi (Frontend & Backend) secara bersamaan di localhost:

```bash
pnpm dev

```

---

## Build untuk Produksi

Jika Anda ingin melakukan build aplikasi untuk tahap produksi:

1. Jalankan perintah build dari root:
```bash
pnpm build

```


2. **Hasil Build:**
* Output build gabungan backend/API + frontend akan tersedia di direktori: `build/`
* Asset frontend/PWA akan berada di `build/public/`
* Server production API akan berada di `build/index.js`

3. Menjalankan hasil build:
```bash
pnpm start
```

## Docker Production

Image production dibuild dari root `Dockerfile` dan menjalankan output final dari folder `build/`.

Build image:
```bash
docker build -t ghcr.io/<namespace>/glosarium:latest .
```

Menjalankan image dari registry via Compose:
```bash
export GLOSARIUM_IMAGE=ghcr.io/wildanyr/glosarium:latest
export DB_URL="mysql://user:password@host:3306/glosarium"
docker compose up -d
```

GitHub Actions akan build dan push image ke GHCR setiap ada push ke branch `main`.
Tag yang dipublish:
* `latest`
* `sha-<commit-sha>`


---

## Tech Stack

* **Framework API:** [Hono.js](https://hono.dev/)
* **Frontend Routing:** [TanStack Router](https://tanstack.com/router)
* **ORM:** [Drizzle ORM](https://orm.drizzle.team/)
* **Package Manager:** [pnpm](https://pnpm.io/)
