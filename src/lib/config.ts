/**
 * Konfigurasi utama website undangan pernikahan
 * The Wedding of Maestro & Farida — Tema "Wayang Serenity"
 */

const CDN_W =
  "https://cdn.jsdelivr.net/gh/Redpannnn/aset-memoraa@main/WAYANG-SERENITY";
const CDN_M =
  "https://cdn.jsdelivr.net/gh/Redpannnn/aset-memoraa@main/Maestro-Septi";
const RAW_W =
  "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/WAYANG-SERENITY";

/**
 * Semua aset di-bundle lokal di public/wayang-assets/ supaya hasil deploy
 * (Cloudflare Workers/Pages) self-hosted & di-CDN Cloudflare — cepat dan
 * bebas limit jsDelivr (20MB/file) / rate-limit raw.githubusercontent.
 * Urutan chain: lokal → jsDelivr → raw GitHub.
 */
const LOCAL = "/wayang-assets";

export const ASSET = {
  /** Slide 1 — cover undangan (gambar rumah + Kepada Yth.) */
  cover: [`${LOCAL}/SLIDE1.jpg`, `${CDN_W}/SLIDE1.jpg`, `${RAW_W}/SLIDE1.jpg`],
  /** Slide 2 — video pembuka (±24MB, jsDelivr menolak >20MB) */
  hero: [`${LOCAL}/SLIDE2.mp4`, `${CDN_W}/SLIDE2.mp4`, `${RAW_W}/SLIDE2.mp4`],

  slide3: [`${LOCAL}/SLIDE3.jpg`, `${CDN_W}/SLIDE3.jpg`],
  slide4: [`${LOCAL}/SLIDE4.jpg`, `${CDN_W}/SLIDE4.jpg`],
  slide5: [`${LOCAL}/SLIDE5.jpg`, `${CDN_W}/SLIDE5.jpg`],
  slide6: [`${LOCAL}/SLIDE6.jpg`, `${CDN_W}/SLIDE6.jpg`],
  slide7: [`${LOCAL}/SLIDE7.jpg`, `${CDN_W}/SLIDE7.jpg`],

  /** Wallpaper gift & RSVP (BG.jpg tidak ada di repo aset → pakai BG lokal) */
  bg: [`${LOCAL}/BG.jpg`, `${CDN_W}/BG.jpg`],

  slide10: [`${LOCAL}/SLIDE10.jpg`, `${CDN_W}/SLIDE10.jpg`],

  /** Foto galeri — masing-masing punya fallback chain sendiri */
  gallery: [
    [`${LOCAL}/gallery/4.jpg`, `${CDN_M}/4.jpg`],
    [`${LOCAL}/gallery/5.jpg`, `${CDN_M}/5.jpg`],
    [`${LOCAL}/gallery/6.jpg`, `${CDN_M}/6.jpg`],
    [`${LOCAL}/gallery/7.jpg`, `${CDN_M}/7.jpg`],
    [`${LOCAL}/gallery/8.jpg`, `${CDN_M}/8.jpg`],
  ],
} as const;

export const WEDDING = {
  couple: "Maestro & Farida",
  groomShort: "Maestro",
  brideShort: "Farida",
  groomFull: "Maestro Ade Pratama",
  groomParents: "Bapak Arif & Ibu Dewi",
  brideFull: "Farida Septiani",
  brideParents: "Bapak Anto & Ibu Umi",

  /** Target countdown — acara akad nikah */
  akad: {
    dateISO: "2027-07-10T08:00:00+07:00",
    dateLabel: "Sabtu, 10 Juli 2027",
    timeLabel: "Pukul 08.00 - 09.00 WIB",
    venue: "Rumah Mempelai Wanita",
    address:
      "Jl. Supriyadi, RT 10, RW 02, Ds. Margoagung, Kec. Sumberrejo, Kab. Bojonegoro, Jawa Timur",
  },
  resepsi: {
    dateLabel: "Sabtu, 10 Juli 2027",
    timeLabel: "Pukul 09.00 - Selesai",
    venue: "Rumah Mempelai Wanita",
    address:
      "Jl. Supriyadi, RT 10, RW 02, Ds. Margoagung, Kec. Sumberrejo, Kab. Bojonegoro, Jawa Timur",
  },
};

/** Hadiah — edit bebas sesuai kebutuhan. */
export const GIFTS = [
  { bank: "BCA", account: "1234567890", holder: "Farida Septiani" },
  { bank: "MANDIRI", account: "1630011226407", holder: "Maestro Ade Pratama" },
];

/** Alamat kirim kado fisik (opsional, tampil di kartu hadiah). */
export const GIFT_ADDRESS =
  "Jl. Supriyadi, RT 10, RW 02, Ds. Margoagung, Kec. Sumberrejo, Kab. Bojonegoro, Jawa Timur";

/**
 * Posisi overlay di SLIDE1.jpg (1080x1920) — cover undangan.
 * Semua nilai dalam persen terhadap ukuran natural gambar.
 */
export const COVER_LAYOUT = {
  natW: 1080,
  natH: 1920,
  /** Tepi-atas nama tamu — persis di bawah teks "Kepada Yth." */
  nameTopPct: 0.55,
  /** Tepi-atas tombol Buka — di atas gambar rumah (puncak joglo ±67%) */
  buttonTopPct: 0.6,
};

/**
 * Posisi kotak countdown di SLIDE5.jpg (1080x1120).
 * 4 kotak lengkung: Hari / Jam / Menit / Detik.
 * centersX = pusat-x kotak kiri & kanan (% lebar gambar).
 * rowsY    = pusat-y area angka baris atas & bawah (% tinggi gambar).
 */
export const COUNTDOWN_BOX = {
  natW: 1080,
  natH: 1120,
  centersXPct: [34.8, 64.8],
  rowsYPct: [40.2, 71.3],
  /** Ukuran font angka, % dari lebar gambar */
  fontSizePct: 10.5,
};
