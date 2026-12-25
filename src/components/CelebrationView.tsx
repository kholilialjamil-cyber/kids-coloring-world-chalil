import React, { useMemo, useState } from "react";
import { BookImage, Download, RotateCcw, Save, Star } from "lucide-react";
import type { ColoringPage } from "../types/coloring";
import { triggerPngDownload } from "../utils/exportImage";
import { soundEngine } from "../utils/sound";
import { PRAISE_MESSAGES } from "../utils/storage";
import { ConfettiBurst } from "./ConfettiBurst";

interface CelebrationViewProps {
  page: ColoringPage;
  compositeDataUrl: string;
  starsEarned: number;
  isDailyBonus: boolean;
  onColorAgain: () => void;
  onPickAnother: () => void;
  onSaveArtwork: () => void;
}

export const CelebrationView: React.FC<CelebrationViewProps> = ({
  page,
  compositeDataUrl,
  starsEarned,
  isDailyBonus,
  onColorAgain,
  onPickAnother,
  onSaveArtwork,
}) => {
  const [savedNotice, setSavedNotice] = useState(false);

  const praiseText = useMemo(() => {
    const idx = (page.title.length + starsEarned) % PRAISE_MESSAGES.length;
    return PRAISE_MESSAGES[idx];
  }, [page.title, starsEarned]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-100 via-sky-50 to-emerald-50 flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      <ConfettiBurst active />

      <div className="toy-card rounded-[2.25rem] max-w-2xl w-full p-6 sm:p-9 text-center animate-pop-in relative z-10">
        <p className="font-display font-bold text-sm sm:text-base text-emerald-700">
          {praiseText}
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 mt-1 leading-tight">
          SELAMAT! KAMU HEBAT!
        </h1>

        {/* Earned Stars */}
        <div className="mt-5 flex items-center justify-center gap-3">
          {[1, 2, 3].map((n) => {
            const earned = n <= starsEarned;
            return (
              <Star
                key={n}
                className={`w-12 h-12 sm:w-14 sm:h-14 ${
                  earned
                    ? "fill-amber-400 text-amber-500 animate-star-bounce"
                    : "fill-slate-100 text-slate-300"
                }`}
                style={{ animationDelay: `${n * 140}ms` }}
              />
            );
          })}
        </div>

        {isDailyBonus && (
          <p className="mt-2 font-display font-bold text-sm text-amber-700">
            +1 Bintang Bonus Tantangan Harian!
          </p>
        )}

        {/* Finished Artwork Frame */}
        <div className="mt-6 bg-white p-3 rounded-3xl border-4 border-sky-200 shadow-inner max-w-md mx-auto">
          <img
            src={compositeDataUrl}
            alt={`Hasil mewarnai ${page.title}`}
            className="w-full aspect-[4/3] object-contain rounded-2xl"
          />
        </div>

        {savedNotice && (
          <p className="mt-3 text-sm font-bold text-emerald-600 animate-pop-in">
            Karyamu sudah tersimpan di galeri Karyaku!
          </p>
        )}

        {/* Required Action Buttons */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onColorAgain();
            }}
            className="btn-3d btn-3d-white rounded-2xl px-5 py-3 flex items-center gap-2 font-bold cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-5 h-5 text-sky-600" />
            <span>Warnai Lagi</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onPickAnother();
            }}
            className="btn-3d btn-3d-sky rounded-2xl px-5 py-3 flex items-center gap-2 font-bold cursor-pointer whitespace-nowrap"
          >
            <BookImage className="w-5 h-5" />
            <span>Pilih Gambar Lain</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onSaveArtwork();
              setSavedNotice(true);
            }}
            className="btn-3d btn-3d-coral rounded-2xl px-5 py-3 flex items-center gap-2 font-bold cursor-pointer whitespace-nowrap"
          >
            <Save className="w-5 h-5" />
            <span>Simpan Karya</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              triggerPngDownload(compositeDataUrl, page.title);
            }}
            className="btn-3d btn-3d-mint rounded-2xl px-5 py-3 flex items-center gap-2 font-bold cursor-pointer whitespace-nowrap"
          >
            <Download className="w-5 h-5" />
            <span>Unduh PNG</span>
          </button>
        </div>

        <p className="mt-5 text-[11px] font-bold text-slate-400">
          Kids Coloring World · © 2026 Kholili Digital
        </p>
      </div>
    </div>
  );
};
