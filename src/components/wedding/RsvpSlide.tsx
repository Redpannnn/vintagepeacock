"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Loader2,
  MessageCircleHeart,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ASSET } from "@/lib/config";
import SmartImage from "./SmartImage";

type RsvpSlideProps = {
  /** Nama tamu dari cover (?to=kode) — dipakai buat prefill nama */
  guestName: string;
};

type Ucapan = {
  id: string;
  name: string;
  attendance: string;
  count: number;
  message: string | null;
  createdAt: string;
};

const ATTENDANCE_OPTIONS = [
  { value: "hadir", label: "Hadir" },
  { value: "tidak", label: "Tidak Hadir" },
  { value: "ragu", label: "Masih Ragu" },
];

const ATTENDANCE_BADGE: Record<string, { label: string; className: string }> = {
  hadir: { label: "Hadir", className: "bg-[#46617a] text-white" },
  tidak: { label: "Tidak Hadir", className: "bg-[#8b5e52]/15 text-[#8b5e52]" },
  ragu: { label: "Masih Ragu", className: "bg-[#a9834b]/15 text-[#a9834b]" },
};

/** Format waktu relatif sederhana (contoh: "2 jam lalu"). */
function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Math.max(0, Date.now() - then);
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "Baru saja";
  if (min < 60) return `${min} menit lalu`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} jam lalu`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day} hari lalu`;
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Slide 9 — RSVP / Konfirmasi kehadiran (wallpaper BG).
 * Form konfirmasi + daftar ucapan & doa yang tampil langsung di website.
 */
