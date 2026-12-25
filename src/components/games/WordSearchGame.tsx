import React, { useCallback, useMemo, useState } from "react";
import { CheckCircle2, HelpCircle, RotateCcw, Trophy } from "lucide-react";
import { soundEngine } from "../../utils/sound";
import { ConfettiBurst } from "../ConfettiBurst";

interface WordSearchGameProps {
  onWin: (stars: number) => void;
}

interface WordTheme {
  id: string;
  label: string;
  words: { word: string; hint: string }[];
  seed: number;
}

// Themes directly matching PUZZLES_book_c3c06191.pdf Word Search pages (pp. 17–26)
const WORD_THEMES: WordTheme[] = [
  {
    id: "buah",
    label: "Buah (Fruits)",
    seed: 11,
    words: [
      { word: "APPLE", hint: "Apel" },
      { word: "ORANGE", hint: "Jeruk" },
      { word: "MANGO", hint: "Mangga" },
      { word: "PEAR", hint: "Pir" },
      { word: "GRAPE", hint: "Anggur" },
      { word: "BANANA", hint: "Pisang" },
      { word: "LEMON", hint: "Lemon" },
      { word: "PEACH", hint: "Persik" },
    ],
  },
  {
    id: "hewan",
    label: "Hewan (Animals)",
    seed: 22,
    words: [
      { word: "FROG", hint: "Katak" },
      { word: "BEAR", hint: "Beruang" },
      { word: "FOX", hint: "Rubah" },
      { word: "LION", hint: "Singa" },
      { word: "MONKEY", hint: "Monyet" },
      { word: "RABBIT", hint: "Kelinci" },
      { word: "TURTLE", hint: "Kura-kura" },
      { word: "OWL", hint: "Burung Hantu" },
    ],
  },
  {
    id: "kendaraan",
    label: "Kendaraan (Vehicles)",
    seed: 33,
    words: [
      { word: "CAR", hint: "Mobil" },
      { word: "BUS", hint: "Bus" },
      { word: "TAXI", hint: "Taksi" },
      { word: "TRAIN", hint: "Kereta" },
      { word: "ROCKET", hint: "Roket" },
      { word: "BICYCLE", hint: "Sepeda" },
      { word: "AIRPLANE", hint: "Pesawat" },
      { word: "QUAD", hint: "ATV Roda 4" },
    ],
  },
  {
    id: "warna",
    label: "Warna (Colors)",
    seed: 44,
    words: [
      { word: "BLUE", hint: "Biru" },
      { word: "GREEN", hint: "Hijau" },
      { word: "PURPLE", hint: "Ungu" },
      { word: "RED", hint: "Merah" },
      { word: "BLACK", hint: "Hitam" },
      { word: "ORANGE", hint: "Oranye" },
      { word: "YELLOW", hint: "Kuning" },
      { word: "WHITE", hint: "Putih" },
    ],
  },
  {
    id: "sayuran",
    label: "Sayuran (Vegetables)",
    seed: 55,
    words: [
      { word: "CARROT", hint: "Wortel" },
      { word: "TOMATO", hint: "Tomat" },
      { word: "POTATO", hint: "Kentang" },
      { word: "ONION", hint: "Bawang" },
      { word: "BROCCOLI", hint: "Brokoli" },
      { word: "PUMPKIN", hint: "Labu" },
      { word: "LETTUCE", hint: "Selada" },
      { word: "CABBAGE", hint: "Kubis" },
    ],
  },
  {
    id: "rumah",
    label: "Rumah (Home)",
    seed: 66,
    words: [
      { word: "BED", hint: "Tempat Tidur" },
      { word: "LAMP", hint: "Lampu" },
      { word: "TABLE", hint: "Meja" },
      { word: "CHAIR", hint: "Kursi" },
      { word: "COUCH", hint: "Sofa" },
      { word: "SHOWER", hint: "Pancuran" },
      { word: "RADIO", hint: "Radio" },
      { word: "BATHTUB", hint: "Bak Mandi" },
    ],
  },
  {
    id: "angka",
    label: "Angka (Numbers)",
    seed: 77,
    words: [
      { word: "ONE", hint: "Satu" },
      { word: "TWO", hint: "Dua" },
      { word: "THREE", hint: "Tiga" },
      { word: "FOUR", hint: "Empat" },
      { word: "FIVE", hint: "Lima" },
      { word: "SIX", hint: "Enam" },
      { word: "SEVEN", hint: "Tujuh" },
      { word: "EIGHT", hint: "Delapan" },
      { word: "NINE", hint: "Sembilan" },
    ],
  },
  {
    id: "ulangtahun",
    label: "Pesta (Birthday)",
    seed: 88,
    words: [
      { word: "CAKE", hint: "Kue" },
      { word: "PARTY", hint: "Pesta" },
      { word: "BALLOON", hint: "Balon" },
      { word: "CARD", hint: "Kartu" },
      { word: "FUN", hint: "Seru" },
      { word: "WISHES", hint: "Harapan" },
      { word: "PRESENT", hint: "Hadiah" },
      { word: "FAMILY", hint: "Keluarga" },
    ],
  },
];

