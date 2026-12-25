import type { ColoringPage } from "../types/coloring";

const BUILDING_LIST: { id: string; title: string; difficulty: ColoringPage["difficulty"] }[] = [
  { id: "rumah_tinggal", title: "Rumah Tinggal", difficulty: "mudah" },
  { id: "sekolah", title: "Sekolah", difficulty: "sedang" },
  { id: "istana", title: "Istana", difficulty: "sulit" },
  { id: "rumah_pohon", title: "Rumah Pohon", difficulty: "sedang" },
  { id: "rumah_sakit", title: "Klinik atau Rumah Sakit", difficulty: "sedang" },
  { id: "rumah_petani", title: "Rumah Petani", difficulty: "sedang" },
  { id: "menara_jam", title: "Menara Jam", difficulty: "mudah" },
  { id: "perpustakaan", title: "Pustaka atau Perpustakaan", difficulty: "sulit" },
  { id: "rumah_suku", title: "Rumah Suku", difficulty: "sedang" },
  { id: "pemadam_kebakaran", title: "Kantor Pemadam Kebakaran", difficulty: "sulit" },
  { id: "rumah_kaca", title: "Rumah Kaca", difficulty: "sulit" },
  { id: "museum", title: "Museum", difficulty: "sedang" },
  { id: "toko_roti", title: "Toko Roti", difficulty: "sedang" },
  { id: "pusat_perbelanjaan", title: "Pusat Perbelanjaan", difficulty: "sulit" },
  { id: "kantor_pos", title: "Kantor Pos", difficulty: "mudah" },
];

export const PAGES_BUILDINGS: ColoringPage[] = BUILDING_LIST.map((b) => ({
  id: `building-${b.id}`,
  title: b.title,
  category: "bangunan",
  difficulty: b.difficulty,
  viewBox: "0 0 600 849",
  regions: [],
  series: "rumah-bangunan",
  imageUrl: `/assets/buildings/building_${b.id}.png`,
  canvasWidth: 600,
  canvasHeight: 849,
}));
