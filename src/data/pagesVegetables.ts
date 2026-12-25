import type { ColoringPage } from "../types/coloring";

const VEGETABLE_LIST: { id: string; title: string; difficulty: ColoringPage["difficulty"] }[] = [
  { id: "wortel_manis", title: "Wortel Manis", difficulty: "mudah" },
  { id: "brokoli_sehat", title: "Brokoli Sehat", difficulty: "sedang" },
  { id: "tomat_merah", title: "Tomat Merah", difficulty: "mudah" },
  { id: "terong_ungu", title: "Terong Ungu", difficulty: "mudah" },
  { id: "jagung_manis", title: "Jagung Manis", difficulty: "sedang" },
  { id: "kentang_lucu", title: "Kentang Lucu", difficulty: "mudah" },
  { id: "jamur_ceria", title: "Jamur Ceria", difficulty: "sedang" },
  { id: "labu_manis", title: "Labu Manis", difficulty: "mudah" },
  { id: "bawang_merah", title: "Bawang Merah", difficulty: "mudah" },
  { id: "kacang_polong", title: "Kacang Polong", difficulty: "sedang" },
];

export const PAGES_VEGETABLES: ColoringPage[] = VEGETABLE_LIST.map((v) => ({
  id: `veg-${v.id}`,
  title: v.title,
  category: "sayuran",
  difficulty: v.difficulty,
  viewBox: "0 0 600 849",
  regions: [],
  series: "sayuran-ceria",
  imageUrl: `/assets/vegetables/veg_${v.id}.png`,
  canvasWidth: 600,
  canvasHeight: 849,
}));
