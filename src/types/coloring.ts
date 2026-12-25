export type CategoryId =
  | "hewan"
  | "dinosaurus"
  | "kendaraan"
  | "buah"
  | "sayuran"
  | "pemandangan"
  | "bangunan"
  | "kartun"
  | "laut"
  | "profesi"
  | "benda"
  | "islami";

export type Difficulty = "mudah" | "sedang" | "sulit";

export type ShapeTag = "path" | "circle" | "ellipse" | "rect" | "polygon";

export interface ColoringRegion {
  id: string;
  label: string;
  tag: ShapeTag;
  attrs: Record<string, string | number>;
}

export interface ColoringDecoration {
  tag: ShapeTag;
  attrs: Record<string, string | number>;
  filled?: boolean;
}

export interface ColoringPage {
  id: string;
  title: string;
  category: CategoryId;
  difficulty: Difficulty;
  viewBox: string;
  regions: ColoringRegion[];
  decorations?: ColoringDecoration[];
  isAI?: boolean;
  is3D?: boolean;
  isTracing?: boolean;
  series?: "3d" | "tracing-hewan" | "tracing-buah" | "tracing-kendaraan" | "sayuran-ceria" | "pemandangan-indah" | "rumah-bangunan" | "karakter-kartun" | "bawah-laut" | "seri-profesi" | "benda-sehari-hari" | "seri-islami" | "dinosaurus-ceria";
  imageUrl?: string;
  canvasWidth?: number;
  canvasHeight?: number;
  prompt?: string;
  createdAt?: number;
}

export type GalleryFilter =
  | "all"
  | "3d"
  | "tracing-hewan"
  | "tracing-buah"
  | "tracing-kendaraan"
  | "sayuran-ceria"
  | "pemandangan-indah"
  | "rumah-bangunan"
  | "karakter-kartun"
  | "bawah-laut"
  | "seri-profesi"
  | "benda-sehari-hari"
  | "seri-islami"
  | "dinosaurus-ceria"
  | "ai"
  | CategoryId;

export type ToolMode = "fill" | "brush" | "pencil" | "eraser";

export interface SavedArtwork {
  id: string;
  pageId: string;
  title: string;
  category: CategoryId;
  difficulty: Difficulty;
  fills: Record<string, string>;
  freehandDataUrl: string | null;
  thumbnailDataUrl: string;
  starsEarned: number;
  coloredCount: number;
  totalRegions: number;
  isDailyChallenge?: boolean;
  isAI?: boolean;
  savedAt: number;
}

export type ExtraGameId = "maze" | "wordsearch" | "tictactoe" | "sudoku" | "hangman" | "snakesladders";

export interface GameProgress {
  totalCompleted: number;
  totalStars: number;
  completedPageIds: string[];
  dailyCompletedDates: string[];
  aiGeneratedCount: number;
  categoryCounts: Partial<Record<CategoryId, number>>;
  extraGameWins: Partial<Record<ExtraGameId, number>>;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: "star" | "palette" | "trophy" | "sparkles" | "crown" | "sun";
  check: (progress: GameProgress, artworksCount: number) => boolean;
}

export type AppView =
  | "home"
  | "gallery"
  | "editor"
  | "artworks"
  | "challenge"
  | "parents"
  | "celebration"
  | "maze"
  | "wordsearch"
  | "tictactoe"
  | "sudoku"
  | "hangman"
  | "snakesladders"
  | "pdfs";

export interface HistorySnapshot {
  fills: Record<string, string>;
  freehandDataUrl: string | null;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  color: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: "hewan", label: "Hewan Lucu", color: "#F97316" },
  { id: "dinosaurus", label: "Dinosaurus", color: "#22C55E" },
  { id: "kendaraan", label: "Kendaraan", color: "#0EA5E9" },
  { id: "buah", label: "Buah-buahan", color: "#EF4444" },
  { id: "sayuran", label: "Sayuran", color: "#16A34A" },
  { id: "pemandangan", label: "Pemandangan", color: "#38BDF8" },
  { id: "bangunan", label: "Rumah & Bangunan", color: "#F59E0B" },
  { id: "kartun", label: "Karakter Kartun", color: "#EC4899" },
  { id: "laut", label: "Dunia Bawah Laut", color: "#06B6D4" },
  { id: "profesi", label: "Profesi", color: "#8B5CF6" },
  { id: "benda", label: "Benda Sehari-hari", color: "#64748B" },
  { id: "islami", label: "Islami untuk Anak", color: "#10B981" },
];

export const CATEGORY_LABEL_MAP: Record<CategoryId, string> = CATEGORIES.reduce(
  (acc, c) => {
    acc[c.id] = c.label;
    return acc;
  },
  {} as Record<CategoryId, string>,
);

export const DIFFICULTY_LABEL_MAP: Record<Difficulty, string> = {
  mudah: "Mudah",
  sedang: "Sedang",
  sulit: "Sulit",
};
