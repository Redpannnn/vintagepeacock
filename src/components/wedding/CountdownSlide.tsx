"use client";

import { ASSET, COUNTDOWN_BOX, WEDDING } from "@/lib/config";
import { useCountdown } from "./useCountdown";
import SmartImage from "./SmartImage";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Slide 5 — Save The Date + Countdown menuju acara akad nikah.
 * Angka countdown dioverlay tepat di dalam 4 kotak lengkung
 * (Hari / Jam / Menit / Detik) yang sudah ada di gambar SLIDE5.jpg.
 */
export default function CountdownSlide() {
  const t = useCountdown(WEDDING.akad.dateISO);
  const { centersXPct, rowsYPct, fontSizePct } = COUNTDOWN_BOX;

  const values = [
    [t.d, t.h],
    [t.m, t.s],
  ];

  return (
    <section
      className="@container relative w-full overflow-hidden bg-[#5d788c]"
      aria-label={`Countdown menuju akad nikah ${WEDDING.akad.dateLabel}`}
    >
      <SmartImage
        srcs={ASSET.slide5}
        alt={`Save The Date — ${WEDDING.akad.dateLabel}`}
        className="block h-auto w-full select-none"
      />

      {/* Overlay angka countdown di dalam kotak */}
      <div className="absolute inset-0" aria-hidden={t.done}>
        {rowsYPct.map((rowY, row) =>
          centersXPct.map((colX, col) => (
            <span
              key={`${row}-${col}`}
              className="absolute font-elegant font-semibold tabular-nums text-[#f4efe6]"
              style={{
                left: `${colX}%`,
                top: `${rowY}%`,
                transform: "translate(-50%, -50%)",
                fontSize: `${fontSizePct}cqw`,
                lineHeight: 1,
                textShadow: "0 2px 14px rgba(28, 44, 58, 0.45)",
              }}
            >
              {pad(values[row][col])}
            </span>
          ))
        )}
      </div>
    </section>
  );
}
