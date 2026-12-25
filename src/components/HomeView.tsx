import React, { useState } from "react";
import {
  BookImage,
  FolderHeart,
  Play,
  ShieldCheck,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { soundEngine } from "../utils/sound";
import { BrandLogo } from "./BrandLogo";

interface HomeViewProps {
  totalStars: number;
  artworksCount: number;
  muted: boolean;
  onToggleMute: () => void;
  onStartNow: () => void;
  onOpenGallery: () => void;
  onOpenArtworks: () => void;
  onOpenChallenge: () => void;
  onOpenParents: () => void;
}

const HERO_BG = "/src/assets/images/hero_coloring_world_1797936601191.jpg";
const MASCOT_IMG = "/src/assets/images/mascot_kid_painter_1797936602392.jpg";

export const HomeView: React.FC<HomeViewProps> = ({
  totalStars,
  artworksCount,
  muted,
  onToggleMute,
  onStartNow,
  onOpenGallery,
  onOpenArtworks,
  onOpenChallenge,
  onOpenParents,
}) => {
  const [mascotError, setMascotError] = useState(false);

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-100">
      {/* Illustrated Cartoon World Backdrop */}
      <img
        src={HERO_BG}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none select-none"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-sky-100/75 via-white/35 to-sky-100/40 pointer-events-none"
        aria-hidden="true"
      />

      {/* Animated Floating Clouds & Twinkling Stars */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 180 80"
          className="absolute top-12 left-[6%] w-32 sm:w-44 opacity-85 animate-drift-cloud"
        >
          <path
            d="M36 68 C16 68 8 50 24 40 C30 16 64 12 80 30 C98 14 134 22 138 46 C158 50 152 68 134 68 Z"
            fill="#FFFFFF"
          />
        </svg>
        <svg
          viewBox="0 0 180 80"
          className="absolute top-20 right-[8%] w-28 sm:w-40 opacity-80 animate-drift-cloud"
          style={{ animationDelay: "-5s" }}
        >
          <path
            d="M36 68 C16 68 8 50 24 40 C30 16 64 12 80 30 C98 14 134 22 138 46 C158 50 152 68 134 68 Z"
            fill="#FFFFFF"
          />
        </svg>
        <svg
          viewBox="0 0 48 48"
          className="absolute top-28 left-[46%] w-9 h-9 animate-twinkle-star"
        >
          <polygon
            points="24,2 30,17 46,18 34,29 37,45 24,36 11,45 14,29 2,18 18,17"
            fill="#FACC15"
            stroke="#FFFFFF"
            strokeWidth="3"
          />
        </svg>
        <svg
          viewBox="0 0 48 48"
          className="hidden sm:block absolute bottom-32 left-[8%] w-10 h-10 animate-twinkle-star"
          style={{ animationDelay: "-1.3s" }}
        >
          <polygon
            points="24,2 30,17 46,18 34,29 37,45 24,36 11,45 14,29 2,18 18,17"
            fill="#F472B6"
            stroke="#FFFFFF"
            strokeWidth="3"
          />
        </svg>
      </div>

      {/* Minimal Top Utility Bar (No heavy navbar) */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-5 sm:px-8 pt-5">
        <div className="flex items-center gap-2 bg-white/90 border-2 border-sky-200 rounded-2xl px-3.5 py-2 shadow-sm">
          <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
          <span className="font-display font-bold text-slate-900 tabular-nums text-sm sm:text-base">
            {totalStars} Bintang
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenParents();
            }}
            className="btn-3d btn-3d-white rounded-2xl px-3.5 py-2 flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4 text-sky-600" />
            <span>Orang Tua</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="btn-3d btn-3d-white rounded-2xl p-2.5 cursor-pointer"
            aria-label={muted ? "Aktifkan suara" : "Matikan suara"}
          >
            {muted ? (
              <VolumeX className="w-5 h-5 text-slate-500" />
            ) : (
              <Volume2 className="w-5 h-5 text-sky-600" />
            )}
          </button>
        </div>
      </header>

      {/* Main Centered Hero Stage */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-8 py-6">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Logo Lockup, Tagline, and 4 Playful Main Buttons */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="w-full flex justify-center lg:justify-start">
              <BrandLogo />
            </div>

            <p className="mt-3 font-display font-semibold text-lg sm:text-2xl text-sky-950 bg-white/75 px-4 py-1.5 rounded-2xl border border-white max-w-xl">
              Warnai Dunia Imajinasi dan Kreativitasmu!
            </p>

            {/* Primary CTA Grid */}
            <div className="mt-7 w-full max-w-lg grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onStartNow();
                }}
                className="btn-3d btn-3d-coral sm:col-span-2 rounded-3xl px-6 py-4 flex items-center justify-center gap-3 text-lg sm:text-xl font-bold tracking-wide cursor-pointer whitespace-nowrap"
              >
                <Play className="w-6 h-6 fill-white" />
                <span>MULAI MEWARNAI</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenGallery();
                }}
                className="btn-3d btn-3d-sky rounded-2xl px-5 py-3.5 flex items-center justify-center gap-2.5 text-base font-bold cursor-pointer whitespace-nowrap"
              >
                <BookImage className="w-5 h-5" />
                <span>KOLEKSI GAMBAR</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenArtworks();
                }}
                className="btn-3d btn-3d-mint rounded-2xl px-5 py-3.5 flex items-center justify-center gap-2.5 text-base font-bold cursor-pointer whitespace-nowrap"
              >
                <FolderHeart className="w-5 h-5" />
                <span>KARYAKU {artworksCount > 0 ? `(${artworksCount})` : ""}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenChallenge();
                }}
                className="btn-3d btn-3d-amber sm:col-span-2 rounded-2xl px-5 py-3.5 flex items-center justify-center gap-2.5 text-base font-bold cursor-pointer whitespace-nowrap"
              >
                <Trophy className="w-5 h-5" />
                <span>TANTANGAN MEWARNAI</span>
              </button>
            </div>

            <p className="mt-5 text-xs sm:text-sm font-bold text-sky-900/75">
              Klik area untuk isi warna · Kuas bebas · AI Generator · Ramah usia 3–10 tahun
            </p>
          </div>

          {/* Right: 3D Cartoon Kid Painter Mascot */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="animate-float-slow relative">
              <div className="bg-white p-3 sm:p-4 rounded-[2.5rem] shadow-[0_14px_0_rgba(14,165,233,0.28),0_26px_44px_rgba(3,105,161,0.2)] border-4 border-white rotate-2 max-w-[300px] sm:max-w-[360px] w-full">
                {!mascotError ? (
                  <img
                    src={MASCOT_IMG}
                    alt="Maskot anak pelukis 3D Kids Coloring World"
                    referrerPolicy="no-referrer"
                    onError={() => setMascotError(true)}
                    className="w-full aspect-square object-cover rounded-[1.85rem] bg-sky-200"
                  />
                ) : (
                  <div className="w-full aspect-square rounded-[1.85rem] bg-gradient-to-br from-sky-200 to-amber-100 flex items-center justify-center text-sky-900 font-display font-bold text-2xl p-6 text-center">
                    Selamat Datang!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
