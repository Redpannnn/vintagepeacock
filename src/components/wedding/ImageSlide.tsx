"use client";

import { useState } from "react";
import SmartImage from "./SmartImage";

type ImageSlideProps = {
  /** Fallback chain sumber gambar (lokal → CDN). */
  srcs: readonly string[];
  alt: string;
  eager?: boolean;
  /** Warna placeholder sel gambar belum ter-load. */
  bg?: string;
};

/**
 * Section gambar dengan tinggi natural (mengikuti rasio asli gambar).
 * Dipakai buat slide yang desainnya sudah lengkap di gambar
 * (slide 3, 4, 6, 7, dan penutup slide 10).
 */
export default function ImageSlide({
  srcs,
  alt,
  eager = false,
  bg = "#e8edf0",
}: ImageSlideProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ backgroundColor: bg }}
      aria-label={alt}
    >
      <SmartImage
        srcs={srcs}
        alt={alt}
        eager={eager}
        onLoaded={() => setLoaded(true)}
        className={`block h-auto w-full select-none transition-opacity duration-700 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </section>
  );
}
