"use client";

import { useState, useEffect } from "react";
import { MailOpen } from "lucide-react";
import { ASSET, COVER_LAYOUT } from "@/lib/config";
import { useCoverRect } from "./useCoverRect";
import SmartImage from "./SmartImage";

type CoverSlideProps = {
  guestName: string;
  onOpen: () => void;
};

/**
 * Slide 1 — Cover undangan.
 * Mendukung latar video (.mp4) maupun gambar (.jpg) + nama tamu tepat di bawah teks
 * "Kepada Yth." + tombol kecil "Buka".
 */
export default function CoverSlide({ guestName, onOpen }: CoverSlideProps) {
  const { ref, rect } = useCoverRect(
    COVER_LAYOUT.natW,
    COVER_LAYOUT.natH,
    "auto"
  );

  const [srcIdx, setSrcIdx] = useState(0);

  useEffect(() => {
    setSrcIdx(0);
  }, []);

  const currentSrc = ASSET.cover[srcIdx] ?? ASSET.cover[0];
  const isVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(currentSrc);

  // Posisi overlay mengikuti koordinat media (persen dari tinggi natural)
  const nameTop = COVER_LAYOUT.nameTopPct * rect.dispH - rect.offY;
  const buttonTop = COVER_LAYOUT.buttonTopPct * rect.dispH - rect.offY;
  const nameSize = Math.max(26, Math.round(84 * rect.scale));

  return (
    <div
      ref={ref}
      className="fixed inset-0 z-[80] overflow-hidden bg-[#e8edf0]"
      role="dialog"
      aria-label="Cover undangan"
    >
      {isVideo ? (
        <video
          key={currentSrc}
          src={currentSrc}
          onError={() => {
            if (srcIdx < ASSET.cover.length - 1) {
              setSrcIdx((prev) => prev + 1);
            }
          }}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="pointer-events-none absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 select-none object-cover"
          style={{ width: rect.dispW, height: rect.dispH }}
        />
      ) : (
        <SmartImage
          srcs={ASSET.cover}
          alt="Cover undangan Maestro & Farida"
          eager
          className="absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 select-none"
          style={{ width: rect.dispW, height: rect.dispH }}
        />
      )}

      {/* Nama tamu — persis di bawah "Kepada Yth." */}
      <div
        className="absolute inset-x-0 z-10 px-8 text-center transition-[top] duration-200"
        style={{ top: nameTop }}
      >
        <span
          className="block break-words font-script leading-snug text-[#46617a] [text-shadow:0_1px_10px_rgba(255,255,255,0.85)]"
          style={{ fontSize: nameSize }}
        >
          {guestName}
        </span>
      </div>

      {/* Tombol kecil Buka — di atas gambar rumah */}
      <div
        className="absolute inset-x-0 z-10 flex justify-center transition-[top] duration-200"
        style={{ top: buttonTop }}
      >
        <button
          onClick={onOpen}
          className="animate-soft-pulse flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#46617a] px-5 py-2 text-xs font-medium tracking-widest text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
        >
          <MailOpen className="h-3.5 w-3.5" aria-hidden />
          BUKA
        </button>
      </div>
    </div>
  );
}
