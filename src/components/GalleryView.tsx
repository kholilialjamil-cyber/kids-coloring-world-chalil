import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Sparkles, Star, Trash2 } from "lucide-react";
import {
  CATEGORIES,
  CATEGORY_LABEL_MAP,
  DIFFICULTY_LABEL_MAP,
  type ColoringPage,
  type Difficulty,
  type GalleryFilter,
} from "../types/coloring";
import { soundEngine } from "../utils/sound";
import { BrandLogo } from "./BrandLogo";
import { ColoringSvg } from "./ColoringSvg";

interface GalleryViewProps {
  pages: ColoringPage[];
  completedPageIds: string[];
  totalStars: number;
  initialFilter?: GalleryFilter;
  embedded?: boolean;
  onFilterChange?: (filter: GalleryFilter) => void;
  onBack: () => void;
  onSelectPage: (page: ColoringPage) => void;
  onOpenAIGenerator: () => void;
  onDeleteAIPage: (pageId: string) => void;
}

type LevelFilter = "all" | Difficulty;

const FILTER_TITLES: Partial<Record<GalleryFilter, string>> = {
  all: "Semua Seri Mewarnai",
  "3d": "Seri Spesial 3D",
  "tracing-hewan": "Seri Animal Tracing",
  "tracing-buah": "Seri Fruits Tracing",
  "tracing-kendaraan": "Seri Vehicle Tracing",
  "sayuran-ceria": "Seri Sayuran Ceria",
  "pemandangan-indah": "Seri Pemandangan Indah",
  "rumah-bangunan": "Seri Rumah & Bangunan",
  "karakter-kartun": "Seri Karakter Kartun",
  "bawah-laut": "Seri Dunia Bawah Laut",
  "seri-profesi": "Seri Profesi",
  "benda-sehari-hari": "Seri Benda Sehari-Hari",
  "seri-islami": "Seri Islami untuk Anak",
  "dinosaurus-ceria": "Seri Dinosaurus Ceria",
  ai: "Seri Kreasi AI",
};

