import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Compass,
  Dices,
  Download,
  FolderHeart,
  Grid3x3,
  Hash,
  MessageCircleQuestion,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import { CATEGORIES, CATEGORY_LABEL_MAP, type GameProgress, type SavedArtwork } from "../types/coloring";
import { triggerPngDownload } from "../utils/exportImage";
import { soundEngine } from "../utils/sound";
import { ACHIEVEMENTS } from "../utils/storage";
import { BrandLogo } from "./BrandLogo";
import { ConfirmModal } from "./ConfirmModal";

interface ParentsViewProps {
  progress: GameProgress;
  artworks: SavedArtwork[];
  embedded?: boolean;
  onBack: () => void;
  onResetAll: () => void;
}

export const ParentsView: React.FC<ParentsViewProps> = ({
  progress,
  artworks,
  embedded = false,
  onBack,
  onResetAll,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const unlockedCount = useMemo(
    () => ACHIEVEMENTS.filter((a) => a.check(progress, artworks.length)).length,
    [progress, artworks.length],
  );

  const maxCategoryCount = useMemo(() => {
    const vals = Object.values(progress.categoryCounts).map((v) => v || 0);
    return Math.max(1, ...vals);
  }, [progress.categoryCounts]);

  return (
    <div className={embedded ? "space-y-7" : "min-h-screen bg-slate-50"}>
      {!embedded && (
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onBack();
                }}
                className="btn-3d btn-3d-white rounded-xl p-2 cursor-pointer"
                aria-label="Kembali ke beranda"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="hidden sm:block">
                <BrandLogo compact />
              </div>
              <h1 className="sm:hidden font-display font-bold text-lg text-slate-900">
                Ruang Orang Tua
              </h1>
            </div>

            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs sm:text-sm font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl px-3.5 py-2 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Progres</span>
            </button>
          </div>
        </header>
      )}

      <div className={embedded ? "space-y-7" : "max-w-6xl mx-auto px-4 sm:px-8 py-7 sm:py-9 space-y-8"}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Ringkasan Aktivitas Anak
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Pantau perkembangan kreativitas, bintang, game tambahan, dan koleksi gambar. Semua data tersimpan lokal di perangkat ini.
              </p>
            </div>
          </div>

          {embedded && (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs sm:text-sm font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl px-3.5 py-2 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Progres</span>
            </button>
          )}
        </div>

        {/* Summary Metrics Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <Trophy className="w-6 h-6 text-emerald-600" />
            <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
              {progress.totalCompleted}
            </p>
            <p className="text-sm text-slate-600">Gambar selesai diwarnai</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
            <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
              {progress.totalStars}
            </p>
            <p className="text-sm text-slate-600">Bintang terkumpul</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <FolderHeart className="w-6 h-6 text-sky-600" />
            <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
              {artworks.length}
            </p>
            <p className="text-sm text-slate-600">Karya tersimpan</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <Sparkles className="w-6 h-6 text-pink-500" />
            <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
              {progress.aiGeneratedCount}
            </p>
            <p className="text-sm text-slate-600">Gambar dibuat AI · {unlockedCount}/{ACHIEVEMENTS.length} lencana</p>
          </div>
        </section>

        {/* Extra Games Activity Breakdown */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-display text-xl font-bold text-slate-900">
            Aktivitas Game Tambahan
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Jumlah kemenangan dari Ular Tangga, Labirin, Cari Kata, Tic-Tac-Toe, Sudoku, dan Tebak Kata
          </p>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { id: "maze" as const, label: "Labirin", icon: <Compass className="w-5 h-5 text-orange-600" />, bg: "bg-orange-50 border-orange-200" },
              { id: "wordsearch" as const, label: "Cari Kata", icon: <Search className="w-5 h-5 text-sky-600" />, bg: "bg-sky-50 border-sky-200" },
              { id: "tictactoe" as const, label: "Tic-Tac-Toe", icon: <Grid3x3 className="w-5 h-5 text-pink-600" />, bg: "bg-pink-50 border-pink-200" },
              { id: "sudoku" as const, label: "Sudoku", icon: <Hash className="w-5 h-5 text-emerald-600" />, bg: "bg-emerald-50 border-emerald-200" },
              { id: "hangman" as const, label: "Tebak Kata", icon: <MessageCircleQuestion className="w-5 h-5 text-purple-600" />, bg: "bg-purple-50 border-purple-200" },
              { id: "snakesladders" as const, label: "Ular Tangga", icon: <Dices className="w-5 h-5 text-rose-600" />, bg: "bg-rose-50 border-rose-200" },
            ].map((game) => (
              <div
                key={game.id}
                className={`rounded-2xl border p-4 flex flex-col gap-2 ${game.bg}`}
              >
                {game.icon}
                <p className="font-display text-2xl font-bold text-slate-900 tabular-nums leading-none">
                  {progress.extraGameWins?.[game.id] || 0}×
                </p>
                <p className="text-xs font-bold text-slate-600">{game.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Category Progress Breakdown */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-display text-xl font-bold text-slate-900">
            Progres per Kategori
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Lihat tema gambar yang paling sering diwarnai anak
          </p>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {CATEGORIES.map((cat) => {
              const count = progress.categoryCounts[cat.id] || 0;
              const pct = count > 0 ? Math.max(8, Math.round((count / maxCategoryCount) * 100)) : 0;
              return (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-slate-700">{cat.label}</span>
                    <span className="text-slate-500 font-semibold tabular-nums">{count} karya</span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Saved Artwork Collection */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-display text-xl font-bold text-slate-900">
            Koleksi Hasil Karya Anak
          </h3>
          {artworks.length === 0 ? (
            <p className="text-sm text-slate-500 mt-3">
              Belum ada karya tersimpan. Setelah anak selesai mewarnai dan menyimpan gambar, hasilnya akan tampil di sini.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {artworks.map((art) => (
                <div
                  key={art.id}
                  className="border border-slate-200 rounded-2xl overflow-hidden flex flex-col bg-slate-50/40"
                >
                  <div className="aspect-[4/3] bg-white border-b border-slate-200">
                    <img
                      src={art.thumbnailDataUrl}
                      alt={art.title}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-slate-900 truncate">
                        {art.title}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {CATEGORY_LABEL_MAP[art.category]} · {art.starsEarned} bintang
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerPngDownload(art.thumbnailDataUrl, art.title)}
                      className="p-2 rounded-xl bg-white hover:bg-sky-50 border border-slate-200 text-sky-700 cursor-pointer shrink-0"
                      title="Unduh PNG"
                      aria-label={`Unduh ${art.title}`}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmModal
        open={confirmReset}
        title="Reset Semua Progres?"
        description="Semua karya tersimpan, bintang, dan riwayat aktivitas di perangkat ini akan dihapus. Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya, Reset"
        danger
        onConfirm={() => {
          setConfirmReset(false);
          onResetAll();
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
};
