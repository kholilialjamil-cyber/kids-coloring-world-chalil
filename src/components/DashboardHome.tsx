import React, { useMemo } from "react";
import {
  Apple,
  ArrowRight,
  Briefcase,
  Building2,
  Car,
  Carrot,
  CheckCircle2,
  ChevronRight,
  Compass,
  Dices,
  Fish,
  Folder,
  Gamepad2,
  Grid3x3,
  Hash,
  Image as ImageIcon,
  MessageCircleQuestion,
  MoonStar,
  Mountain,
  Package,
  Palette,
  PawPrint,
  PenTool,
  Rocket,
  Search,
  Smile,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import {
  CATEGORIES,
  type AppView,
  type CategoryId,
  type ColoringPage,
  type GalleryFilter,
  type GameProgress,
} from "../types/coloring";
import { soundEngine } from "../utils/sound";

interface DashboardHomeProps {
  pages: ColoringPage[];
  progress: GameProgress;
  artworksCount: number;
  onOpenGallerySeries: (filter: GalleryFilter) => void;
  onNavigate: (view: AppView) => void;
  onOpenAIGenerator: () => void;
}

const HERO_BG = "/src/assets/images/hero_banner_produk_v2.jpg";

const GAME_IMAGES = {
  snakesladders: "/src/assets/images/game_card_snakes_1798161304622.jpg",
  maze: "/src/assets/images/game_card_maze_1798161305042.jpg",
  wordsearch: "/src/assets/images/game_card_wordsearch_1798161304348.jpg",
  tictactoe: "/src/assets/images/game_card_tictactoe_1798161305257.jpg",
  sudoku: "/src/assets/images/game_card_sudoku_1798161304972.jpg",
};

function renderCategoryIcon(id: CategoryId) {
  const cls = "w-6 h-6 text-white";
  switch (id) {
    case "hewan":
      return <PawPrint className={cls} />;
    case "dinosaurus":
      return <Sparkles className={cls} />;
    case "kendaraan":
      return <Car className={cls} />;
    case "buah":
      return <Apple className={cls} />;
    case "sayuran":
      return <Carrot className={cls} />;
    case "pemandangan":
      return <Mountain className={cls} />;
    case "bangunan":
      return <Building2 className={cls} />;
    case "kartun":
      return <Smile className={cls} />;
    case "laut":
      return <Fish className={cls} />;
    case "profesi":
      return <Briefcase className={cls} />;
    case "benda":
      return <Package className={cls} />;
    case "islami":
      return <MoonStar className={cls} />;
  }
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  pages,
  progress,
  artworksCount,
  onOpenGallerySeries,
  onNavigate,
  onOpenAIGenerator,
}) => {
  const totalExtraWins = useMemo(
    () => Object.values(progress.extraGameWins || {}).reduce((acc, v) => acc + (v || 0), 0),
    [progress.extraGameWins],
  );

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

  const categoryCounts = useMemo(() => {
    const map: Partial<Record<CategoryId, number>> = {};
    for (const p of pages) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [pages]);

  const openSeries = (filter: GalleryFilter) => {
    soundEngine.playClick();
    onOpenGallerySeries(filter);
  };

  const quickMenuTiles: {
    id: string;
    label: string;
    bg: string;
    icon: React.ReactNode;
    onClick: () => void;
  }[] = [
    {
      id: "mewarnai",
      label: "Mewarnai",
      bg: "from-amber-100 to-orange-100",
      icon: <Palette className="w-7 h-7 text-orange-500" />,
      onClick: () => openSeries("all"),
    },
    {
      id: "karyaku",
      label: "Karyaku",
      bg: "from-emerald-100 to-sky-100",
      icon: <ImageIcon className="w-7 h-7 text-emerald-600" />,
      onClick: () => {
        soundEngine.playClick();
        onNavigate("artworks");
      },
    },
    {
      id: "tantangan",
      label: "Tantangan",
      bg: "from-yellow-100 to-amber-200",
      icon: <Trophy className="w-7 h-7 text-amber-500" />,
      onClick: () => {
        soundEngine.playClick();
        onNavigate("challenge");
      },
    },
    {
      id: "ai",
      label: "Buat AI",
      bg: "from-pink-100 to-fuchsia-100",
      icon: <Sparkles className="w-7 h-7 text-pink-500" />,
      onClick: () => {
        soundEngine.playClick();
        onOpenAIGenerator();
      },
    },
    {
      id: "maze",
      label: "Labirin",
      bg: "from-lime-100 to-emerald-100",
      icon: <Compass className="w-7 h-7 text-emerald-600" />,
      onClick: () => {
        soundEngine.playClick();
        onNavigate("maze");
      },
    },
    {
      id: "wordsearch",
      label: "Cari Kata",
      bg: "from-sky-100 to-blue-100",
      icon: <Search className="w-7 h-7 text-blue-600" />,
      onClick: () => {
        soundEngine.playClick();
        onNavigate("wordsearch");
      },
    },
    {
      id: "tictactoe",
      label: "Tic-Tac-Toe",
      bg: "from-indigo-100 to-sky-100",
      icon: <Grid3x3 className="w-7 h-7 text-indigo-600" />,
      onClick: () => {
        soundEngine.playClick();
        onNavigate("tictactoe");
      },
    },
    {
      id: "sudoku",
      label: "Sudoku",
      bg: "from-cyan-100 to-sky-100",
      icon: <Hash className="w-7 h-7 text-cyan-700" />,
      onClick: () => {
        soundEngine.playClick();
        onNavigate("sudoku");
      },
    },
    {
      id: "hangman",
      label: "Tebak Kata",
      bg: "from-purple-100 to-violet-100",
      icon: <MessageCircleQuestion className="w-7 h-7 text-purple-600" />,
      onClick: () => {
        soundEngine.playClick();
        onNavigate("hangman");
      },
    },
    {
      id: "snakesladders",
      label: "Ular Tangga",
      bg: "from-rose-100 to-orange-100",
      icon: <Dices className="w-7 h-7 text-rose-500" />,
      onClick: () => {
        soundEngine.playClick();
        onNavigate("snakesladders");
      },
    },
  ];

  const favoriteGames: {
    id: AppView;
    titleTop: string;
    titleBottom: string;
    titleColor: string;
    imageUrl?: string;
    wins: number;
    accentBg: string;
  }[] = [
    {
      id: "snakesladders",
      titleTop: "Ular",
      titleBottom: "Tangga",
      titleColor: "text-emerald-600",
      imageUrl: GAME_IMAGES.snakesladders,
      wins: progress.extraGameWins?.snakesladders || 0,
      accentBg: "from-emerald-400 to-sky-400",
    },
    {
      id: "maze",
      titleTop: "Labirin",
      titleBottom: "Seru",
      titleColor: "text-orange-500",
      imageUrl: GAME_IMAGES.maze,
      wins: progress.extraGameWins?.maze || 0,
      accentBg: "from-lime-400 to-emerald-500",
    },
    {
      id: "wordsearch",
      titleTop: "Cari",
      titleBottom: "Kata",
      titleColor: "text-sky-600",
      imageUrl: GAME_IMAGES.wordsearch,
      wins: progress.extraGameWins?.wordsearch || 0,
      accentBg: "from-sky-400 to-blue-500",
    },
    {
      id: "tictactoe",
      titleTop: "Tic-Tac",
      titleBottom: "Toe",
      titleColor: "text-rose-500",
      imageUrl: GAME_IMAGES.tictactoe,
      wins: progress.extraGameWins?.tictactoe || 0,
      accentBg: "from-amber-400 to-rose-400",
    },
    {
      id: "sudoku",
      titleTop: "Sudoku",
      titleBottom: "Anak",
      titleColor: "text-indigo-600",
      imageUrl: GAME_IMAGES.sudoku,
      wins: progress.extraGameWins?.sudoku || 0,
      accentBg: "from-indigo-400 to-sky-400",
    },
    {
      id: "hangman",
      titleTop: "Tebak",
      titleBottom: "Kata",
      titleColor: "text-purple-600",
      wins: progress.extraGameWins?.hangman || 0,
      accentBg: "from-fuchsia-400 via-purple-400 to-indigo-400",
    },
  ];

  const featuredSeries: {
    id: GalleryFilter;
    title: string;
    subtitle: string;
    count: number;
    bg: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "3d",
      title: "Seri Spesial 3D",
      subtitle: "Karakter gaya 3D lucu & detail",
      count: count3D,
      bg: "from-amber-400 to-orange-500",
      icon: <Star className="w-6 h-6 text-white fill-white" />,
    },
    {
      id: "tracing-hewan",
      title: "Seri Animal Tracing",
      subtitle: "Tebalkan & warnai kartu hewan",
      count: countTracingHewan,
      bg: "from-emerald-400 to-green-600",
      icon: <PenTool className="w-6 h-6 text-white" />,
    },
    {
      id: "tracing-buah",
      title: "Seri Fruits Tracing",
      subtitle: "Tebalkan & warnai kartu buah segar",
      count: countTracingBuah,
      bg: "from-sky-400 to-blue-600",
      icon: <Apple className="w-6 h-6 text-white" />,
    },
    {
      id: "tracing-kendaraan",
      title: "Seri Vehicle Tracing",
      subtitle: "Tebalkan & warnai kartu kendaraan seru",
      count: countTracingKendaraan,
      bg: "from-orange-400 to-rose-500",
      icon: <Car className="w-6 h-6 text-white" />,
    },
  ];

  return (
    <div className="space-y-6 pb-4">
      {/* 1. Animated Bright Cartoon Hero Banner */}
      <section className="relative rounded-[2rem] overflow-hidden border-4 border-white shadow-[0_12px_32px_rgba(14,165,233,0.22)] bg-sky-300 min-h-[260px] sm:min-h-[300px] lg:min-h-[330px] flex items-center animate-slide-up">
        {/* Background Landscape matching reference */}
        <img
          src={HERO_BG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[right_68%] sm:object-[right_72%] lg:object-[center_74%] pointer-events-none select-none"
        />

        {/* Soft mobile sky veil so headline stays crisp on narrow viewports */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-sky-400/60 via-sky-300/30 to-transparent lg:hidden pointer-events-none"
          aria-hidden="true"
        />

        {/* Soft sunlight shimmer sweep across sky */}
        <div
          className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none animate-shimmer-sweep"
          aria-hidden="true"
        />

        {/* Animated Drifting Clouds on open left sky */}
        <svg
          viewBox="0 0 180 70"
          className="absolute top-3 left-[4%] w-24 sm:w-32 opacity-75 pointer-events-none animate-drift-cloud"
          aria-hidden="true"
        >
          <path
            d="M34 58 H144 A20 20 0 0 0 144 20 A28 28 0 0 0 92 12 A24 24 0 0 0 50 22 A18 18 0 0 0 34 58 Z"
            fill="#ffffff"
          />
        </svg>

        {/* Animated Twinkling Sparkles in open sky (away from boy & tablet) */}
        <div
          className="absolute top-5 left-[40%] text-yellow-300 drop-shadow-[0_2px_4px_rgba(245,158,11,0.45)] animate-twinkle-star pointer-events-none"
          aria-hidden="true"
        >
          <Star className="w-6 h-6 fill-yellow-300 text-white stroke-[1.5]" />
        </div>
        <div
          className="absolute bottom-14 left-[42%] animate-sparkle-ray pointer-events-none"
          style={{ animationDelay: "0.5s" }}
          aria-hidden="true"
        >
          <Sparkles className="w-5 h-5 text-yellow-200 fill-yellow-200" />
        </div>
        <div
          className="absolute top-20 left-[5%] animate-sparkle-ray pointer-events-none"
          style={{ animationDelay: "1.3s" }}
          aria-hidden="true"
        >
          <Sparkles className="w-5 h-5 text-white fill-white/80" />
        </div>

        {/* Left Hero Content over clean open sky; right side stays open for the 3D boy, tablet, rainbow & schoolhouse */}
        <div className="relative z-10 w-full px-6 sm:px-10 py-8 sm:py-9">
          <div className="w-full lg:w-[47%] flex flex-col items-center text-center space-y-3">
            <div className="relative inline-block animate-float-gentle">
              <span
                className="hidden sm:block absolute -left-7 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-amber-300/90 blur-[1px] animate-sparkle-ray"
                aria-hidden="true"
              />
              <span
                className="hidden sm:block absolute -right-7 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-amber-300/90 blur-[1px] animate-sparkle-ray"
                style={{ animationDelay: "0.8s" }}
                aria-hidden="true"
              />
              <h2 className="font-display font-bold tracking-tight leading-[1.03]">
                <span className="block text-4xl sm:text-5xl xl:text-[52px] hero-title-blue -rotate-1">
                  Belajar Jadi
                </span>
                <span className="block text-4xl sm:text-5xl xl:text-[56px] hero-title-orange rotate-1 mt-0.5">
                  Lebih Seru!
                </span>
              </h2>
            </div>

            <p className="font-display font-bold text-sm sm:text-[15px] text-sky-950 max-w-sm bg-white/75 backdrop-blur-[2px] px-4 py-1.5 rounded-2xl shadow-xs">
              Ayo eksplor berbagai aktivitas edukatif untuk menambah ilmu dan kreativitasmu!
            </p>

            <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openSeries("all")}
                className="btn-3d btn-3d-coral rounded-full px-7 py-3 flex items-center gap-2 text-base sm:text-lg font-bold cursor-pointer whitespace-nowrap animate-float-gentle"
                style={{ animationDuration: "3.2s" }}
              >
                <Rocket className="w-5 h-5 fill-white" />
                <span>Mulai Sekarang</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4-Column Glossy Animated Stats Pill Cards */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4 pt-1 animate-slide-up" style={{ animationDelay: "60ms" }}>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNavigate("challenge");
          }}
          style={{ animationDelay: "0s", ["--sheen-delay" as string]: "0s" }}
          className="stat-pill-card card-sheen animate-card-bob rounded-3xl px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-100 to-yellow-200 flex items-center justify-center shrink-0 shadow-inner animate-icon-dance" style={{ animationDelay: "0.1s" }}>
              <Star className="w-7 h-7 fill-amber-400 text-amber-500 animate-twinkle-star" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums leading-none">
                <span className="animate-number-pop" style={{ animationDelay: "0.3s" }}>{progress.totalStars}</span>
              </p>
              <p className="text-xs font-bold text-slate-500 mt-1 truncate">Total Bintang</p>
            </div>
          </div>
          <span className="relative z-10 w-7 h-7 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 animate-arrow-nudge">
            <ChevronRight className="w-4 h-4 stroke-[3]" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => openSeries("all")}
          style={{ animationDelay: "0.45s", ["--sheen-delay" as string]: "1.2s" }}
          className="stat-pill-card card-sheen animate-card-bob rounded-3xl px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-100 to-green-200 flex items-center justify-center shrink-0 shadow-inner animate-icon-hop" style={{ animationDelay: "0.5s" }}>
              <CheckCircle2 className="w-7 h-7 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums leading-none">
                <span className="animate-number-pop" style={{ animationDelay: "1.4s" }}>{progress.totalCompleted}</span>
              </p>
              <p className="text-xs font-bold text-slate-500 mt-1 truncate">Gambar Selesai</p>
            </div>
          </div>
          <span className="relative z-10 w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 animate-arrow-nudge" style={{ animationDelay: "0.35s" }}>
            <ChevronRight className="w-4 h-4 stroke-[3]" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNavigate("artworks");
          }}
          style={{ animationDelay: "0.9s", ["--sheen-delay" as string]: "2.4s" }}
          className="stat-pill-card card-sheen animate-card-bob rounded-3xl px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-100 to-blue-200 flex items-center justify-center shrink-0 shadow-inner animate-icon-dance" style={{ animationDelay: "0.8s" }}>
              <Folder className="w-7 h-7 fill-sky-400 text-sky-600" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums leading-none">
                <span className="animate-number-pop" style={{ animationDelay: "2.5s" }}>{artworksCount}</span>
              </p>
              <p className="text-xs font-bold text-slate-500 mt-1 truncate">Karya Tersimpan</p>
            </div>
          </div>
          <span className="relative z-10 w-7 h-7 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center shrink-0 animate-arrow-nudge" style={{ animationDelay: "0.7s" }}>
            <ChevronRight className="w-4 h-4 stroke-[3]" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNavigate("snakesladders");
          }}
          style={{ animationDelay: "1.35s", ["--sheen-delay" as string]: "3.6s" }}
          className="stat-pill-card card-sheen animate-card-bob rounded-3xl px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-100 to-fuchsia-200 flex items-center justify-center shrink-0 shadow-inner animate-icon-hop" style={{ animationDelay: "1.1s" }}>
              <Trophy className="w-7 h-7 text-purple-600" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums leading-none">
                <span className="animate-number-pop" style={{ animationDelay: "3.6s" }}>{totalExtraWins}</span>
              </p>
              <p className="text-xs font-bold text-slate-500 mt-1 truncate">Total Game Menang</p>
            </div>
          </div>
          <span className="relative z-10 w-7 h-7 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center shrink-0 animate-arrow-nudge" style={{ animationDelay: "1.05s" }}>
            <ChevronRight className="w-4 h-4 stroke-[3]" />
          </span>
        </button>
      </section>

      {/* 3. Menu Cepat Row with Star Badge, Wave Tiles & Swaying Wooden Sign */}
      <section className="space-y-2.5 animate-slide-up" style={{ animationDelay: "120ms" }}>
        <div className="inline-flex items-center gap-2 relative">
          <div className="w-9 h-9 rounded-2xl bg-amber-300 border-2 border-white shadow-sm flex items-center justify-center animate-badge-pulse">
            <Star className="w-5 h-5 fill-amber-500 text-amber-600 animate-twinkle-star" />
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 bg-gradient-to-r from-amber-100 to-yellow-100 border-2 border-amber-200/80 px-4 py-1 rounded-2xl shadow-xs card-sheen" style={{ ["--sheen-delay" as string]: "0.6s" }}>
            <span className="relative z-10">Menu Cepat</span>
          </h2>
          <Sparkles className="w-5 h-5 text-amber-400 animate-sparkle-ray" aria-hidden="true" />
        </div>

        <div className="flex items-stretch gap-3 overflow-x-auto pb-3 pt-2.5 px-0.5">
          <div className="grid grid-flow-col auto-cols-[minmax(88px,1fr)] gap-2.5 sm:gap-3 flex-1">
            {quickMenuTiles.map((tile, idx) => (
              <button
                key={tile.id}
                type="button"
                onClick={tile.onClick}
                className={`group quick-menu-tile card-sheen animate-tile-wave rounded-2xl bg-gradient-to-b ${tile.bg} p-2.5 flex flex-col items-center justify-center gap-1.5 cursor-pointer min-h-[96px]`}
                style={{
                  animationDelay: `${idx * 0.18}s`,
                  ["--sheen-delay" as string]: `${idx * 0.45}s`,
                }}
              >
                <div
                  className={`relative z-10 w-12 h-12 rounded-2xl bg-white/90 flex items-center justify-center shadow-xs hover-wiggle ${idx % 2 === 0 ? "animate-icon-dance" : "animate-icon-hop"}`}
                  style={{ animationDelay: `${idx * 0.22}s` }}
                >
                  {tile.icon}
                </div>
                <span className="relative z-10 font-display font-bold text-xs text-slate-800 whitespace-nowrap leading-tight">
                  {tile.label}
                </span>
              </button>
            ))}
          </div>

          {/* Cute Animated Wooden Encouragement Sign */}
          <div className="hidden xl:flex shrink-0 items-center">
            <div className="animate-sway-sign relative w-[104px] min-h-[96px] rounded-2xl bg-gradient-to-b from-amber-200 via-amber-300 to-amber-400 border-2 border-amber-500/70 shadow-[0_5px_0_#b45309] flex flex-col items-center justify-center px-2 py-2 text-center">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex gap-0.5 pointer-events-none animate-float-gentle">
                <span className="w-4 h-3 rounded-tl-full rounded-br-full bg-emerald-500 -rotate-12 border border-emerald-700/30" />
                <span className="w-4 h-3 rounded-tr-full rounded-bl-full bg-green-400 rotate-12 border border-emerald-700/30" />
              </div>
              <p className="font-display font-bold text-[12px] text-amber-950 leading-tight">
                Ayo
                <br />
                Belajar
                <br />
                Bersama!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Game Favorit Anak (Animated Floating Illustrated Cards) */}
      <section className="space-y-3.5 animate-slide-up" style={{ animationDelay: "180ms" }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-sky-100 border-2 border-sky-200 flex items-center justify-center animate-icon-dance">
              <Gamepad2 className="w-5 h-5 text-sky-600" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Game Favorit Anak
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigate("pdfs");
            }}
            className="bg-white hover:bg-sky-50 border-2 border-sky-200 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold text-sky-700 flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors card-sheen"
            style={{ ["--sheen-delay" as string]: "1.5s" }}
          >
            <span className="relative z-10">Lihat Semua PDF</span>
            <ArrowRight className="relative z-10 w-4 h-4 animate-arrow-nudge" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5 pt-1">
          {favoriteGames.map((g, idx) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigate(g.id);
              }}
              style={{
                animationDelay: `${idx * 0.28}s`,
                ["--sheen-delay" as string]: `${idx * 0.65}s`,
              }}
              className="group card-sheen animate-game-float relative rounded-3xl overflow-hidden border-3 border-white shadow-[0_6px_0_#bae6fd,0_12px_22px_rgba(14,116,144,0.14)] aspect-[4/3] cursor-pointer text-left transition-transform duration-200 hover:-translate-y-2 hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-500"
            >
              {g.imageUrl ? (
                <img
                  src={g.imageUrl}
                  alt={`${g.titleTop} ${g.titleBottom}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              ) : (
                <div className={`w-full h-full bg-gradient-to-br ${g.accentBg} flex items-center justify-center relative overflow-hidden`}>
                  <div className="animate-float-slow flex items-center gap-1.5" style={{ animationDelay: `${idx * 0.2}s` }}>
                    <span className="w-10 h-12 rounded-full bg-rose-400 border-2 border-white/80 shadow-md -rotate-12 inline-block" />
                    <span className="w-12 h-14 rounded-full bg-amber-300 border-2 border-white/80 shadow-md inline-flex items-center justify-center font-display font-bold text-2xl text-amber-900">
                      ?
                    </span>
                    <span className="w-10 h-12 rounded-full bg-sky-400 border-2 border-white/80 shadow-md rotate-12 inline-block" />
                  </div>
                </div>
              )}

              <div
                className="absolute inset-0 bg-gradient-to-t from-sky-950/60 via-transparent to-transparent pointer-events-none"
                aria-hidden="true"
              />

              <div className="absolute z-10 bottom-2.5 inset-x-2.5 flex items-end justify-between gap-1">
                <p className={`font-display font-bold text-lg sm:text-xl leading-[0.98] game-card-title ${g.titleColor}`}>
                  {g.titleTop}
                  <br />
                  {g.titleBottom}
                </p>
                {g.wins > 0 && (
                  <span className="bg-amber-400 text-amber-950 font-display font-bold text-[10px] px-2 py-0.5 rounded-full border border-white shadow-xs tabular-nums shrink-0 animate-badge-pulse">
                    {g.wins}×
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Seri Mewarnai Spesial (Animated Glossy Cards) */}
      <section className="space-y-3.5 pt-2 animate-slide-up" style={{ animationDelay: "240ms" }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Seri Mewarnai Spesial
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Pilih seri favoritmu untuk membuka kumpulan gambarnya
            </p>
          </div>
          <button
            type="button"
            onClick={() => openSeries("all")}
            className="bg-white hover:bg-sky-50 border-2 border-sky-200 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold text-sky-700 flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors card-sheen"
            style={{ ["--sheen-delay" as string]: "2.1s" }}
          >
            <span className="relative z-10">Lihat Semua ({pages.length})</span>
            <ArrowRight className="relative z-10 w-4 h-4 animate-arrow-nudge" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          {featuredSeries.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => openSeries(s.id)}
              style={{
                animationDelay: `${idx * 0.35}s`,
                ["--sheen-delay" as string]: `${idx * 0.8}s`,
              }}
              className="group stat-pill-card card-sheen animate-card-bob rounded-3xl p-5 text-left flex flex-col gap-3 cursor-pointer"
            >
              <div
                className={`relative z-10 w-12 h-12 rounded-2xl bg-gradient-to-br ${s.bg} flex items-center justify-center shadow-sm hover-wiggle ${idx % 2 === 0 ? "animate-icon-dance" : "animate-icon-hop"}`}
                style={{ animationDelay: `${idx * 0.3}s` }}
              >
                {s.icon}
              </div>
              <div className="relative z-10 min-w-0">
                <h3 className="font-display font-bold text-lg text-slate-900 leading-snug">
                  {s.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 leading-snug">{s.subtitle}</p>
              </div>
              <div className="relative z-10 mt-auto pt-2 border-t border-sky-100 flex items-center justify-between text-xs font-bold text-sky-700">
                <span className="tabular-nums">{s.count} gambar</span>
                <ArrowRight className="w-4 h-4 animate-arrow-nudge transition-transform group-hover:translate-x-1" style={{ animationDelay: `${idx * 0.25}s` }} />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 6. Seri Mewarnai per Kategori (Animated Floating Category Cards) */}
      <section className="space-y-3.5 animate-slide-up" style={{ animationDelay: "300ms" }}>
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Seri Mewarnai per Kategori
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Setiap tema dipisah rapi agar anak mudah memilih seri hewan, buah, kendaraan, bangunan, dan lainnya
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 pt-1">
          {CATEGORIES.map((cat, idx) => {
            const count = categoryCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => openSeries(cat.id)}
                style={{
                  animationDelay: `${(idx % 4) * 0.3 + Math.floor(idx / 4) * 0.15}s`,
                  ["--sheen-delay" as string]: `${idx * 0.42}s`,
                }}
                className="group stat-pill-card card-sheen animate-card-bob rounded-3xl p-4 sm:p-5 text-left flex flex-col gap-3 cursor-pointer"
              >
                <div
                  className={`relative z-10 w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm hover-wiggle ${idx % 2 === 0 ? "animate-icon-hop" : "animate-icon-dance"}`}
                  style={{
                    backgroundColor: cat.color,
                    animationDelay: `${idx * 0.2}s`,
                  }}
                >
                  {renderCategoryIcon(cat.id)}
                </div>
                <div className="relative z-10 min-w-0">
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 leading-snug">
                    Seri {cat.label}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5 tabular-nums">
                    {count} gambar
                  </p>
                </div>
                <div className="relative z-10 mt-auto pt-2 border-t border-sky-100 flex items-center justify-between text-xs font-bold text-sky-700">
                  <span>Buka Seri</span>
                  <ArrowRight className="w-3.5 h-3.5 animate-arrow-nudge transition-transform group-hover:translate-x-1" style={{ animationDelay: `${idx * 0.18}s` }} />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
