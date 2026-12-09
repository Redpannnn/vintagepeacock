# Deploy Guide — Undangan Maestro & Farida (Cloudflare + Turso)

Paket ini adalah project **Next.js 16 + TypeScript** lengkap, siap deploy ke
**Cloudflare Workers** dengan database **Turso (libSQL)**.

Layer database **contek pola dari `github.com/Redpannnn/sindihengky`**:
pakai `@libsql/client` langsung (bukan Prisma client) + self-healing migration
(`CREATE TABLE IF NOT EXISTS`), jadi **nggak perlu jalankan migrasi manual**
saat pindah ke Turso. Tabel `Guest` & `Rsvp` dibuat otomatis saat request
pertama masuk.

---

## 0. Isi Paket & Quick Start

```
wayang-serenity/
├── src/                  # Aplikasi (10 slide + guest manager)
├── public/wayang-assets/ # SEMUA aset (SLIDE1-10, video 24MB, galeri, BG) — self-hosted
├── prisma/               # Cermin struktur tabel (untuk tooling lokal saja)
├── wrangler.jsonc        # Konfigurasi Cloudflare Workers (OpenNext)
├── .env.example          # Contoh environment variables
├── DEPLOY-CLOUDFLARE.md  # File panduan ini
└── package.json          # Ada script `deploy` & `preview:cf`
```

```bash
# 1. Install dependencies
bun install        # atau: npm install

# 2. Setup env
cp .env.example .env

# 3. (Opsional untuk development) jalankan lokal
bun run dev

# 4. Setup Turso (langkah 1 di bawah), isi DATABASE_URL + DATABASE_AUTH_TOKEN di .env

# 5. Deploy ke Cloudflare
bun run deploy     # = opennextjs-cloudflare build && opennextjs-cloudflare deploy
```

> Kalau pertama kali pakai wrangler: `bunx wrangler login` dulu.

## 1. Setup Turso

```bash
# Install CLI Turso (sekali saja)
curl -sSfL https://get.turso.com | sh

# Login
turso auth login

# Buat database (pilih region terdekat, cth: sin = Singapore)
turso db create undangan-maestro-farida --location sin

# Ambil URL database
turso db show undangan-maestro-farida --url
# contoh output: libsql://undangan-maestro-farida-<org>.turso.io

# Buat token akses (simpan baik-baik)
turso db tokens create undangan-maestro-farida
```

Tidak perlu buat tabel manual — `ensureTables()` di `src/lib/db.ts`
membuat tabel `Guest` & `Rsvp` otomatis saat request pertama.

## 2. Environment Variables

| Key | Value | Keterangan |
|---|---|---|
| `DATABASE_URL` | `libsql://...turso.io` | Kalau di-set → otomatis pakai Turso |
| `DATABASE_AUTH_TOKEN` | token dari `turso db tokens create` | Wajib untuk Turso remote |

- `DATABASE_URL` kosong / `file:...` → SQLite file lokal (`db/`), cocok buat
  development. Di serverless/Workers file ini ephemeral — production **wajib**
  set Turso.
- Saat sudah deploy, set secret di Cloudflare:

```bash
bunx wrangler secret put DATABASE_URL
bunx wrangler secret put DATABASE_AUTH_TOKEN
```

  (atau lewat dashboard: Workers & Pages → wayang-serenity → Settings →
  Variables and Secrets)

- Tidak ada langkah `prisma migrate` — runtime memakai `@libsql/client`
  langsung (`src/lib/db.ts`). `prisma/schema.prisma` hanya cermin struktur
  untuk tooling lokal (`bun run db:push`, Prisma Studio).

## 3. Deploy ke Cloudflare Workers (OpenNext)

Konfigurasi sudah lengkap (`wrangler.jsonc` + adapter
`@opennextjs/cloudflare` sudah ada di `devDependencies`):

```bash
bunx wrangler login          # sekali saja
bun run deploy
```

