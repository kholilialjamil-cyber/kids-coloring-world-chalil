import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  Crown,
  Dices,
  FolderHeart,
  Grid3x3,
  Hash,
  Home,
  Image as ImageIcon,
  Maximize2,
  Menu,
  MessageCircleQuestion,
  Minimize2,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { AppView } from "../types/coloring";
import { soundEngine } from "../utils/sound";
import { useFullscreen } from "../utils/useFullscreen";
import { BrandLogo } from "./BrandLogo";

interface DashboardLayoutProps {
  currentView: AppView;
  totalStars: number;
  artworksCount: number;
  muted: boolean;
  canGoBack?: boolean;
  onBack?: () => void;
  onNavigate: (view: AppView) => void;
  onToggleMute: () => void;
  onOpenAIGenerator: () => void;
  children: React.ReactNode;
}

interface NavItem {
  id: AppView;
  label: string;
  icon: React.ReactNode;
  iconColor: string;
}

const VIEW_TITLES: Partial<Record<AppView, string>> = {
  home: "Beranda",
  gallery: "Koleksi Gambar Mewarnai",
  artworks: "Galeri Karyaku",
  challenge: "Tantangan & Pencapaian",
  maze: "Labirin Seru",
  wordsearch: "Cari Kata",
  tictactoe: "Tic-Tac-Toe",
  sudoku: "Sudoku Anak",
  hangman: "Tebak Kata Balon",
  snakesladders: "Ular Tangga Ceria",
  pdfs: "Buku Aktivitas PDF",
  parents: "Ruang Orang Tua",
};

