export interface PaletteColor {
  hex: string;
  name: string;
}

// 42 carefully curated kid-friendly colors (within 30-50 requested range)
export const COLOR_PALETTE: PaletteColor[] = [
  // Reds & Pinks
  { hex: "#EF4444", name: "Merah Ceria" },
  { hex: "#F87171", name: "Merah Muda" },
  { hex: "#DC2626", name: "Merah Apel" },
  { hex: "#EC4899", name: "Pink Permen" },
  { hex: "#F472B6", name: "Pink Pastel" },
  { hex: "#FBCFE8", name: "Merah Jambu Lembut" },

  // Oranges & Peaches
  { hex: "#F97316", name: "Oranye Wortel" },
  { hex: "#FB923C", name: "Oranye Jeruk" },
  { hex: "#FDBA74", name: "Persik Pastel" },
  { hex: "#FF6B35", name: "Koral Cerah" },
  { hex: "#FDE0B5", name: "Krem Kulit Terang" },
  { hex: "#E5B588", name: "Krem Kulit Hangat" },

  // Yellows & Golds
  { hex: "#FACC15", name: "Kuning Matahari" },
  { hex: "#FEF08A", name: "Kuning Pastel" },
  { hex: "#F59E0B", name: "Kuning Emas" },
  { hex: "#FDE68A", name: "Vanila" },
  { hex: "#EAB308", name: "Kuning Pisang" },
  { hex: "#FFFBEB", name: "Krem Awan" },

  // Greens
  { hex: "#22C55E", name: "Hijau Daun" },
  { hex: "#4ADE80", name: "Hijau Muda" },
  { hex: "#BBF7D0", name: "Hijau Mint Pastel" },
  { hex: "#16A34A", name: "Hijau Rumput" },
  { hex: "#10B981", name: "Hijau Zamrud" },
  { hex: "#84CC16", name: "Hijau Limau" },

  // Blues & Aquas
  { hex: "#38BDF8", name: "Biru Langit" },
  { hex: "#BAE6FD", name: "Biru Awan" },
  { hex: "#0EA5E9", name: "Biru Laut" },
  { hex: "#2563EB", name: "Biru Cerah" },
  { hex: "#1E3A8A", name: "Biru Malam" },
  { hex: "#06B6D4", name: "Biru Pirus" },

  // Purples
  { hex: "#A855F7", name: "Ungu Anggur" },
  { hex: "#C084FC", name: "Ungu Lavender" },
  { hex: "#E9D5FF", name: "Ungu Pastel" },
  { hex: "#7C3AED", name: "Ungu Ajaib" },
  { hex: "#818CF8", name: "Biru Nila" },
  { hex: "#DDD6FE", name: "Lilac Lembut" },

  // Browns & Neutrals
  { hex: "#B45309", name: "Cokelat Kayu" },
  { hex: "#92400E", name: "Cokelat Tanah" },
  { hex: "#78350F", name: "Cokelat Gelap" },
  { hex: "#94A3B8", name: "Abu-abu Awan" },
  { hex: "#334155", name: "Abu-abu Batu" },
  { hex: "#FFFFFF", name: "Putih Bersih" },
];
