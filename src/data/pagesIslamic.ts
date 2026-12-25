import type { ColoringPage } from "../types/coloring";

const ISLAMIC_LIST: { id: string; title: string; difficulty: ColoringPage["difficulty"] }[] = [
  { id: "masjid_indah", title: "Masjid yang Indah", difficulty: "sedang" },
  { id: "al_quran", title: "Al-Qur'an", difficulty: "sulit" },
  { id: "sajadah_shalat", title: "Sajadah Shalat", difficulty: "sulit" },
  { id: "peci_anak_sholih", title: "Peci Anak Sholih", difficulty: "sedang" },
  { id: "kurma_manis", title: "Kurma Manis", difficulty: "sedang" },
  { id: "tasbih_mengaji", title: "Tasbih Mengaji", difficulty: "sedang" },
  { id: "kubah_mengaji", title: "Air Wudhu", difficulty: "mudah" },
  { id: "bulan_sabit", title: "Bulan Sabit", difficulty: "mudah" },
  { id: "kotak_amal", title: "Kotak Amal", difficulty: "sedang" },
  { id: "buku_doa", title: "Buku Doa", difficulty: "sedang" },
  { id: "lampu_lentera_ramadhan", title: "Lampu Lentera Ramadhan", difficulty: "sulit" },
  { id: "huruf_hijaiyah", title: "Kenalkan Huruf Hijaiyah", difficulty: "mudah" },
  { id: "mukena_anak_cantik", title: "Mukena Anak Cantik", difficulty: "sulit" },
  { id: "kue_lebaran", title: "Kue Lebaran", difficulty: "sedang" },
  { id: "anak_berbagi", title: "Anak Berbagi", difficulty: "mudah" },
];

export const PAGES_ISLAMIC: ColoringPage[] = ISLAMIC_LIST.map((item) => ({
  id: `islamic-${item.id}`,
  title: item.title,
  category: "islami",
  difficulty: item.difficulty,
  viewBox: "0 0 600 849",
  regions: [],
  series: "seri-islami",
  imageUrl: `/assets/islamic/islamic_${item.id}.png`,
  canvasWidth: 600,
  canvasHeight: 849,
}));