const MASCOT_MINI = "/src/assets/images/mascot_kid_painter_1797936602392.jpg";

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  currentView,
  totalStars,
  artworksCount,
  muted,
  canGoBack = false,
  onBack,
  onNavigate,
  onToggleMute,
  onOpenAIGenerator,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  const mainNav: NavItem[] = [
    { id: "home", label: "Beranda", icon: <Home className="w-5 h-5" />, iconColor: "text-sky-600" },
    { id: "gallery", label: "Mewarnai", icon: <Palette className="w-5 h-5" />, iconColor: "text-sky-500" },
    {
      id: "artworks",
      label: `Karyaku${artworksCount > 0 ? ` (${artworksCount})` : ""}`,
      icon: <ImageIcon className="w-5 h-5" />,
      iconColor: "text-blue-500",
    },
    { id: "challenge", label: "Tantangan", icon: <Trophy className="w-5 h-5" />, iconColor: "text-amber-500" },
  ];

  const gameNav: NavItem[] = [
    { id: "maze", label: "Labirin", icon: <Compass className="w-5 h-5" />, iconColor: "text-sky-600" },
    { id: "wordsearch", label: "Cari Kata", icon: <Search className="w-5 h-5" />, iconColor: "text-blue-600" },
    { id: "tictactoe", label: "Tic-Tac-Toe", icon: <Grid3x3 className="w-5 h-5" />, iconColor: "text-indigo-500" },
    { id: "sudoku", label: "Sudoku", icon: <Hash className="w-5 h-5" />, iconColor: "text-sky-600" },
    { id: "hangman", label: "Tebak Kata", icon: <MessageCircleQuestion className="w-5 h-5" />, iconColor: "text-purple-500" },
    { id: "snakesladders", label: "Ular Tangga", icon: <Dices className="w-5 h-5" />, iconColor: "text-rose-500" },
  ];

  const extraNav: NavItem[] = [
    { id: "pdfs", label: "Buku PDF", icon: <BookOpen className="w-5 h-5" />, iconColor: "text-emerald-600" },
    { id: "parents", label: "Orang Tua", icon: <ShieldCheck className="w-5 h-5" />, iconColor: "text-slate-600" },
  ];

  const go = (id: AppView) => {
    soundEngine.playClick();
    onNavigate(id);
    setMobileOpen(false);
  };

  const renderGroup = (title: string | null, items: NavItem[]) => (
    <div className="space-y-1">
      {title && (
        <p className="px-3 text-xs font-bold text-slate-400 tracking-wide mb-1.5">{title}</p>
      )}
      {items.map((item) => {
        const active = currentView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => go(item.id)}
            className={`group w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
              active
                ? "bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-[0_5px_0_#1d4ed8,0_10px_18px_rgba(37,99,235,0.28)]"
                : "text-slate-700 hover:bg-sky-50 hover:text-sky-900"
            }`}
          >
            <span className={`hover-wiggle shrink-0 ${active ? "text-white" : item.iconColor}`}>
              {item.icon}
            </span>
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  const renderAiPromoCard = () => (
    <div className="rounded-3xl bg-gradient-to-b from-amber-50 via-yellow-50 to-amber-100/90 border-2 border-amber-200/90 p-4 text-center shadow-[0_4px_0_#fde68a]">
      <div className="w-10 h-10 mx-auto rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 flex items-center justify-center shadow-sm animate-float-gentle">
        <Crown className="w-5 h-5 text-white fill-white" />
      </div>
      <h3 className="font-display font-bold text-sm text-amber-950 mt-2 leading-tight">
        Buat Gambar AI
      </h3>
      <p className="text-[11px] font-semibold text-amber-800/80 mt-1 leading-snug">
        Ketik idemu & warnai gambar baru seru!
      </p>
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          setMobileOpen(false);
          onOpenAIGenerator();
        }}
        className="btn-3d btn-3d-amber w-full rounded-full px-3 py-2 mt-3 flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Coba Sekarang</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#edf6ff]">
      {/* Desktop Sidebar */}
      <aside className={`${isFullscreen ? "hidden" : "hidden lg:flex"} flex-col w-60 shrink-0 bg-white border-r-2 border-sky-100 sticky top-0 h-screen p-4 overflow-y-auto z-30 shadow-[4px_0_24px_rgba(14,165,233,0.06)]`}>
        <button
          type="button"
          onClick={() => go("home")}
          className="flex justify-center pb-4 mb-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-2xl"
        >
          <BrandLogo stacked />
        </button>

        <nav className="flex-1 space-y-5">
          {renderGroup(null, mainNav)}
          {renderGroup("Game Tambahan", gameNav)}
          {renderGroup("Lainnya", extraNav)}
        </nav>

        <div className="mt-5 pt-2">{renderAiPromoCard()}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-sky-950/45 flex"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] bg-white h-full p-4 flex flex-col overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-sky-100">
              <BrandLogo compact />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-5">
              {renderGroup(null, mainNav)}
              {renderGroup("Game Tambahan", gameNav)}
              {renderGroup("Lainnya", extraNav)}
            </nav>
            <div className="mt-5">{renderAiPromoCard()}</div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Bright Single-Row Topbar matching screenshot greeting style */}
        <header className="sticky top-0 z-20 bg-white/88 backdrop-blur-md border-b border-sky-100 px-4 sm:px-7 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMobileOpen(true);
              }}
              className="lg:hidden btn-3d btn-3d-white rounded-xl p-2 cursor-pointer shrink-0"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {(canGoBack || currentView !== "home") && onBack && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onBack();
                }}
                className="btn-3d btn-3d-white rounded-full px-3 py-1.5 flex items-center gap-1.5 text-sm font-bold shrink-0 cursor-pointer"
                aria-label="Kembali ke halaman sebelumnya"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline whitespace-nowrap">Kembali</span>
              </button>
            )}

            {currentView === "home" ? (
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="text-2xl sm:text-3xl inline-block animate-wave-hand shrink-0"
                  aria-hidden="true"
                >
                  👋
                </span>
                <div className="min-w-0 leading-tight">
                  <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900 truncate">
                    Halo, Teman Belajar!
                  </h1>
                  <p className="text-xs font-semibold text-slate-500 truncate hidden sm:block">
                    Yuk belajar, bermain, dan mewarnai bersama Kids Coloring · <span className="font-extrabold text-sky-700">Kholili Digital</span>
                  </p>
                </div>
              </div>
            ) : (
              <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900 truncate">
                {VIEW_TITLES[currentView] || "Kids Coloring World"}
              </h1>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => go("challenge")}
              className="flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 rounded-full px-3 py-1.5 transition-colors cursor-pointer"
              title="Lihat Pencapaian & Bintang"
            >
              <Star className="w-4 h-4 fill-amber-400 text-amber-500 animate-twinkle-star" />
              <span className="font-display font-bold text-sm text-amber-950 tabular-nums whitespace-nowrap">
                {totalStars}
                <span className="hidden sm:inline"> Bintang</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                toggleFullscreen();
              }}
              className={`border-2 rounded-full p-2 transition-colors cursor-pointer shadow-xs ${
                isFullscreen
                  ? "bg-sky-500 hover:bg-sky-600 border-sky-600 text-white"
                  : "bg-white hover:bg-sky-50 border-sky-100 text-sky-600"
              }`}
              aria-label={isFullscreen ? "Keluar layar penuh" : "Layar penuh"}
              title={isFullscreen ? "Keluar Layar Penuh (Esc)" : "Layar Penuh"}
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="bg-white hover:bg-sky-50 border-2 border-sky-100 rounded-full p-2 transition-colors cursor-pointer shadow-xs"
              aria-label={muted ? "Aktifkan suara" : "Matikan suara"}
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-slate-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-sky-600" />
              )}
            </button>

            <button
              type="button"
              onClick={() => go("artworks")}
              className="hidden sm:flex items-center gap-2 bg-white hover:bg-sky-50 border-2 border-sky-100 rounded-full pl-1 pr-3 py-1 transition-colors cursor-pointer shadow-xs"
              title="Lihat Karyaku"
            >
              <img
                src={MASCOT_MINI}
                alt="Avatar"
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover object-top bg-sky-100 border border-sky-200"
              />
              <span className="font-display font-bold text-xs text-slate-700 whitespace-nowrap flex items-center gap-1">
                <FolderHeart className="w-3.5 h-3.5 text-sky-500" />
                <span>Karyaku</span>
              </span>
            </button>
          </div>
        </header>

        {/* Scrollable View Body */}
        <main className={`flex-1 px-4 sm:px-7 py-5 sm:py-6 w-full mx-auto ${isFullscreen ? "max-w-none" : "max-w-[1400px]"}`}>
          {children}
          <footer className="mt-8 pt-4 border-t border-sky-200/70 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500">
            <span>
              <strong className="text-sky-800">Kids Coloring World</strong> · © 2026{" "}
              <strong className="text-sky-800">Kholili Digital</strong>
            </span>
            <span className="text-[11px] text-slate-400">
              Hak cipta dilindungi · Karya asli Kholili Digital
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
};
