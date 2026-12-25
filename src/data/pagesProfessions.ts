import type { ColoringPage } from "../types/coloring";

const PROFESSION_LIST: { id: string; title: string; difficulty: ColoringPage["difficulty"] }[] = [
  { id: "pak_dokter", title: "Pak Dokter", difficulty: "mudah" },
  { id: "ibu_guru", title: "Ibu Guru", difficulty: "sedang" },
  { id: "pak_pemadam_kebakaran", title: "Pak Pemadam Kebakaran", difficulty: "sedang" },
  { id: "pak_polisi", title: "Pak Polisi", difficulty: "mudah" },
  { id: "koki_cilik", title: "Koki Cilik", difficulty: "mudah" },
  { id: "astronot_roket", title: "Astronot & Roket", difficulty: "sulit" },
  { id: "pilot_sayap", title: "Pilot", difficulty: "mudah" },
  { id: "petani_bunga", title: "Petani Bunga", difficulty: "sedang" },
  { id: "dokter_gigi_1", title: "Dokter Gigi", difficulty: "sedang" },
  { id: "pelukis_kuas", title: "Pelukis", difficulty: "sedang" },
  { id: "astronot_bulan", title: "Astronot Ceria", difficulty: "sulit" },
  { id: "pilot_ramah", title: "Pilot Ramah", difficulty: "mudah" },
  { id: "petani_kebun", title: "Petani Kebun", difficulty: "sulit" },
  { id: "dokter_gigi_2", title: "Dokter Gigi Ramah", difficulty: "sedang" },
  { id: "pelukis_cilik", title: "Pelukis Cilik", difficulty: "mudah" },
];

export const PAGES_PROFESSIONS: ColoringPage[] = PROFESSION_LIST.map((p) => ({
  id: `prof-${p.id}`,
  title: p.title,
  category: "profesi",
  difficulty: p.difficulty,
  viewBox: "0 0 600 849",
  regions: [],
  series: "seri-profesi",
  imageUrl: `/assets/professions/prof_${p.id}.png`,
  canvasWidth: 600,
  canvasHeight: 849,
}));
