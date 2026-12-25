import type { ColoringPage } from "../types/coloring";

const OCEAN_LIST: { id: string; title: string; difficulty: ColoringPage["difficulty"] }[] = [
  { id: "ikan_lucu", title: "Ikan Lucu", difficulty: "mudah" },
  { id: "kura_kura_air", title: "Kura-Kura Air", difficulty: "sedang" },
  { id: "bintang_laut", title: "Bintang Laut", difficulty: "mudah" },
  { id: "gurita_ceria", title: "Gurita Ceria", difficulty: "sedang" },
  { id: "kuda_laut", title: "Kuda Laut", difficulty: "sedang" },
  { id: "paus_biru", title: "Paus Biru", difficulty: "mudah" },
  { id: "kepiting_lucu", title: "Kepiting Lucu", difficulty: "mudah" },
  { id: "ubur_ubur", title: "Ubur-Ubur", difficulty: "sedang" },
  { id: "lumba_lumba", title: "Lumba-Lumba", difficulty: "sedang" },
  { id: "pari_manta", title: "Pari Manta", difficulty: "sulit" },
  { id: "anjing_laut", title: "Anjing Laut", difficulty: "sedang" },
  { id: "kerang_mutiara", title: "Kerang Mutiara", difficulty: "mudah" },
  { id: "paus_pembunuh", title: "Paus Pembunuh", difficulty: "mudah" },
  { id: "udang_karang", title: "Udang Karang", difficulty: "sedang" },
  { id: "penyu_kecil", title: "Penyu Kecil", difficulty: "sulit" },
];

export const PAGES_OCEAN: ColoringPage[] = OCEAN_LIST.map((o) => ({
  id: `ocean-${o.id}`,
  title: o.title,
  category: "laut",
  difficulty: o.difficulty,
  viewBox: "0 0 600 849",
  regions: [],
  series: "bawah-laut",
  imageUrl: `/assets/ocean/ocean_${o.id}.png`,
  canvasWidth: 600,
  canvasHeight: 849,
}));
