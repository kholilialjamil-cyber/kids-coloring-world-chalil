import React, { useCallback, useEffect, useMemo, useState } from "react";
import { HelpCircle, RotateCcw, Trophy } from "lucide-react";
import { soundEngine } from "../../utils/sound";
import { ConfettiBurst } from "../ConfettiBurst";

interface HangmanGameProps {
  onWin: (stars: number) => void;
}

interface WordEntry {
  word: string;
  category: string;
  clue: string;
}

const WORDS: WordEntry[] = [
  { word: "KELINCI", category: "Hewan", clue: "Hewan bertelinga panjang suka wortel" },
  { word: "GAJAH", category: "Hewan", clue: "Hewan besar yang punya belalai panjang" },
  { word: "JERAPAH", category: "Hewan", clue: "Hewan berleher sangat tinggi" },
  { word: "SEMANGKA", category: "Buah", clue: "Buah bulat besar berwarna hijau di luar dan merah di dalam" },
  { word: "STROBERI", category: "Buah", clue: "Buah kecil merah berbintik manis" },
  { word: "PELANGI", category: "Alam", clue: "Muncul warna-warni di langit setelah hujan" },
  { word: "ROKET", category: "Kendaraan", clue: "Kendaraan yang terbang ke luar angkasa" },
  { word: "PESAWAT", category: "Kendaraan", clue: "Punya sayap dan terbang tinggi di awan" },
  { word: "KUPUKUPU", category: "Hewan", clue: "Serangga bersayap indah dari ulat" },
  { word: "MASJID", category: "Bangunan", clue: "Tempat ibadah umat Islam berkubah indah" },
  { word: "PENSIL", category: "Benda", clue: "Alat tulis untuk menggambar dan mewarnai" },
  { word: "BROKOLI", category: "Sayuran", clue: "Sayuran hijau berbentuk seperti pohon mini" },
  { word: "DINOSAURUS", category: "Hewan", clue: "Hewan raksasa dari zaman purba" },
  { word: "BINTANG", category: "Alam", clue: "Berkelap-kelip terang di langit malam" },
];

const MAX_WRONG = 6;
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const BALLOON_COLORS = ["#FF6B35", "#FACC15", "#22C55E", "#38BDF8", "#EC4899", "#A855F7"];

