"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  HelpCircle,
  Loader2,
  Pencil,
  Search,
  Trash2,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Toaster } from "@/components/ui/sonner";
import { WEDDING } from "@/lib/config";

type Guest = { id: string; code: string; name: string; createdAt: string };
type Rsvp = {
  id: string;
  name: string;
  attendance: string;
  count: number;
  message: string | null;
  createdAt: string;
};

const ATTENDANCE_BADGE: Record<string, { label: string; className: string }> = {
  hadir: { label: "Hadir", className: "bg-[#46617a] text-white" },
  tidak: { label: "Tidak Hadir", className: "bg-[#8b5e52]/15 text-[#8b5e52]" },
  ragu: { label: "Masih Ragu", className: "bg-[#a9834b]/15 text-[#a9834b]" },
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Guest Manager — panel admin buat atur nama tamu & lihat RSVP.
 * Diakses lewat /?manage (satu route dengan undangan).
 */
export default function GuestManager() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [loading, setLoading] = useState(true);

  // Form tambah
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [adding, setAdding] = useState(false);

  // Search & edit
  const [query, setQuery] = useState("");
  const [editGuest, setEditGuest] = useState<Guest | null>(null);
  const [editName, setEditName] = useState("");
  const [editCode, setEditCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Guest | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchGuests = useCallback(async () => {
    try {
      const res = await fetch("/api/guests", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data?.ok) setGuests(data.rows as Guest[]);
    } catch {
      toast.error("Gagal memuat daftar tamu");
    }
  }, []);

  const fetchRsvps = useCallback(async () => {
    try {
      const res = await fetch("/api/rsvp", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data?.ok) setRsvps(data.rows as Rsvp[]);
    } catch {
      toast.error("Gagal memuat RSVP");
    }
  }, []);

  useEffect(() => {
    Promise.all([fetchGuests(), fetchRsvps()]).finally(() =>
      setLoading(false)
    );
  }, [fetchGuests, fetchRsvps]);

  const filteredGuests = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) =>
        g.name.toLowerCase().includes(q) || g.code.toLowerCase().includes(q)
    );
  }, [guests, query]);

  const stats = useMemo(() => {
    const hadir = rsvps.filter((r) => r.attendance === "hadir");
    return {
      totalGuests: guests.length,
      hadirCount: hadir.length,
      hadirPax: hadir.reduce((sum, r) => sum + r.count, 0),
      tidakCount: rsvps.filter((r) => r.attendance === "tidak").length,
      raguCount: rsvps.filter((r) => r.attendance === "ragu").length,
      totalRsvp: rsvps.length,
    };
  }, [guests, rsvps]);

  const addGuest = async () => {
    const name = newName.trim();
    if (!name) {
      toast.error("Nama tamu wajib diisi");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, code: newCode.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data?.error ?? "Gagal tambah tamu");
      toast.success("Tamu ditambahkan", { description: `${name} — /?to=${data.guest.code}` });
      setNewName("");
      setNewCode("");
      fetchGuests();
    } catch (err) {
      toast.error("Gagal tambah tamu", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setAdding(false);
    }
  };

  const addBulk = async () => {
    const names = bulkText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) {
      toast.error("Tulis minimal satu nama (satu baris = satu tamu)");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guests: names.map((name) => ({ name })) }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data?.error ?? "Gagal tambah tamu");
      toast.success(`${data.added} tamu ditambahkan`, {
        description: data.errors?.length
          ? `Dilewati: ${data.errors.join(", ")}`
          : "Semua link undangan siap dibagikan",
      });
      setBulkText("");
      fetchGuests();
    } catch (err) {
      toast.error("Gagal tambah tamu", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setAdding(false);
    }
  };

  const openEdit = (g: Guest) => {
    setEditGuest(g);
    setEditName(g.name);
    setEditCode(g.code);
  };

  const saveEdit = async () => {
    if (!editGuest) return;
    const name = editName.trim();
    if (!name) {
      toast.error("Nama tamu wajib diisi");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/guests?id=${encodeURIComponent(editGuest.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, code: editCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data?.error ?? "Gagal simpan");
      toast.success("Perubahan disimpan");
      setEditGuest(null);
      fetchGuests();
    } catch (err) {
      toast.error("Gagal simpan perubahan", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/guests?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data?.error ?? "Gagal hapus");
      toast.success("Tamu dihapus", { description: deleteTarget.name });
      setDeleteTarget(null);
      fetchGuests();
    } catch (err) {
      toast.error("Gagal hapus tamu", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  const copyLink = async (code: string) => {
    const link = `${window.location.origin}/?to=${code}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link undangan disalin", { description: link });
    } catch {
      toast.error("Gagal menyalin link", { description: link });
    }
  };

  return (
    <div className="min-h-svh w-full bg-[#eef2f5] px-4 py-8 md:px-8">
      <Toaster position="top-center" richColors />
      <div className="mx-auto w-full max-w-4xl space-y-6">
        {/* ── Header ── */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-script text-2xl text-[#46617a]">
              The Wedding of {WEDDING.couple}
            </p>
            <h1 className="font-elegant text-2xl font-bold tracking-wide text-[#31485e]">
              Guest Manager
            </h1>
          </div>
          <Button
            asChild
            variant="outline"
            className="gap-2 rounded-full border-[#46617a]/30 text-[#46617a] hover:bg-[#46617a] hover:text-white"
          >
            <Link href="/">
              <ExternalLink className="h-4 w-4" aria-hidden />
              Lihat Undangan
            </Link>
          </Button>
        </header>

        {/* ── Statistik ── */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            {
              label: "Total Tamu",
              value: stats.totalGuests,
              icon: Users,
              tone: "text-[#46617a]",
            },
            {
              label: "Hadir",
              value: `${stats.hadirCount} (${stats.hadirPax} pax)`,
              icon: CheckCircle2,
              tone: "text-[#4d7c62]",
            },
            {
              label: "Tidak Hadir",
              value: stats.tidakCount,
              icon: XCircle,
              tone: "text-[#8b5e52]",
            },
            {
              label: "Masih Ragu",
              value: stats.raguCount,
              icon: HelpCircle,
              tone: "text-[#a9834b]",
            },
          ].map((s) => (
            <Card key={s.label} className="border-[#46617a]/15 shadow-sm">
              <CardContent className="flex items-center gap-3 p-4">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#46617a]/10 ${s.tone}`}
                >
                  <s.icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-[#64798c]">{s.label}</p>
                  <p className="truncate font-elegant text-lg font-semibold text-[#31485e]">
                    {loading ? "..." : s.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="tamu">
          <TabsList className="rounded-full bg-[#46617a]/10 p-1">
            <TabsTrigger
              value="tamu"
              className="rounded-full px-5 data-[state=active]:bg-[#46617a] data-[state=active]:text-white"
            >
              <Users className="mr-1.5 h-4 w-4" aria-hidden />
              Tamu
            </TabsTrigger>
            <TabsTrigger
              value="rsvp"
              className="rounded-full px-5 data-[state=active]:bg-[#46617a] data-[state=active]:text-white"
            >
              <CheckCircle2 className="mr-1.5 h-4 w-4" aria-hidden />
              RSVP &amp; Ucapan
            </TabsTrigger>
          </TabsList>

          {/* ── Tab Tamu ── */}
          <TabsContent value="tamu" className="mt-4 space-y-4">
            <Card className="border-[#46617a]/15 shadow-sm">
              <CardContent className="space-y-4 p-5">
                <div className="grid gap-3 md:grid-cols-[1fr_240px_auto]">
                  <div className="space-y-1.5">
                    <Label htmlFor="guest-name" className="text-[#3d566e]">
                      Nama Tamu
                    </Label>
                    <Input
                      id="guest-name"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="cth: Bapak Budi Santoso"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") addGuest();
                      }}
                      className="rounded-xl border-[#46617a]/25 focus-visible:ring-[#46617a]/40"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="guest-code" className="text-[#3d566e]">
                      Kode (opsional)
                    </Label>
                    <Input
                      id="guest-code"
                      value={newCode}
                      onChange={(e) => setNewCode(e.target.value)}
                      placeholder="otomatis dari nama"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") addGuest();
                      }}
                      className="rounded-xl border-[#46617a]/25 focus-visible:ring-[#46617a]/40"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      onClick={addGuest}
                      disabled={adding}
                      className="h-10 gap-2 rounded-xl bg-[#46617a] hover:bg-[#3a5268]"
                    >
                      {adding ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                      ) : (
                        <UserPlus className="h-4 w-4" aria-hidden />
                      )}
                      Tambah
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="guest-bulk" className="text-[#3d566e]">
                    Tambah Cepat — satu nama per baris
                  </Label>
                  <Textarea
                    id="guest-bulk"
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    placeholder={"Bapak Budi\nKeluarga Andi\nTeman SMA"}
                    rows={3}
                    className="resize-none rounded-xl border-[#46617a]/25 focus-visible:ring-[#46617a]/40"
                  />
                  <Button
                    onClick={addBulk}
                    disabled={adding || !bulkText.trim()}
                    variant="outline"
                    className="gap-2 rounded-xl border-[#46617a]/30 text-[#46617a] hover:bg-[#46617a] hover:text-white"
                  >
                    <UserPlus className="h-4 w-4" aria-hidden />
                    Tambah Semua
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-[#46617a]/15 shadow-sm">
              <CardContent className="p-5">
                <div className="relative mb-4 max-w-sm">
                  <Search
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64798c]"
                    aria-hidden
                  />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari nama atau kode tamu..."
                    className="rounded-xl border-[#46617a]/25 pl-9 focus-visible:ring-[#46617a]/40"
                    aria-label="Cari tamu"
                  />
                </div>

                {loading ? (
                  <div className="space-y-2">
                    {[...Array(4)].map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full rounded-xl" />
                    ))}
                  </div>
                ) : filteredGuests.length === 0 ? (
                  <p className="py-10 text-center font-elegant text-sm italic text-[#64798c]">
                    {guests.length === 0
                      ? "Belum ada tamu. Tambahkan tamu pertama di atas."
                      : "Tidak ada tamu yang cocok dengan pencarian."}
                  </p>
                ) : (
                  <div className="scrollbar-thin max-h-[520px] overflow-y-auto rounded-xl border border-[#46617a]/10">
                    <Table>
                      <TableHeader className="sticky top-0 bg-[#f6f8fa]">
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="text-[#3d566e]">Nama</TableHead>
                          <TableHead className="text-[#3d566e]">Kode</TableHead>
                          <TableHead className="text-[#3d566e]">
                            Link Undangan
                          </TableHead>
                          <TableHead className="text-[#3d566e]">Dibuat</TableHead>
                          <TableHead className="text-right text-[#3d566e]">
                            Aksi
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredGuests.map((g) => (
                          <TableRow key={g.id}>
                            <TableCell className="font-medium text-[#31485e]">
                              {g.name}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className="border-[#46617a]/30 font-mono text-xs text-[#46617a]"
                              >
                                {g.code}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => copyLink(g.code)}
                                className="h-8 gap-1.5 rounded-full px-3 text-xs text-[#46617a] hover:bg-[#46617a] hover:text-white"
                              >
                                <Copy className="h-3.5 w-3.5" aria-hidden />
                                Salin Link
                              </Button>
                            </TableCell>
                            <TableCell className="text-xs text-[#64798c]">
                              {formatDate(g.createdAt)}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  aria-label={`Edit ${g.name}`}
                                  onClick={() => openEdit(g)}
                                  className="h-8 w-8 text-[#46617a] hover:bg-[#46617a]/10"
                                >
                                  <Pencil className="h-4 w-4" aria-hidden />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  aria-label={`Hapus ${g.name}`}
                                  onClick={() => setDeleteTarget(g)}
                                  className="h-8 w-8 text-[#8b5e52] hover:bg-[#8b5e52]/10"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Tab RSVP ── */}
          <TabsContent value="rsvp" className="mt-4">
            <Card className="border-[#46617a]/15 shadow-sm">
              <CardContent className="p-5">
                {loading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full rounded-xl" />
                    ))}
                  </div>
                ) : rsvps.length === 0 ? (
                  <p className="py-10 text-center font-elegant text-sm italic text-[#64798c]">
                    Belum ada konfirmasi kehadiran masuk.
                  </p>
                ) : (
                  <div className="scrollbar-thin max-h-[560px] overflow-y-auto rounded-xl border border-[#46617a]/10">
                    <Table>
                      <TableHeader className="sticky top-0 bg-[#f6f8fa]">
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="text-[#3d566e]">Nama</TableHead>
                          <TableHead className="text-[#3d566e]">
                            Kehadiran
                          </TableHead>
                          <TableHead className="text-[#3d566e]">Jumlah</TableHead>
                          <TableHead className="text-[#3d566e]">
                            Pesan &amp; Doa
                          </TableHead>
                          <TableHead className="text-[#3d566e]">Waktu</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {rsvps.map((r) => {
                          const badge =
                            ATTENDANCE_BADGE[r.attendance] ??
                            ATTENDANCE_BADGE.ragu;
                          return (
                            <TableRow key={r.id}>
                              <TableCell className="font-medium text-[#31485e]">
                                {r.name}
                              </TableCell>
                              <TableCell>
                                <span
                                  className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium ${badge.className}`}
                                >
                                  {badge.label}
                                </span>
                              </TableCell>
                              <TableCell className="text-[#3d566e]">
                                {r.count} orang
                              </TableCell>
                              <TableCell className="max-w-[260px] truncate text-sm text-[#41556b]">
                                {r.message ?? "-"}
                              </TableCell>
                              <TableCell className="text-xs text-[#64798c]">
                                {formatDate(r.createdAt)}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <p className="pb-4 text-center text-xs text-[#64798c]">
          Link undangan berformat <span className="font-mono">/?to=&lt;kode-tamu&gt;</span> —
          nama tamu otomatis tampil di cover undangan.
        </p>
      </div>

      {/* ── Dialog edit tamu ── */}
      <Dialog
        open={editGuest !== null}
        onOpenChange={(open) => !open && setEditGuest(null)}
      >
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-elegant text-[#31485e]">
              Edit Tamu
            </DialogTitle>
            <DialogDescription>
              Ubah nama dan/atau kode tamu. Kode dipakai di link undangan.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-name" className="text-[#3d566e]">
                Nama
              </Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="rounded-xl border-[#46617a]/25 focus-visible:ring-[#46617a]/40"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-code" className="text-[#3d566e]">
                Kode
              </Label>
              <Input
                id="edit-code"
                value={editCode}
                onChange={(e) => setEditCode(e.target.value)}
                className="rounded-xl border-[#46617a]/25 font-mono focus-visible:ring-[#46617a]/40"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditGuest(null)}>
              Batal
            </Button>
            <Button
              onClick={saveEdit}
              disabled={saving}
              className="gap-2 rounded-full bg-[#46617a] hover:bg-[#3a5268]"
            >
              {saving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              )}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── AlertDialog hapus tamu ── */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-elegant text-[#31485e]">
              Hapus tamu?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.name} akan dihapus permanen. Link undangan dengan
              kode &ldquo;{deleteTarget?.code}&rdquo; tidak akan berfungsi lagi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmDelete();
              }}
              disabled={deleting}
              className="gap-2 bg-[#8b5e52] hover:bg-[#7a5046]"
            >
              {deleting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              )}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