const GRID_SIZE = 10;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PlacedWord {
  word: string;
  cells: string[];
}

function buildWordGrid(words: string[], seed: number): { grid: string[][]; placed: PlacedWord[] } {
  const rand = mulberry32(seed);
  const grid: string[][] = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(""));
  const placed: PlacedWord[] = [];
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
  ];

  // Place longest words first for reliable placement
  const sorted = [...words].sort((a, b) => b.length - a.length);
  for (const word of sorted) {
    let ok = false;
    for (let attempt = 0; attempt < 220 && !ok; attempt++) {
      const [dr, dc] = dirs[Math.floor(rand() * dirs.length)];
      const maxR = dr === 0 ? GRID_SIZE - 1 : GRID_SIZE - word.length;
      const maxC = dc === 0 ? GRID_SIZE - 1 : GRID_SIZE - word.length;
      if (maxR < 0 || maxC < 0) continue;
      const sr = Math.floor(rand() * (maxR + 1));
      const sc = Math.floor(rand() * (maxC + 1));

      let fits = true;
      const cells: string[] = [];
      for (let i = 0; i < word.length; i++) {
        const r = sr + dr * i;
        const c = sc + dc * i;
        const existing = grid[r][c];
        if (existing !== "" && existing !== word[i]) {
          fits = false;
          break;
        }
        cells.push(`${r},${c}`);
      }
      if (fits) {
        for (let i = 0; i < word.length; i++) {
          const r = sr + dr * i;
          const c = sc + dc * i;
          grid[r][c] = word[i];
        }
        placed.push({ word, cells });
        ok = true;
      }
    }
  }

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === "") {
        grid[r][c] = ALPHABET[Math.floor(rand() * ALPHABET.length)];
      }
    }
  }

  return { grid, placed };
}

function getLineCells(start: [number, number], end: [number, number]): string[] | null {
  const dr = end[0] - start[0];
  const dc = end[1] - start[1];
  const absR = Math.abs(dr);
  const absC = Math.abs(dc);
  if (dr !== 0 && dc !== 0 && absR !== absC) return null;
  const steps = Math.max(absR, absC);
  const stepR = dr === 0 ? 0 : dr / absR;
  const stepC = dc === 0 ? 0 : dc / absC;
  const result: string[] = [];
  for (let i = 0; i <= steps; i++) {
    result.push(`${start[0] + stepR * i},${start[1] + stepC * i}`);
  }
  return result;
}

const FOUND_COLORS = [
  "bg-emerald-200 border-emerald-500 text-emerald-950",
  "bg-amber-200 border-amber-500 text-amber-950",
  "bg-sky-200 border-sky-500 text-sky-950",
  "bg-pink-200 border-pink-500 text-pink-950",
  "bg-purple-200 border-purple-500 text-purple-950",
  "bg-orange-200 border-orange-500 text-orange-950",
];