Perintah `deploy` menjalankan:
1. `opennextjs-cloudflare build` → build Next.js jadi Worker + static assets
2. `opennextjs-cloudflare deploy` → upload ke Cloudflare

Untuk mencoba hasil build secara lokal:

```bash
bun run preview:cf
```

Catatan penting:
- `nodejs_compat = true` sudah di-set di `wrangler.jsonc` — dibutuhkan karena
  `src/lib/db.ts` mengimpor `node:fs`/`node:path` untuk mode file lokal
  (di Workers jalur ini tidak pernah dieksekusi karena `DATABASE_URL` pasti
  `libsql://`).
- Koneksi ke Turso dari Workers memakai HTTP/WebSockets — sudah didukung
  `@libsql/client` secara default.
- Kalau `wrangler.jsonc` bermasalah dengan versi adapter terbaru, jalankan
  `bunx opennextjs-cloudflare init` untuk regenerasi.

## 4. Setelah deploy

| Halaman | URL |
|---|---|
| Undangan | `https://<project>.workers.dev/` |
| Guest Manager | `https://<project>.workers.dev/?manage` |
| Link tamu | `https://<project>.workers.dev/?to=<kode-tamu>` |

Tambahkan custom domain di dashboard (Workers → Settings → Domains &
Routes) kalau mau pakai domain sendiri — semua link tamu otomatis mengikuti
domain baru.

## 5. Catatan Asset

**Semua aset sudah di-bundle di `public/wayang-assets/`** (SLIDE1-10.jpg,
SLIDE2.mp4 ±24MB, galeri 5 foto, dan BG.jpg) — jadi hasil deploy
self-hosted dan dilayani CDN Cloudflare: cepat, tanpa rate-limit.

Ini penting karena:
1. **SLIDE2.mp4 (±24MB) melebihi limit jsDelivr (20MB/file)** — CDN-nya
   menolak. Dulu aplikasi fallback ke `raw.githubusercontent.com` yang
   lambat & mudah kena rate-limit saat ramai tamu. Sekarang video dilayani
   langsung dari Cloudflare.
2. **`WAYANG-SERENITY/BG.jpg` tidak ada di repo aset** (404) — dipakai
   wallpaper lokal `public/wayang-assets/BG.jpg` yang dibuat senada tema
   dusty blue wayang. Begitu file `BG.jpg` asli di-upload ke repo aset,
   tinggal ganti file di folder itu.

Urutan fallback tiap aset (lihat `src/lib/config.ts`):
**lokal → jsDelivr → raw GitHub** — kalau lokal gagal, otomatis coba CDN.

## 6. Kustomisasi Cepat

| Yang mau diubah | File |
|---|---|
| Tanggal/jam/alamat akad (target countdown) | `src/lib/config.ts` → `WEDDING.akad.dateISO` |
| Nama rekening hadiah + alamat kirim kado | `src/lib/config.ts` → `GIFTS`, `GIFT_ADDRESS` |
| Posisi overlay cover & kotak countdown | `src/lib/config.ts` → `COVER_LAYOUT`, `COUNTDOWN_BOX` |
| Foto galeri | folder `public/wayang-assets/gallery/` |
| Warna tema | class `bg-[#46617a]` dsb. di `src/components/wedding/*` |

## 7. Tips Operasional

- **Free tier Turso** jauh lebih dari cukup (ratusan tamu + RSVP).
- Bulk add tamu: pakai "Tambah Cepat" di Guest Manager (satu baris = satu tamu).
- Bagikan link `/?to=<kode>` per tamu — nama tamu otomatis muncul di cover,
  dan nama itu juga jadi prefill form RSVP.
- Guest Manager dilindungi? Saat ini `/?manage` terbuka untuk siapa saja yang
  tahu URL-nya. Kalau mau lebih aman, tambahkan secret `ADMIN_PASSWORD` dan
  cek di route guest manager (fitur bisa ditambahkan di `src/app/api/guests/route.ts`).
