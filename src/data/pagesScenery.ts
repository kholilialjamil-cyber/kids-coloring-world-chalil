import type { ColoringPage } from "../types/coloring";

const SCENERY_LIST: { id: string; title: string; difficulty: ColoringPage["difficulty"] }[] = [
  { id: "gunung", title: "Pemandangan Gunung", difficulty: "mudah" },
  { id: "pantai", title: "Pemandangan Pantai", difficulty: "mudah" },
  { id: "taman_bunga", title: "Pemandangan Taman Bunga", difficulty: "sedang" },
  { id: "malam_hari", title: "Pemandangan Malam Hari", difficulty: "mudah" },
  { id: "hutan", title: "Pemandangan Hutan", difficulty: "sedang" },
  { id: "air_terjun", title: "Pemandangan Air Terjun", difficulty: "sedang" },
  { id: "pelangi", title: "Pemandangan Pelangi", difficulty: "mudah" },
  { id: "sawah", title: "Pemandangan Sawah", difficulty: "sulit" },
  { id: "padang_rumput", title: "Pemandangan Padang Rumput", difficulty: "sedang" },
  { id: "desa", title: "Pemandangan Desa", difficulty: "sulit" },
  { id: "rumah_pohon", title: "Pemandangan Rumah Pohon", difficulty: "sulit" },
  { id: "danau", title: "Pemandangan Danau", difficulty: "sedang" },
  { id: "kaktus", title: "Pemandangan Kaktus", difficulty: "mudah" },
  { id: "kutub", title: "Pemandangan Kutub", difficulty: "sedang" },
  { id: "balon_udara", title: "Pemandangan Balon Udara", difficulty: "sulit" },
];

export const PAGES_SCENERY: ColoringPage[] = SCENERY_LIST.map((s) => ({
  id: `scenery-${s.id}`,
  title: s.title,
  category: "pemandangan",
  difficulty: s.difficulty,
  viewBox: "0 0 600 849",
  regions: [],
  series: "pemandangan-indah",
  imageUrl: `/assets/scenery/scenery_${s.id}.png`,
  canvasWidth: 600,
  canvasHeight: 849,
}));