export const WordSearchGame: React.FC<WordSearchGameProps> = ({ onWin }) => {
  const [themeIdx, setThemeIdx] = useState(0);
  const [roundOffset, setRoundOffset] = useState(0);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [selectedStart, setSelectedStart] = useState<[number, number] | null>(null);
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);
  const [hintCell, setHintCell] = useState<string | null>(null);
  const [won, setWon] = useState(false);

  const theme = WORD_THEMES[themeIdx];
  const { grid, placed } = useMemo(
    () =>
      buildWordGrid(
        theme.words.map((w) => w.word),
        theme.seed + roundOffset * 13,
      ),
    [theme, roundOffset],
  );

  const activeWordMap = useMemo(() => {
    const map = new Map<string, string>();
    foundWords.forEach((word, idx) => {
      const p = placed.find((x) => x.word === word);
      if (!p) return;
      const cls = FOUND_COLORS[idx % FOUND_COLORS.length];
      p.cells.forEach((cell) => map.set(cell, cls));
    });
    return map;
  }, [foundWords, placed]);

  const previewCells = useMemo(() => {
    if (!selectedStart || !hoverCell) return new Set<string>();
    const line = getLineCells(selectedStart, hoverCell);
    return new Set(line ?? [`${selectedStart[0]},${selectedStart[1]}`]);
  }, [selectedStart, hoverCell]);

  const resetRound = useCallback((offset?: number) => {
    if (typeof offset === "number") setRoundOffset(offset);
    setFoundWords([]);
    setSelectedStart(null);
    setHoverCell(null);
    setHintCell(null);
    setWon(false);
  }, []);

  const handleCellTap = (r: number, c: number) => {
    if (won) return;
    if (!selectedStart) {
      setSelectedStart([r, c]);
      setHoverCell([r, c]);
      soundEngine.playClick();
      return;
    }

    if (selectedStart[0] === r && selectedStart[1] === c) {
      setSelectedStart(null);
      setHoverCell(null);
      return;
    }

    const line = getLineCells(selectedStart, [r, c]);
    if (!line) {
      setSelectedStart([r, c]);
      setHoverCell([r, c]);
      soundEngine.playClick();
      return;
    }

    const candidate = line
      .map((k) => {
        const [rr, cc] = k.split(",").map(Number);
        return grid[rr][cc];
      })
      .join("");
    const reversed = candidate.split("").reverse().join("");

    const match = placed.find(
      (p) => (p.word === candidate || p.word === reversed) && !foundWords.includes(p.word),
    );

    if (match) {
      const next = [...foundWords, match.word];
      setFoundWords(next);
      setHintCell(null);
      soundEngine.playFillPop();
      if (next.length === placed.length) {
        setWon(true);
        soundEngine.playCelebration();
        onWin(3);
      }
    } else {
      soundEngine.playErase();
    }
    setSelectedStart(null);
    setHoverCell(null);
  };

  const handleHint = () => {
    const remaining = placed.find((p) => !foundWords.includes(p.word));
    if (!remaining) return;
    setHintCell(remaining.cells[0]);
    soundEngine.playClick();
  };

  return (
    <div className="space-y-6">
      <ConfettiBurst active={won} />

      {/* Theme Selector */}
      <div className="flex flex-wrap gap-2">
        {WORD_THEMES.map((t, idx) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setThemeIdx(idx);
              resetRound(0);
            }}
            className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold border-2 cursor-pointer transition-colors whitespace-nowrap ${
              idx === themeIdx
                ? "bg-sky-500 text-white border-sky-600 shadow-sm"
                : "bg-white text-slate-700 border-sky-200 hover:border-sky-400"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Letter Grid */}
        <div className="lg:col-span-8 toy-card rounded-3xl p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-display text-2xl font-bold text-slate-900">{theme.label}</h3>
              <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
                Klik huruf awal lalu huruf akhir kata · {foundWords.length}/{placed.length} kata ditemukan
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleHint}
                className="btn-3d btn-3d-amber rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Petunjuk</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUndo();
                  resetRound(roundOffset + 1);
                }}
                className="btn-3d btn-3d-white rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Acak</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-10 gap-1 sm:gap-1.5 max-w-[500px] mx-auto">
            {grid.map((row, r) =>
              row.map((letter, c) => {
                const key = `${r},${c}`;
                const foundCls = activeWordMap.get(key);
                const isSelected = selectedStart && selectedStart[0] === r && selectedStart[1] === c;
                const isPreview = previewCells.has(key);
                const isHint = hintCell === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleCellTap(r, c)}
                    onMouseEnter={() => {
                      if (selectedStart) setHoverCell([r, c]);
                    }}
                    className={`aspect-square rounded-lg sm:rounded-xl font-display font-bold text-sm sm:text-lg border-2 flex items-center justify-center cursor-pointer transition-transform select-none ${
                      isSelected
                        ? "bg-sky-500 border-sky-700 text-white scale-105 shadow-md"
                        : isPreview
                          ? "bg-sky-100 border-sky-400 text-sky-900"
                          : isHint
                            ? "bg-amber-300 border-amber-600 text-amber-950 scale-105"
                            : foundCls
                              ? foundCls
                              : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-sky-50"
                    }`}
                  >
                    {letter}
                  </button>
                );
              }),
            )}
          </div>

          {won && (
            <div className="mt-5 bg-emerald-50 border-2 border-emerald-300 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-center gap-3 animate-pop-in">
              <Trophy className="w-6 h-6 text-amber-500" />
              <span className="font-display font-bold text-lg text-emerald-900">
                Keren! Semua kata berhasil ditemukan!
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = (themeIdx + 1) % WORD_THEMES.length;
                  setThemeIdx(next);
                  resetRound(0);
                }}
                className="btn-3d btn-3d-mint rounded-xl px-4 py-2 text-sm font-bold cursor-pointer"
              >
                Tema Berikutnya
              </button>
            </div>
          )}
        </div>

        {/* Word Checklist */}
        <div className="lg:col-span-4 toy-card rounded-3xl p-5">
          <h4 className="font-display font-bold text-lg text-slate-900">Daftar Kata</h4>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Cari kata bahasa Inggris beserta artinya
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
            {theme.words
              .filter((w) => placed.some((p) => p.word === w.word))
              .map((item) => {
                const found = foundWords.includes(item.word);
                return (
                  <div
                    key={item.word}
                    className={`rounded-2xl px-3.5 py-2.5 border-2 flex items-center justify-between gap-2 ${
                      found
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-slate-50/70 border-slate-200 text-slate-800"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className={`font-display font-bold text-sm ${found ? "line-through opacity-75" : ""}`}>
                        {item.word}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{item.hint}</p>
                    </div>
                    {found && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
};
