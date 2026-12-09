"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ASSET } from "@/lib/config";
import CoverSlide from "./CoverSlide";
import VideoHero from "./VideoHero";
import ImageSlide from "./ImageSlide";
import CountdownSlide from "./CountdownSlide";
import GiftGallerySlide from "./GiftGallerySlide";
import RsvpSlide from "./RsvpSlide";

/**
 * Urutan slide:
 *  1.  Cover SLIDE1.jpg — fixed overlay, HILANG PERMANEN setelah tombol Buka
 *  2.  SLIDE2.mp4 — video pembuka (hero)
 *  3.  SLIDE3.jpg — We Found Love (QS. Ar-Rum: 21)
 *  4.  SLIDE4.jpg — Bride & Groom
 *  5.  SLIDE5.jpg — Save The Date + countdown akad
 *  6.  SLIDE6.jpg — Akad & Resepsi
 *  7.  SLIDE7.jpg — Our Story
 *  8.  BG — Gift & Gallery
 *  9.  BG — RSVP
 *  10. SLIDE10.jpg — Penutup
 *
 * Slide 2 sampai akhir cukup di-scroll ke bawah.
 */
export default function Invitation() {
  const searchParams = useSearchParams();
  const code = (searchParams.get("to") ?? "").trim();

  const [opened, setOpened] = useState(false);
  // Nama tamu hasil lookup (null = belum/belum perlu lookup)
  const [resolvedName, setResolvedName] = useState<string | null>(null);

  // Nama default: literal dari URL ?to=..., atau "Tamu Undangan"
  const literalName = code
    ? decodeURIComponent(code).replace(/\+/g, " ")
    : "Tamu Undangan";
  const guestName = resolvedName ?? literalName;

  // Resolusi nama tamu: /?to=<kode> → cek ke database.
  // Kalau kode tidak terdaftar → tetap pakai literal dari URL.
  useEffect(() => {
    if (!code) return;
    let alive = true;
    fetch(`/api/guests/lookup?code=${encodeURIComponent(code.toLowerCase())}`)
      .then((r) => r.json())
      .then((data: { name?: string | null }) => {
        if (alive) setResolvedName(data?.name ?? literalName);
      })
      .catch(() => {
        if (alive) setResolvedName(literalName);
      });
    return () => {
      alive = false;
    };
  }, [code, literalName]);

  // Kunci scroll selama cover terbuka
  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [opened]);

  const handleOpen = () => {
    setOpened(true);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-svh w-full bg-[#52697e]">
      {!opened && <CoverSlide guestName={guestName} onOpen={handleOpen} />}

      {opened && (
        <main className="relative mx-auto w-full max-w-[480px] shadow-[0_0_80px_rgba(0,0,0,0.45)]">
          {/* Slide 2 — video pembuka */}
          <VideoHero />

          {/* Slide 3 — We Found Love */}
          <ImageSlide srcs={ASSET.slide3} alt="We Found Love — QS. Ar-Rum: 21" eager />

          {/* Slide 4 — Bride & Groom */}
          <ImageSlide srcs={ASSET.slide4} alt="Bride & Groom — Maestro & Farida" />

          {/* Slide 5 — Save The Date + countdown akad */}
          <CountdownSlide />

          {/* Slide 6 — Akad Nikah & Resepsi */}
          <ImageSlide srcs={ASSET.slide6} alt="Detail acara akad nikah dan resepsi" />

          {/* Slide 7 — Our Story */}
          <ImageSlide srcs={ASSET.slide7} alt="Our Story — perjalanan Maestro & Farida" />

          {/* Slide 8 — Gift & Gallery */}
          <GiftGallerySlide />

          {/* Slide 9 — RSVP */}
          <RsvpSlide guestName={guestName} />

          {/* Slide 10 — Penutup */}
          <ImageSlide srcs={ASSET.slide10} alt="Penutup — terima kasih Maestro & Farida" />
        </main>
      )}
    </div>
  );
}