export const HangmanGame: React.FC<HangmanGameProps> = ({ onWin }) => {
  const [wordIdx, setWordIdx] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [hintUsed, setHintUsed] = useState(false);

  const entry = WORDS[wordIdx % WORDS.length];
  const uniqueLetters = useMemo(() => Array.from(new Set(entry.word.split(""))), [entry.word]);
  const wrongLetters = useMemo(
    () => guessed.filter((ch) => !entry.word.includes(ch)),
    [guessed, entry.word],
  );
  const remaining = Math.max(0, MAX_WRONG - wrongLetters.length);
  const won = uniqueLetters.every((ch) => guessed.includes(ch));
  const lost = remaining === 0 && !won;

  const guessLetter = useCallback(
    (ch: string) => {
      if (won || lost || guessed.includes(ch)) return;
      const next = [...guessed, ch];
      setGuessed(next);
      if (entry.word.includes(ch)) {
        soundEngine.playFillPop();
        const doneNow = uniqueLetters.every((u) => next.includes(u));
        if (doneNow) {
          soundEngine.playCelebration();
          onWin(remaining >= 4 ? 3 : remaining >= 2 ? 2 : 1);
        }
      } else {
        soundEngine.playErase();
      }
    },
    [won, lost, guessed, entry.word, uniqueLetters, remaining, onWin],
  );

  // Physical keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      if (k.length === 1 && k >= "A" && k <= "Z") {
        guessLetter(k);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [guessLetter]);

  const handleNext = () => {
    soundEngine.playClick();
    setWordIdx((i) => (i + 1) % WORDS.length);
    setGuessed([]);
    setHintUsed(false);
  };

  const handleHint = () => {
    if (won || lost) return;
    const unguessed = uniqueLetters.find((ch) => !guessed.includes(ch));
    if (!unguessed) return;
    setHintUsed(true);
    guessLetter(unguessed);
  };

  return (
    <div className="toy-card rounded-3xl p-5 sm:p-8 max-w-3xl mx-auto text-center space-y-6">
      <ConfettiBurst active={won} />

      {/* Top Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-left">
        <div>
          <p className="text-xs font-bold text-pink-600">
            Tebak Kata · {entry.category}
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {entry.clue}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleHint}
            disabled={won || lost || hintUsed}
            className="btn-3d btn-3d-amber rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Buka 1 Huruf</span>
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="btn-3d btn-3d-white rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Kata Lain</span>
          </button>
        </div>
      </div>

      {/* Kid-Friendly 6-Balloon Counter (replaces harsh stickman) */}
      <div className="bg-sky-50 border-2 border-sky-200 rounded-3xl py-5 px-4 flex flex-col items-center gap-2">
        <div className="flex items-end justify-center gap-3 sm:gap-5">
          {BALLOON_COLORS.map((color, idx) => {
            const popped = idx >= remaining;
            return (
              <svg
                key={color}
                viewBox="0 0 48 74"
                className={`w-10 h-14 sm:w-12 sm:h-16 transition-all duration-300 ${
                  popped ? "opacity-20 scale-75 translate-y-2" : "animate-float-slow"
                }`}
                style={{ animationDelay: `${idx * -0.4}s` }}
                aria-hidden="true"
              >
                <path d="M24 46 L24 72" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
                <ellipse cx="24" cy="24" rx="18" ry="22" fill={popped ? "#CBD5E1" : color} stroke="#FFFFFF" strokeWidth="3" />
                {!popped && <ellipse cx="17" cy="16" rx="4" ry="7" fill="#FFFFFF" opacity="0.45" transform="rotate(-15 17 16)" />}
              </svg>
            );
          })}
        </div>
        <p className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
          Sisa kesempatan balon: <strong>{remaining}</strong> dari {MAX_WRONG}
        </p>
      </div>

      {/* Secret Word Slots */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 py-2">
        {entry.word.split("").map((ch, i) => {
          const revealed = guessed.includes(ch) || lost;
          return (
            <div
              key={`${ch}-${i}`}
              className={`w-10 h-12 sm:w-12 sm:h-14 rounded-2xl border-b-4 flex items-center justify-center font-display text-2xl sm:text-3xl font-bold ${
                revealed
                  ? lost && !guessed.includes(ch)
                    ? "bg-rose-50 border-rose-400 text-rose-600"
                    : "bg-amber-50 border-amber-400 text-slate-900"
                  : "bg-slate-100 border-slate-300 text-transparent"
              }`}
            >
              {revealed ? ch : "_"}
            </div>
          );
        })}
      </div>

      {/* Result Banner */}
      {(won || lost) && (
        <div
          className={`rounded-2xl px-5 py-4 border-2 flex flex-wrap items-center justify-center gap-3 animate-pop-in ${
            won ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-rose-50 border-rose-200 text-rose-900"
          }`}
        >
          {won && <Trophy className="w-6 h-6 text-amber-500" />}
          <span className="font-display font-bold text-lg">
            {won ? "Hebat! Tebakanmu benar!" : `Yah, jawabannya adalah ${entry.word}`}
          </span>
          <button
            type="button"
            onClick={handleNext}
            className="btn-3d btn-3d-coral rounded-xl px-4 py-2 text-sm font-bold cursor-pointer"
          >
            Main Lagi
          </button>
        </div>
      )}

      {/* A-Z Interactive Keyboard */}
      <div className="grid grid-cols-7 sm:grid-cols-9 gap-1.5 sm:gap-2 max-w-xl mx-auto">
        {LETTERS.map((ch) => {
          const used = guessed.includes(ch);
          const correct = used && entry.word.includes(ch);
          return (
            <button
              key={ch}
              type="button"
              disabled={used || won || lost}
              onClick={() => guessLetter(ch)}
              className={`h-11 rounded-xl font-display font-bold text-base border-2 transition-all cursor-pointer disabled:cursor-not-allowed ${
                correct
                  ? "bg-emerald-500 border-emerald-700 text-white"
                  : used
                    ? "bg-slate-200 border-slate-300 text-slate-400"
                    : "bg-white border-sky-200 text-slate-800 hover:bg-sky-50 hover:border-sky-400 active:translate-y-0.5"
              }`}
            >
              {ch}
            </button>
          );
        })}
      </div>
    </div>
  );
};
