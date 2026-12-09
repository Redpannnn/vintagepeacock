"use client";

import { useEffect, useRef, useState } from "react";
import { ASSET } from "@/lib/config";

/**
 * Slide 2 — Video pembuka (hero).
 * Full-viewport object-cover, autoplay saat terlihat di viewport,
 * pause saat tidak terlihat (hemat bandwidth & CPU).
 * Sumber utama lokal (self-hosted), fallback jsDelivr lalu raw GitHub.
 */
export default function VideoHero() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [srcIdx, setSrcIdx] = useState(0);
  const sources = ASSET.hero;

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {
            /* autoplay bisa diblok — diabaikan */
          });
        } else {
          video.pause();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-svh w-full overflow-hidden bg-[#e8edf0]"
      aria-label="Video pembuka undangan"
    >
      <video
        ref={videoRef}
        src={sources[Math.min(srcIdx, sources.length - 1)]}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        onError={() => {
          setSrcIdx((i) => (i < sources.length - 1 ? i + 1 : i));
        }}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </section>
  );
}
