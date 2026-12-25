import type {
  AchievementDef,
  CategoryId,
  ColoringPage,
  GameProgress,
  SavedArtwork,
} from "../types/coloring";

const KEYS = {
  ARTWORKS: "kcw_artworks_v1",
  AI_PAGES: "kcw_ai_pages_v1",
  PROGRESS: "kcw_progress_v1",
  MUTED: "kcw_muted_v1",
};

const DEFAULT_PROGRESS: GameProgress = {
  totalCompleted: 0,
  totalStars: 0,
  completedPageIds: [],
  dailyCompletedDates: [],
  aiGeneratedCount: 0,
  categoryCounts: {},
  extraGameWins: {},
};

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "pemula-ceria",
    title: "Pemula Ceria",
    description: "Selesaikan gambar pertamamu.",
    icon: "star",
    check: (p) => p.totalCompleted >= 1,
  },
  {
    id: "kolektor-karya",
    title: "Kolektor Karya",
    description: "Simpan 3 hasil karya di Karyaku.",
    icon: "palette",
    check: (_p, count) => count >= 3,
  },
  {
    id: "seniman-cilik",
    title: "Seniman Cilik",
    description: "Selesaikan 5 gambar mewarnai.",
    icon: "trophy",
    check: (p) => p.totalCompleted >= 5,
  },
  {
    id: "bintang-bersinar",
    title: "Bintang Bersinar",
    description: "Kumpulkan 10 bintang emas.",
    icon: "crown",
    check: (p) => p.totalStars >= 10,
  },
  {
    id: "penemu-ai",
    title: "Penemu Imajinasi",
    description: "Buat 1 gambar dengan AI Generator.",
    icon: "sparkles",
    check: (p) => p.aiGeneratedCount >= 1,
  },
  {
    id: "juara-harian",
    title: "Juara Harian",
    description: "Selesaikan Tantangan Mewarnai Harian.",
    icon: "sun",
    check: (p) => p.dailyCompletedDates.length >= 1,
  },
];

export const PRAISE_MESSAGES = [
  "Hebat! Kamu berhasil!",
  "Keren sekali! Warnamu sangat ceria!",
  "Luar biasa, seniman cilik!",
  "Bagus banget! Imajinasimu hebat!",
  "Wah, karyamu indah sekali!",
];

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function loadArtworks(): SavedArtwork[] {
  try {
    const raw = localStorage.getItem(KEYS.ARTWORKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveArtworks(items: SavedArtwork[]): boolean {
  try {
    localStorage.setItem(KEYS.ARTWORKS, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function loadAIPages(): ColoringPage[] {
  try {
    const raw = localStorage.getItem(KEYS.AI_PAGES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAIPages(pages: ColoringPage[]): void {
  try {
    localStorage.setItem(KEYS.AI_PAGES, JSON.stringify(pages));
  } catch {
    // Ignore storage quota issues quietly
  }
}

export function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(KEYS.PROGRESS);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return {
      totalCompleted: Number(parsed.totalCompleted) || 0,
      totalStars: Number(parsed.totalStars) || 0,
      completedPageIds: Array.isArray(parsed.completedPageIds) ? parsed.completedPageIds : [],
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates) ? parsed.dailyCompletedDates : [],
      aiGeneratedCount: Number(parsed.aiGeneratedCount) || 0,
      categoryCounts:
        parsed.categoryCounts && typeof parsed.categoryCounts === "object"
          ? (parsed.categoryCounts as Partial<Record<CategoryId, number>>)
          : {},
      extraGameWins:
        parsed.extraGameWins && typeof parsed.extraGameWins === "object"
          ? (parsed.extraGameWins as GameProgress["extraGameWins"])
          : {},
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: GameProgress): void {
  try {
    localStorage.setItem(KEYS.PROGRESS, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(KEYS.MUTED) === "1";
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(KEYS.MUTED, muted ? "1" : "0");
  } catch {
    // Ignore
  }
}

export function resetAllData(): void {
  try {
    localStorage.removeItem(KEYS.ARTWORKS);
    localStorage.removeItem(KEYS.PROGRESS);
  } catch {
    // Ignore
  }
}

export function computeStars(coloredCount: number, totalRegions: number, hasFreehand: boolean): number {
  if (totalRegions <= 0) return hasFreehand ? 2 : 1;
  const ratio = coloredCount / totalRegions;
  if (ratio >= 0.78 || (ratio >= 0.6 && hasFreehand)) return 3;
  if (ratio >= 0.4 || hasFreehand) return 2;
  if (coloredCount >= 1) return 1;
  return 1;
}

export function getDailyChallengePage(pages: ColoringPage[]): ColoringPage {
  const today = getTodayKey();
  let hash = 0;
  for (let i = 0; i < today.length; i++) {
    hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
  }
  const index = pages.length > 0 ? hash % pages.length : 0;
  return pages[index];
}
