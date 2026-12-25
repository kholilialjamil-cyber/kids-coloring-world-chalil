import type { ColoringPage } from "../types/coloring";

const DINO_LIST: { id: string; title: string; difficulty: ColoringPage["difficulty"] }[] = [
  { id: "t_rex_ramah", title: "T-Rex yang Ramah", difficulty: "mudah" },
  { id: "brachio_leher_panjang", title: "Brachio si Leher Panjang", difficulty: "sulit" },
  { id: "triceratops_tiga_cula", title: "Triceratops Bercula Tiga", difficulty: "sedang" },
  { id: "ptero_burung_langit", title: "Ptero si Burung Langit", difficulty: "mudah" },
  { id: "stego_punggung_duri", title: "Stego si Punggung Duri", difficulty: "mudah" },
  { id: "ankylosaurus_perisai", title: "Ankylosaurus Si Perisai", difficulty: "sulit" },
  { id: "parasaurolophus_bersuara", title: "Parasaurolophus Bersuara", difficulty: "sulit" },
  { id: "spinosaurus_sirip_besar", title: "Spinosaurus Si Sirip Besar", difficulty: "sedang" },
  { id: "brontosaurus_bermain_bola", title: "Brontosaurus Bermain Bola", difficulty: "sedang" },
  { id: "pesta_dinosaurus_ceria", title: "Pesta Dinosaurus Ceria", difficulty: "sedang" },
];

export const PAGES_DINOSAURS: ColoringPage[] = DINO_LIST.map((d) => ({
  id: `dino-${d.id}`,
  title: d.title,
  category: "dinosaurus",
  difficulty: d.difficulty,
  viewBox: "0 0 600 849",
  regions: [],
  series: "dinosaurus-ceria",
  imageUrl: `/assets/dinosaurs/dino_${d.id}.png`,
  canvasWidth: 600,
  canvasHeight: 849,
}));
