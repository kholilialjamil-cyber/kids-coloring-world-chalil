import React, { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Palette,
  Play,
  Sparkles,
  Star,
  Sun,
  Trophy,
} from "lucide-react";
import {
  CATEGORY_LABEL_MAP,
  DIFFICULTY_LABEL_MAP,
  type AchievementDef,
  type ColoringPage,
  type GameProgress,
} from "../types/coloring";
import { soundEngine } from "../utils/sound";
import { ACHIEVEMENTS, getTodayKey } from "../utils/storage";
import { BrandLogo } from "./BrandLogo";
import { ColoringSvg } from "./ColoringSvg";

interface ChallengeViewProps {
  dailyPage: ColoringPage;
  progress: GameProgress;
  artworksCount: number;
  embedded?: boolean;
  onBack: () => void;
  onStartChallenge: (page: ColoringPage) => void;
}

const TROPHY_IMG = "/src/assets/images/challenge_trophy_badge_1797936602442.jpg";

function renderBadgeIcon(icon: AchievementDef["icon"], unlocked: boolean) {
  const cls = `w-7 h-7 ${unlocked ? "text-amber-500" : "text-slate-400"}`;
  switch (icon) {
    case "star":
      return <Star className={`${cls} ${unlocked ? "fill-amber-400" : ""}`} />;
    case "palette":
      return <Palette className={cls} />;
    case "trophy":
      return <Trophy className={cls} />;
    case "sparkles":
      return <Sparkles className={cls} />;
    case "crown":
      return <Crown className={cls} />;
    case "sun":
      return <Sun className={cls} />;
  }
}

export const ChallengeView: React.FC<ChallengeViewProps> = ({
  dailyPage,
  progress,
  artworksCount,
  embedded = false,
  onBack,
  onStartChallenge,
}) => {
  const [trophyError, setTrophyError] = useState(false);
  const todayCompleted = progress.dailyCompletedDates.includes(getTodayKey());

  return (
    <div className={embedded ? "space-y-8" : "min-h-screen bg-gradient-to-b from-amber-50 via-sky-50 to-white"}>
      {!embedded && (
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b-2 border-sky-200 px-4 sm:px-8 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onBack();
                }}
                className="btn-3d btn-3d-white rounded-xl p-2.5 cursor-pointer"
                aria-label="Kembali ke beranda"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="hidden sm:block">
                <BrandLogo compact />
              </div>
              <h1 className="sm:hidden font-display font-bold text-lg text-slate-900">
                Tantangan
              </h1>
            </div>

            <div className="flex items-center gap-2 bg-amber-100 border-2 border-amber-300 rounded-2xl px-4 py-1.5">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
              <span className="font-display font-bold text-amber-950 tabular-nums">
                {progress.totalStars} Bintang
              </span>
            </div>
          </div>
        </header>
      )}

      <div className={embedded ? "space-y-8" : "max-w-6xl mx-auto px-4 sm:px-8 py-7 sm:py-10 space-y-10"}>
        {/* Daily Challenge Hero Card */}
        <section className="toy-card rounded-[2rem] p-6 sm:p-8 bg-gradient-to-br from-amber-50/70 via-white to-sky-50">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-3">
                {!trophyError ? (
                  <img
                    src={TROPHY_IMG}
                    alt="Piala bintang emas"
                    referrerPolicy="no-referrer"
                    onError={() => setTrophyError(true)}
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-200 shadow-sm bg-amber-50"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-amber-100 flex items-center justify-center">
                    <Trophy className="w-8 h-8 text-amber-500" />
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold text-amber-700">
                    Tantangan Mewarnai Harian
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                    {dailyPage.title}
                  </h2>
                </div>
              </div>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Selesaikan gambar tantangan hari ini untuk meraih bonus bintang emas ekstra dan membuka lencana Juara Harian!
              </p>

              <p className="text-xs font-bold text-slate-500">
                {dailyPage.series === "dinosaurus-ceria"
                  ? "Dinosaurus Ceria · "
                  : dailyPage.series === "seri-islami"
                    ? "Seri Islami · "
                    : dailyPage.series === "benda-sehari-hari"
                      ? "Benda Sehari-Hari · "
                      : dailyPage.series === "seri-profesi"
                        ? "Seri Profesi · "
                        : dailyPage.series === "bawah-laut"
                          ? "Bawah Laut · "
                          : dailyPage.series === "karakter-kartun"
                            ? "Karakter Kartun · "
                            : dailyPage.series === "rumah-bangunan"
                              ? "Rumah & Bangunan · "
                              : dailyPage.series === "pemandangan-indah"
                                ? "Pemandangan Indah · "
                                : dailyPage.series === "sayuran-ceria"
                                  ? "Sayuran Ceria · "
                                  : dailyPage.series === "tracing-kendaraan"
                                    ? "Vehicle Tracing · "
                                    : dailyPage.series === "tracing-buah"
                                      ? "Fruits Tracing · "
                                      : dailyPage.series === "tracing-hewan" || dailyPage.isTracing
                                        ? "Animal Tracing · "
                                        : dailyPage.is3D
                                          ? "Ilustrasi 3D · "
                                          : ""}
                {CATEGORY_LABEL_MAP[dailyPage.category]} · {DIFFICULTY_LABEL_MAP[dailyPage.difficulty]}
                {dailyPage.imageUrl ? "" : ` · ${dailyPage.regions.length} area tertutup`}
              </p>

              {todayCompleted ? (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <div className="flex items-center gap-2 text-emerald-700 font-display font-bold text-base">
                    <CheckCircle2 className="w-6 h-6" />
                    <span>Hebat! Tantangan hari ini selesai!</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onStartChallenge(dailyPage);
                    }}
                    className="btn-3d btn-3d-sky rounded-2xl px-5 py-3 text-sm font-bold cursor-pointer"
                  >
                    Warnai Lagi
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onStartChallenge(dailyPage);
                  }}
                  className="btn-3d btn-3d-coral rounded-2xl px-7 py-4 flex items-center gap-2.5 text-lg font-bold cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-white" />
                  <span>Mulai Tantangan</span>
                </button>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="bg-white border-4 border-amber-200 rounded-3xl overflow-hidden shadow-md aspect-[4/3] p-2">
                {dailyPage.imageUrl ? (
                  <img
                    src={dailyPage.imageUrl}
                    alt={dailyPage.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <ColoringSvg page={dailyPage} className="w-full h-full block" />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Achievements / Pencapaian */}
        <section>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Koleksi Pencapaian
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Terus mewarnai untuk membuka semua lencana bintang!
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = ach.check(progress, artworksCount);
              return (
                <div
                  key={ach.id}
                  className={`rounded-3xl p-5 border-2 flex items-start gap-4 transition-all ${
                    unlocked
                      ? "bg-white border-amber-300 shadow-[0_4px_0_#fde68a]"
                      : "bg-slate-50 border-slate-200 opacity-75"
                  }`}
                >
                  <div
                    className={`w-14 h-14 rounded-2xl shrink-0 flex items-center justify-center ${
                      unlocked ? "bg-amber-100" : "bg-slate-200/80"
                    }`}
                  >
                    {renderBadgeIcon(ach.icon, unlocked)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-display font-bold text-lg text-slate-900 leading-snug">
                        {ach.title}
                      </h4>
                      {unlocked && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{ach.description}</p>
                    <p className={`text-xs font-bold mt-2 ${unlocked ? "text-emerald-600" : "text-slate-400"}`}>
                      {unlocked ? "Berhasil diraih" : "Belum terbuka"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
