import type { ColoringPage } from "../types/coloring";

const OBJECT_LIST: { id: string; title: string; difficulty: ColoringPage["difficulty"] }[] = [
  { id: "gelas", title: "Gelas", difficulty: "mudah" },
  { id: "payung", title: "Payung", difficulty: "mudah" },
  { id: "buku", title: "Buku", difficulty: "sedang" },
  { id: "tas_sekolah", title: "Tas Sekolah", difficulty: "sedang" },
  { id: "jam_dinding", title: "Jam Dinding", difficulty: "mudah" },
  { id: "topi", title: "Topi", difficulty: "mudah" },
  { id: "kursi", title: "Kursi", difficulty: "sedang" },
  { id: "sendok", title: "Sendok", difficulty: "mudah" },
  { id: "kaos_kaki", title: "Kaos Kaki", difficulty: "mudah" },
  { id: "lampu_meja", title: "Lampu Meja", difficulty: "sedang" },
  { id: "gunting", title: "Gunting", difficulty: "mudah" },
  { id: "kunci", title: "Kunci", difficulty: "mudah" },
  { id: "sikat_gigi", title: "Sikat Gigi", difficulty: "sedang" },
  { id: "bantal", title: "Bantal", difficulty: "sedang" },
  { id: "sisir", title: "Sisir", difficulty: "mudah" },
];

export const PAGES_OBJECTS: ColoringPage[] = OBJECT_LIST.map((o) => ({
  id: `obj-${o.id}`,
  title: o.title,
  category: "benda",
  difficulty: o.difficulty,
  viewBox: "0 0 600 849",
  regions: [],
  series: "benda-sehari-hari",
  imageUrl: `/assets/objects/obj_${o.id}.png`,
  canvasWidth: 600,
  canvasHeight: 849,
}));
