import type { ColoringPage } from "../types/coloring";

const FRUIT_LIST: { id: string; title: string; difficulty: ColoringPage["difficulty"] }[] = [
  // Sheet 1
  { id: "apple", title: "Tracing Apel (Apple)", difficulty: "mudah" },
  { id: "banana", title: "Tracing Pisang (Banana)", difficulty: "mudah" },
  { id: "orange", title: "Tracing Jeruk (Orange)", difficulty: "mudah" },
  { id: "mango", title: "Tracing Mangga (Mango)", difficulty: "mudah" },
  { id: "grapes", title: "Tracing Anggur (Grapes)", difficulty: "sedang" },
  { id: "watermelon", title: "Tracing Semangka (Watermelon)", difficulty: "sedang" },
  { id: "pineapple", title: "Tracing Nanas (Pineapple)", difficulty: "sedang" },
  { id: "strawberry", title: "Tracing Stroberi (Strawberry)", difficulty: "mudah" },
  { id: "kiwi", title: "Tracing Kiwi", difficulty: "sedang" },
  { id: "cherry", title: "Tracing Ceri (Cherry)", difficulty: "mudah" },
  // Sheet 2
  { id: "pear", title: "Tracing Pir (Pear)", difficulty: "mudah" },
  { id: "peach", title: "Tracing Persik (Peach)", difficulty: "mudah" },
  { id: "durian", title: "Tracing Durian", difficulty: "sulit" },
  { id: "papaya", title: "Tracing Pepaya (Papaya)", difficulty: "sedang" },
  { id: "pomegranate", title: "Tracing Delima (Pomegranate)", difficulty: "sulit" },
  { id: "melon", title: "Tracing Melon", difficulty: "sedang" },
  { id: "coconut", title: "Tracing Kelapa (Coconut)", difficulty: "mudah" },
  { id: "dragonfruit", title: "Tracing Buah Naga (Dragon Fruit)", difficulty: "sedang" },
  { id: "raspberry", title: "Tracing Rasberi (Raspberry)", difficulty: "sedang" },
  { id: "blueberry", title: "Tracing Bluberi (Blueberry)", difficulty: "mudah" },
  // Sheet 3 (unique fruits)
  { id: "lemon", title: "Tracing Lemon", difficulty: "mudah" },
  { id: "lime", title: "Tracing Jeruk Nipis (Lime)", difficulty: "mudah" },
  { id: "grapefruit", title: "Tracing Jeruk Bali (Grapefruit)", difficulty: "sedang" },
  { id: "tangerine", title: "Tracing Jeruk Keprok (Tangerine)", difficulty: "mudah" },
  { id: "plum", title: "Tracing Plum", difficulty: "mudah" },
  { id: "apricot", title: "Tracing Aprikot (Apricot)", difficulty: "mudah" },
  { id: "fig", title: "Tracing Buah Tin (Fig)", difficulty: "sulit" },
];

export const PAGES_FRUIT_TRACING: ColoringPage[] = FRUIT_LIST.map((f) => ({
  id: `fruit-${f.id}`,
  title: f.title,
  category: "buah",
  difficulty: f.difficulty,
  viewBox: "0 0 600 880",
  regions: [],
  isTracing: true,
  series: "tracing-buah",
  imageUrl: `/assets/fruits/fruit_${f.id}.png`,
  canvasWidth: 600,
  canvasHeight: 880,
}));
