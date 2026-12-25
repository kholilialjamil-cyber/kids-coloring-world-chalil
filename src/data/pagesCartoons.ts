import type { ColoringPage } from "../types/coloring";

const CARTOON_LIST: { id: string; title: string; difficulty: ColoringPage["difficulty"] }[] = [
  { id: "kelinci_lucu", title: "Kelinci Lucu", difficulty: "mudah" },
  { id: "beruang_ceria", title: "Beruang Ceria", difficulty: "mudah" },
  { id: "kucing_manis", title: "Kucing Manis", difficulty: "sedang" },
  { id: "anjing_setia", title: "Anjing Setia", difficulty: "sedang" },
  { id: "burung_bernyanyi", title: "Burung Bernyanyi", difficulty: "mudah" },
  { id: "katak_gembira", title: "Katak Gembira", difficulty: "mudah" },
  { id: "pinguin_lucu", title: "Pinguin Lucu", difficulty: "mudah" },
  { id: "monyet_ceria", title: "Monyet Ceria", difficulty: "sulit" },
  { id: "gajah_ramah", title: "Gajah Ramah", difficulty: "sedang" },
  { id: "singa_imut", title: "Singa Imut", difficulty: "sedang" },
  { id: "jerapah_ceria", title: "Jerapah Ceria", difficulty: "sedang" },
  { id: "panda_lucu", title: "Panda Lucu", difficulty: "sedang" },
  { id: "rubah_imut", title: "Rubah Imut", difficulty: "mudah" },
  { id: "kura_kura_ramah", title: "Kura-kura Ramah", difficulty: "mudah" },
  { id: "bebek_ceria", title: "Bebek Ceria", difficulty: "sulit" },
];

export const PAGES_CARTOONS: ColoringPage[] = CARTOON_LIST.map((c) => ({
  id: `cartoon-${c.id}`,
  title: c.title,
  category: "kartun",
  difficulty: c.difficulty,
  viewBox: "0 0 600 849",
  regions: [],
  series: "karakter-kartun",
  imageUrl: `/assets/cartoons/cartoon_${c.id}.png`,
  canvasWidth: 600,
  canvasHeight: 849,
}));