export default function RsvpSlide({ guestName }: RsvpSlideProps) {
  // Nama prefill dari cover, tapi user boleh override dengan ngetik sendiri
  const [nameOverride, setNameOverride] = useState<string | null>(null);
  const name = nameOverride ?? guestName;
  const [attendance, setAttendance] = useState("hadir");
  const [count, setCount] = useState("1");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  // Daftar ucapan dari tamu lain (tampil di website)
  const [ucapan, setUcapan] = useState<Ucapan[]>([]);
  const [loadingUcapan, setLoadingUcapan] = useState(true);

  const fetchUcapan = useCallback(async () => {
    try {
      const res = await fetch("/api/rsvp", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data?.ok && Array.isArray(data.rows)) {
        setUcapan(data.rows as Ucapan[]);
      }
    } catch {
      // Diamkan — daftar ucapan hanya pelengkap
    } finally {
      setLoadingUcapan(false);
    }
  }, []);

  useEffect(() => {
    fetchUcapan();
  }, [fetchUcapan]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || trimmed === "Tamu Undangan") {
      toast.error("Nama wajib diisi ya");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmed,
          attendance,
          count: Number(count),
          message: message.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data?.error ?? "Gagal mengirim konfirmasi");
      }
      toast.success("Terima kasih!", {
        description: "Konfirmasi kehadiran & doa anda sudah kami terima.",
      });
      setMessage("");
      fetchUcapan();
    } catch (err) {
      toast.error("Gagal mengirim", {
        description: err instanceof Error ? err.message : "Coba lagi sebentar.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      className="relative min-h-svh w-full overflow-hidden bg-[#5d788c]"
      aria-label="Konfirmasi kehadiran"
    >
      {/* Wallpaper */}
      <SmartImage
        srcs={ASSET.bg}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-white/10" aria-hidden />

      <div className="relative z-10 px-5 pb-16 pt-[10svh]">
        {/* ── Form konfirmasi ── */}
        <div className="mx-auto w-full max-w-[400px] rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_18px_50px_rgba(35,52,68,0.3)] backdrop-blur-md">
          <div className="text-center">
            <h2 className="font-script text-4xl text-[#31485e]">RSVP</h2>
            <p className="mt-1 font-elegant text-sm italic text-[#5a7089]">
              Mohon konfirmasi kehadiran anda
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="rsvp-name" className="text-[#3d566e]">
                Nama
              </Label>
              <Input
                id="rsvp-name"
                value={name}
                onChange={(e) => setNameOverride(e.target.value)}
                placeholder="Nama anda"
                className="rounded-xl border-[#46617a]/25 bg-white/90 focus-visible:ring-[#46617a]/40"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-[#3d566e]">Kehadiran</Label>
              <RadioGroup
                value={attendance}
                onValueChange={setAttendance}
                className="flex flex-col gap-2"
              >
                {ATTENDANCE_OPTIONS.map((opt) => (
                  <Label
                    key={opt.value}
                    htmlFor={`att-${opt.value}`}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#46617a]/20 bg-white/90 px-3.5 py-2.5 text-sm font-normal text-[#3d566e] transition has-[[data-state=checked]]:border-[#46617a] has-[[data-state=checked]]:bg-[#46617a]/10"
                  >
                    <RadioGroupItem
                      value={opt.value}
                      id={`att-${opt.value}`}
                      className="border-[#46617a]/50 text-[#46617a]"
                    />
                    {opt.label}
                  </Label>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rsvp-count" className="text-[#3d566e]">
                Jumlah Tamu
              </Label>
              <Select value={count} onValueChange={setCount}>
                <SelectTrigger
                  id="rsvp-count"
                  className="w-full rounded-xl border-[#46617a]/25 bg-white/90 focus:ring-[#46617a]/40"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} Orang
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rsvp-message" className="text-[#3d566e]">
                Pesan &amp; Doa
              </Label>
              <Textarea
                id="rsvp-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tuliskan doa terbaik anda..."
                rows={3}
                className="resize-none rounded-xl border-[#46617a]/25 bg-white/90 focus-visible:ring-[#46617a]/40"
              />
            </div>

            <Button
              type="submit"
              disabled={sending}
              className="w-full gap-2 rounded-full bg-[#46617a] py-2.5 hover:bg-[#3a5268]"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <Send className="h-4 w-4" aria-hidden />
              )}
              {sending ? "Mengirim..." : "Kirim Konfirmasi"}
            </Button>
          </form>
        </div>

        {/* ── Daftar ucapan & doa ── */}
        <div
          className="mx-auto mt-5 w-full max-w-[400px] rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_18px_50px_rgba(35,52,68,0.3)] backdrop-blur-md"
          aria-label="Ucapan dan doa tamu"
        >
          <div className="flex items-center gap-2">
            <MessageCircleHeart
              className="h-5 w-5 text-[#46617a]"
              aria-hidden
            />
            <h3 className="font-elegant text-lg font-semibold tracking-wide text-[#31485e]">
              Ucapan &amp; Doa
            </h3>
            <span className="ml-auto rounded-full bg-[#46617a]/10 px-2.5 py-0.5 text-xs font-medium text-[#46617a]">
              {ucapan.length}
            </span>
          </div>

          <div className="scrollbar-thin mt-4 max-h-96 space-y-3 overflow-y-auto pr-1">
            {loadingUcapan ? (
              <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#5a7089]">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Memuat ucapan...
              </div>
            ) : ucapan.length === 0 ? (
              <p className="py-8 text-center font-elegant text-sm italic text-[#5a7089]">
                Belum ada ucapan. Jadilah yang pertama memberi doa!
              </p>
            ) : (
              ucapan.map((u) => {
                const badge =
                  ATTENDANCE_BADGE[u.attendance] ?? ATTENDANCE_BADGE.ragu;
                const initial = u.name.trim().charAt(0).toUpperCase() || "?";
                return (
                  <div
                    key={u.id}
                    className="rounded-2xl border border-[#46617a]/10 bg-white/90 p-3.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#46617a] text-sm font-semibold text-white"
                      >
                        {initial}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#3d566e]">
                          {u.name}
                        </p>
                        <p className="text-[11px] text-[#64798c]">
                          {timeAgo(u.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    {u.message && (
                      <p className="mt-2 whitespace-pre-line font-elegant text-sm leading-relaxed text-[#41556b]">
                        &ldquo;{u.message}&rdquo;
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