export const GalleryView: React.FC<GalleryViewProps> = ({
  pages,
  completedPageIds,
  totalStars,
  initialFilter = "all",
  embedded = false,
  onFilterChange,
  onBack,
  onSelectPage,
  onOpenAIGenerator,
  onDeleteAIPage,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<GalleryFilter>(initialFilter);
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("all");

  useEffect(() => {
    setCategoryFilter(initialFilter);
    setLevelFilter("all");
  }, [initialFilter]);

  const selectCategoryFilter = (next: GalleryFilter) => {
    setCategoryFilter(next);
    onFilterChange?.(next);
  };

  const aiCount = useMemo(() => pages.filter((p) => p.isAI).length, [pages]);
  const count3D = useMemo(() => pages.filter((p) => p.series === "3d").length, [pages]);
  const countTracingHewan = useMemo(
    () => pages.filter((p) => p.series === "tracing-hewan").length,
    [pages],
  );
  const countTracingBuah = useMemo(
    () => pages.filter((p) => p.series === "tracing-buah").length,
    [pages],
  );
  const countTracingKendaraan = useMemo(
    () => pages.filter((p) => p.series === "tracing-kendaraan").length,
    [pages],
  );
  const countSayuranCeria = useMemo(
    () => pages.filter((p) => p.series === "sayuran-ceria").length,
    [pages],
  );
  const countPemandanganIndah = useMemo(
    () => pages.filter((p) => p.series === "pemandangan-indah").length,
    [pages],
  );
  const countRumahBangunan = useMemo(
    () => pages.filter((p) => p.series === "rumah-bangunan").length,
    [pages],
  );
  const countKarakterKartun = useMemo(
    () => pages.filter((p) => p.series === "karakter-kartun").length,
    [pages],
  );
  const countBawahLaut = useMemo(
    () => pages.filter((p) => p.series === "bawah-laut").length,
    [pages],
  );
  const countSeriProfesi = useMemo(
    () => pages.filter((p) => p.series === "seri-profesi").length,
    [pages],
  );
  const countBendaSehariHari = useMemo(
    () => pages.filter((p) => p.series === "benda-sehari-hari").length,
    [pages],
  );
  const countSeriIslami = useMemo(
    () => pages.filter((p) => p.series === "seri-islami").length,
    [pages],
  );
  const countDinosaurusCeria = useMemo(
    () => pages.filter((p) => p.series === "dinosaurus-ceria").length,
    [pages],
  );

  const filteredPages = useMemo(() => {
    return pages.filter((p) => {
      if (categoryFilter === "3d" && p.series !== "3d") return false;
      if (categoryFilter === "tracing-hewan" && p.series !== "tracing-hewan") return false;
      if (categoryFilter === "tracing-buah" && p.series !== "tracing-buah") return false;
      if (categoryFilter === "tracing-kendaraan" && p.series !== "tracing-kendaraan") return false;
      if (categoryFilter === "sayuran-ceria" && p.series !== "sayuran-ceria") return false;
      if (categoryFilter === "pemandangan-indah" && p.series !== "pemandangan-indah") return false;
      if (categoryFilter === "rumah-bangunan" && p.series !== "rumah-bangunan") return false;
      if (categoryFilter === "karakter-kartun" && p.series !== "karakter-kartun") return false;
      if (categoryFilter === "bawah-laut" && p.series !== "bawah-laut") return false;
      if (categoryFilter === "seri-profesi" && p.series !== "seri-profesi") return false;
      if (categoryFilter === "benda-sehari-hari" && p.series !== "benda-sehari-hari") return false;
      if (categoryFilter === "seri-islami" && p.series !== "seri-islami") return false;
      if (categoryFilter === "dinosaurus-ceria" && p.series !== "dinosaurus-ceria") return false;
      if (categoryFilter === "ai" && !p.isAI) return false;
      if (
        categoryFilter !== "all" &&
        categoryFilter !== "3d" &&
        categoryFilter !== "tracing-hewan" &&
        categoryFilter !== "tracing-buah" &&
        categoryFilter !== "tracing-kendaraan" &&
        categoryFilter !== "sayuran-ceria" &&
        categoryFilter !== "pemandangan-indah" &&
        categoryFilter !== "rumah-bangunan" &&
        categoryFilter !== "karakter-kartun" &&
        categoryFilter !== "bawah-laut" &&
        categoryFilter !== "seri-profesi" &&
        categoryFilter !== "benda-sehari-hari" &&
        categoryFilter !== "seri-islami" &&
        categoryFilter !== "dinosaurus-ceria" &&
        categoryFilter !== "ai" &&
        p.category !== categoryFilter
      ) {
        return false;
      }
      if (levelFilter !== "all" && p.difficulty !== levelFilter) return false;
      return true;
    });
  }, [pages, categoryFilter, levelFilter]);

  const headingTitle =
    FILTER_TITLES[categoryFilter] ||
    (categoryFilter in CATEGORY_LABEL_MAP
      ? `Seri ${CATEGORY_LABEL_MAP[categoryFilter as keyof typeof CATEGORY_LABEL_MAP]}`
      : "Pilih Seri Mewarnai");

  return (
    <div
      className={
        embedded
          ? "space-y-6"
          : "min-h-screen bg-gradient-to-b from-sky-100 via-sky-50 to-white"
      }
    >
      {!embedded && (
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b-2 border-sky-200 px-4 sm:px-8 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onBack();
                }}
                className="btn-3d btn-3d-white rounded-xl p-2.5 cursor-pointer shrink-0"
                aria-label="Kembali ke beranda"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="hidden sm:block">
                <BrandLogo compact />
              </div>
              <h1 className="sm:hidden font-display font-bold text-lg text-slate-900 truncate">
                Koleksi Gambar
              </h1>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden md:flex items-center gap-1.5 text-sm font-display font-bold text-slate-800 tabular-nums">
                <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
                <span>{totalStars}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenAIGenerator();
                }}
                className="btn-3d btn-3d-pink rounded-2xl px-4 py-2.5 flex items-center gap-2 text-sm font-bold cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                <span>Buat Gambar AI</span>
              </button>
            </div>
          </div>
        </header>
      )}

      <div className={embedded ? "" : "max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8"}>
        {/* Heading & Level Segmented Filter */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {headingTitle}
            </h2>
            <p className="text-slate-600 mt-1 text-sm sm:text-base tabular-nums">
              {filteredPages.length} gambar siap diwarnai di seri ini
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-sky-200/70 rounded-2xl self-start">
            {(
              [
                { id: "all", label: "Semua Level" },
                { id: "mudah", label: "Mudah" },
                { id: "sedang", label: "Sedang" },
                { id: "sulit", label: "Sulit" },
              ] as { id: LevelFilter; label: string }[]
            ).map((lv) => (
              <button
                key={lv.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setLevelFilter(lv.id);
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  levelFilter === lv.id
                    ? "bg-white text-sky-900 shadow-sm"
                    : "text-sky-800 hover:text-sky-950"
                }`}
              >
                {lv.label}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Two-Row Separated Filter Controls */}
        <div className="mt-6 space-y-3 bg-white/90 border-2 border-sky-200/80 rounded-3xl p-4">
          {/* Row 1: Special Series */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 mr-1">Seri Spesial:</span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("all");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "all"
                  ? "bg-sky-500 text-white border-sky-600 shadow-sm"
                  : "bg-white text-slate-700 border-sky-200 hover:border-sky-400"
              }`}
            >
              Semua ({pages.length})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("3d");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 flex items-center gap-1.5 ${
                categoryFilter === "3d"
                  ? "bg-amber-500 text-white border-amber-600 shadow-sm"
                  : "bg-amber-50 text-amber-800 border-amber-300 hover:border-amber-500"
              }`}
            >
              <Star
                className={`w-4 h-4 ${
                  categoryFilter === "3d" ? "fill-white text-white" : "fill-amber-400 text-amber-500"
                }`}
              />
              <span>Spesial 3D ({count3D})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("tracing-hewan");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "tracing-hewan"
                  ? "bg-emerald-500 text-white border-emerald-600 shadow-sm"
                  : "bg-emerald-50 text-emerald-800 border-emerald-300 hover:border-emerald-500"
              }`}
            >
              Animal Tracing ({countTracingHewan})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("tracing-buah");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "tracing-buah"
                  ? "bg-sky-600 text-white border-sky-700 shadow-sm"
                  : "bg-sky-50 text-sky-800 border-sky-300 hover:border-sky-500"
              }`}
            >
              Fruits Tracing ({countTracingBuah})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("tracing-kendaraan");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "tracing-kendaraan"
                  ? "bg-orange-500 text-white border-orange-600 shadow-sm"
                  : "bg-orange-50 text-orange-800 border-orange-300 hover:border-orange-500"
              }`}
            >
              Vehicle Tracing ({countTracingKendaraan})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("sayuran-ceria");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "sayuran-ceria"
                  ? "bg-green-600 text-white border-green-700 shadow-sm"
                  : "bg-green-50 text-green-800 border-green-300 hover:border-green-500"
              }`}
            >
              Sayuran Ceria ({countSayuranCeria})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("pemandangan-indah");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "pemandangan-indah"
                  ? "bg-cyan-600 text-white border-cyan-700 shadow-sm"
                  : "bg-cyan-50 text-cyan-800 border-cyan-300 hover:border-cyan-500"
              }`}
            >
              Pemandangan Indah ({countPemandanganIndah})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("rumah-bangunan");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "rumah-bangunan"
                  ? "bg-amber-600 text-white border-amber-700 shadow-sm"
                  : "bg-amber-50 text-amber-800 border-amber-300 hover:border-amber-500"
              }`}
            >
              Rumah & Bangunan ({countRumahBangunan})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("karakter-kartun");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "karakter-kartun"
                  ? "bg-pink-600 text-white border-pink-700 shadow-sm"
                  : "bg-pink-50 text-pink-800 border-pink-300 hover:border-pink-500"
              }`}
            >
              Karakter Kartun ({countKarakterKartun})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("bawah-laut");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "bawah-laut"
                  ? "bg-teal-600 text-white border-teal-700 shadow-sm"
                  : "bg-teal-50 text-teal-800 border-teal-300 hover:border-teal-500"
              }`}
            >
              Bawah Laut ({countBawahLaut})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("seri-profesi");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "seri-profesi"
                  ? "bg-violet-600 text-white border-violet-700 shadow-sm"
                  : "bg-violet-50 text-violet-800 border-violet-300 hover:border-violet-500"
              }`}
            >
              Seri Profesi ({countSeriProfesi})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("benda-sehari-hari");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "benda-sehari-hari"
                  ? "bg-slate-600 text-white border-slate-700 shadow-sm"
                  : "bg-slate-100 text-slate-800 border-slate-300 hover:border-slate-500"
              }`}
            >
              Benda Sehari-Hari ({countBendaSehariHari})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("seri-islami");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "seri-islami"
                  ? "bg-emerald-600 text-white border-emerald-700 shadow-sm"
                  : "bg-emerald-50 text-emerald-800 border-emerald-300 hover:border-emerald-500"
              }`}
            >
              Seri Islami ({countSeriIslami})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("dinosaurus-ceria");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                categoryFilter === "dinosaurus-ceria"
                  ? "bg-lime-600 text-white border-lime-700 shadow-sm"
                  : "bg-lime-50 text-lime-800 border-lime-300 hover:border-lime-500"
              }`}
            >
              Dinosaurus ({countDinosaurusCeria})
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                selectCategoryFilter("ai");
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 flex items-center gap-1.5 ${
                categoryFilter === "ai"
                  ? "bg-pink-500 text-white border-pink-600 shadow-sm"
                  : "bg-white text-pink-700 border-pink-200 hover:border-pink-400"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Kreasi AI{aiCount > 0 ? ` (${aiCount})` : ""}</span>
            </button>
          </div>

          {/* Row 2: Separated Categories */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-sky-100">
            <span className="text-xs font-bold text-slate-500 mr-1">Kategori:</span>
            {CATEGORIES.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    selectCategoryFilter(cat.id);
                  }}
                  className={`px-3 py-1.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap border-2 ${
                    active
                      ? "text-white border-transparent shadow-sm"
                      : "bg-white text-slate-700 border-sky-200 hover:border-sky-400"
                  }`}
                  style={active ? { backgroundColor: cat.color } : undefined}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* AI Banner Prompt */}
        {categoryFilter === "ai" && aiCount === 0 ? (
          <div className="mt-10 toy-card rounded-3xl p-8 text-center max-w-xl mx-auto">
            <Sparkles className="w-10 h-10 text-pink-500 mx-auto" />
            <h3 className="font-display text-2xl font-bold text-slate-900 mt-3">
              Belum Ada Kreasi AI
            </h3>
            <p className="text-slate-600 mt-2">
              Ketik ide gambar seperti &ldquo;kelinci sedang makan wortel&rdquo; dan AI akan langsung membuatkan halaman mewarnai SVG untukmu!
            </p>
            <button
              type="button"
              onClick={onOpenAIGenerator}
              className="btn-3d btn-3d-pink rounded-2xl px-6 py-3 mt-5 font-bold cursor-pointer"
            >
              Coba AI Generator
            </button>
          </div>
        ) : filteredPages.length === 0 ? (
          <div className="mt-10 toy-card rounded-3xl p-8 text-center max-w-lg mx-auto">
            <p className="font-display text-xl font-bold text-slate-900">
              Belum ada gambar untuk filter ini
            </p>
            <p className="text-slate-600 mt-1 text-sm">
              Coba pilih level &ldquo;Semua Level&rdquo; atau buat gambar baru dengan AI Generator!
            </p>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredPages.map((page) => {
              const done = completedPageIds.includes(page.id);
              const isPortraitCard = Boolean(
                page.isTracing ||
                  (page.canvasWidth && page.canvasHeight && page.canvasHeight > page.canvasWidth),
              );
              const badgePrefix =
                page.series === "dinosaurus-ceria"
                  ? "Dinosaurus Ceria · "
                  : page.series === "seri-islami"
                    ? "Seri Islami · "
                    : page.series === "benda-sehari-hari"
                      ? "Benda Sehari-Hari · "
                      : page.series === "seri-profesi"
                        ? "Seri Profesi · "
                        : page.series === "bawah-laut"
                          ? "Bawah Laut · "
                          : page.series === "karakter-kartun"
                            ? "Karakter Kartun · "
                            : page.series === "rumah-bangunan"
                              ? "Rumah & Bangunan · "
                              : page.series === "pemandangan-indah"
                                ? "Pemandangan Indah · "
                                : page.series === "sayuran-ceria"
                                  ? "Sayuran Ceria · "
                                  : page.series === "tracing-kendaraan"
                                    ? "Vehicle Tracing · "
                                    : page.series === "tracing-buah"
                                      ? "Fruits Tracing · "
                                      : page.series === "tracing-hewan"
                                        ? "Animal Tracing · "
                                        : page.is3D
                                          ? "Ilustrasi 3D · "
                                          : page.isAI
                                            ? "Kreasi AI · "
                                            : "";
              return (
                <div
                  key={page.id}
                  className="toy-card toy-card-interactive rounded-3xl overflow-hidden flex flex-col group relative"
                >
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectPage(page);
                    }}
                    className="text-left flex flex-col flex-1 cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-500"
                  >
                    <div
                      className={`relative bg-white p-2 border-b-2 border-sky-100 overflow-hidden ${
                        isPortraitCard ? "aspect-[3/4]" : "aspect-[4/3]"
                      }`}
                    >
                      {page.imageUrl ? (
                        <img
                          src={page.imageUrl}
                          alt={page.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform"
                        />
                      ) : (
                        <ColoringSvg page={page} className="w-full h-full block" />
                      )}
                      <span
                        className="pointer-events-none absolute bottom-1.5 right-2 rounded-full bg-white/80 px-2 py-0.5 text-[9px] font-extrabold tracking-wide text-sky-800/80 shadow-xs"
                        aria-hidden="true"
                      >
                        © Kholili Digital
                      </span>
                    </div>
                    <div className="p-4 flex flex-col gap-1 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display font-bold text-lg text-slate-900 leading-snug group-hover:text-sky-700 transition-colors">
                          {page.title}
                        </h3>
                        {done && (
                          <CheckCircle2
                            className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5"
                            aria-label="Sudah pernah diwarnai"
                          />
                        )}
                      </div>
                      <p className="text-xs font-semibold text-slate-500 tabular-nums">
                        {badgePrefix}
                        {CATEGORY_LABEL_MAP[page.category]} · {DIFFICULTY_LABEL_MAP[page.difficulty]}
                        {page.imageUrl ? "" : ` · ${page.regions.length} area`}
                      </p>
                    </div>
                  </button>

                  {page.isAI && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundEngine.playErase();
                        onDeleteAIPage(page.id);
                      }}
                      title="Hapus gambar AI"
                      aria-label={`Hapus ${page.title}`}
                      className="absolute top-3 right-3 bg-white/95 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 rounded-xl p-2 shadow-sm cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
