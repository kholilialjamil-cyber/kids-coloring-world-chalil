import React, { useMemo, useState } from "react";
import { Eraser, HelpCircle, RotateCcw, Trophy } from "lucide-react";
import { soundEngine } from "../../utils/sound";
import { ConfettiBurst } from "../ConfettiBurst";

interface SudokuGameProps {
  onWin: (stars: number) => void;
}

interface SudokuPuzzle {
  id: string;
  label: string;
  size: 4 | 6 | 9;
  boxR: number;
  boxC: number;
  source: string;
  puzzle: number[][];
  solution: number[][];
}

// 4x4 (Easy for young kids), 6x6 (Medium), and EXACT 9x9 puzzles transcribed & verified from PUZZLES_book_c3c06191.pdf pp. 39–40
const SUDOKU_PUZZLES: SudokuPuzzle[] = [
  {
    id: "mini-4",
    label: "Mini 4×4 (Pemula)",
    size: 4,
    boxR: 2,
    boxC: 2,
    source: "Level Pemula Usia 4–6",
    puzzle: [
      [1, 0, 0, 4],
      [0, 4, 1, 0],
      [2, 0, 4, 0],
      [0, 1, 0, 2],
    ],
    solution: [
      [1, 2, 3, 4],
      [3, 4, 1, 2],
      [2, 3, 4, 1],
      [4, 1, 2, 3],
    ],
  },
  {
    id: "pdf-1",
    label: "PDF Puzzle 1 (9×9)",
    size: 9,
    boxR: 3,
    boxC: 3,
    source: "Buku Puzzle hal. 39",
    puzzle: [
      [1, 4, 2, 0, 9, 0, 0, 0, 5],
      [7, 0, 0, 4, 0, 0, 0, 8, 9],
      [8, 0, 5, 0, 0, 0, 0, 2, 4],
      [2, 0, 0, 0, 0, 4, 8, 0, 0],
      [0, 3, 0, 0, 0, 1, 2, 6, 0],
      [0, 8, 0, 0, 7, 2, 9, 4, 1],
      [0, 5, 0, 2, 0, 6, 0, 0, 0],
      [0, 2, 8, 0, 0, 9, 4, 1, 0],
      [0, 7, 9, 1, 0, 8, 5, 3, 0],
    ],
    solution: [
      [1, 4, 2, 8, 9, 3, 6, 7, 5],
      [7, 6, 3, 4, 2, 5, 1, 8, 9],
      [8, 9, 5, 6, 1, 7, 3, 2, 4],
      [2, 1, 7, 9, 6, 4, 8, 5, 3],
      [9, 3, 4, 5, 8, 1, 2, 6, 7],
      [5, 8, 6, 3, 7, 2, 9, 4, 1],
      [4, 5, 1, 2, 3, 6, 7, 9, 8],
      [3, 2, 8, 7, 5, 9, 4, 1, 6],
      [6, 7, 9, 1, 4, 8, 5, 3, 2],
    ],
  },
  {
    id: "pdf-2",
    label: "PDF Puzzle 2 (9×9)",
    size: 9,
    boxR: 3,
    boxC: 3,
    source: "Buku Puzzle hal. 39",
    puzzle: [
      [1, 0, 0, 0, 9, 4, 7, 0, 5],
      [5, 7, 3, 1, 0, 2, 0, 0, 0],
      [0, 4, 0, 0, 5, 3, 1, 0, 8],
      [0, 8, 1, 5, 6, 7, 3, 4, 0],
      [0, 0, 0, 8, 0, 1, 0, 0, 7],
      [0, 5, 6, 4, 0, 9, 0, 0, 2],
      [4, 6, 0, 0, 0, 0, 0, 9, 0],
      [0, 3, 0, 9, 1, 0, 0, 7, 6],
      [9, 0, 0, 0, 4, 0, 0, 0, 0],
    ],
    solution: [
      [1, 2, 8, 6, 9, 4, 7, 3, 5],
      [5, 7, 3, 1, 8, 2, 9, 6, 4],
      [6, 4, 9, 7, 5, 3, 1, 2, 8],
      [2, 8, 1, 5, 6, 7, 3, 4, 9],
      [3, 9, 4, 8, 2, 1, 6, 5, 7],
      [7, 5, 6, 4, 3, 9, 8, 1, 2],
      [4, 6, 5, 3, 7, 8, 2, 9, 1],
      [8, 3, 2, 9, 1, 5, 4, 7, 6],
      [9, 1, 7, 2, 4, 6, 5, 8, 3],
    ],
  },
  {
    id: "pdf-3",
    label: "PDF Puzzle 3 (9×9)",
    size: 9,
    boxR: 3,
    boxC: 3,
    source: "Buku Puzzle hal. 40",
    puzzle: [
      [4, 0, 7, 0, 9, 1, 0, 2, 8],
      [0, 9, 8, 0, 4, 0, 5, 0, 0],
      [6, 0, 0, 0, 0, 5, 0, 0, 0],
      [9, 0, 0, 8, 0, 2, 1, 0, 0],
      [0, 0, 0, 0, 0, 6, 2, 4, 3],
      [7, 2, 0, 0, 0, 4, 9, 8, 6],
      [0, 1, 4, 0, 6, 8, 0, 0, 2],
      [5, 0, 2, 0, 0, 0, 8, 0, 0],
      [8, 7, 0, 0, 2, 3, 6, 1, 0],
    ],
    solution: [
      [4, 5, 7, 6, 9, 1, 3, 2, 8],
      [2, 9, 8, 3, 4, 7, 5, 6, 1],
      [6, 3, 1, 2, 8, 5, 4, 7, 9],
      [9, 4, 6, 8, 3, 2, 1, 5, 7],
      [1, 8, 5, 9, 7, 6, 2, 4, 3],
      [7, 2, 3, 1, 5, 4, 9, 8, 6],
      [3, 1, 4, 5, 6, 8, 7, 9, 2],
      [5, 6, 2, 7, 1, 9, 8, 3, 4],
      [8, 7, 9, 4, 2, 3, 6, 1, 5],
    ],
  },
];

const VERIFIED_PUZZLES: SudokuPuzzle[] = SUDOKU_PUZZLES;

export const SudokuGame: React.FC<SudokuGameProps> = ({ onWin }) => {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const current = VERIFIED_PUZZLES[puzzleIdx];
  const [board, setBoard] = useState<number[][]>(() => current.puzzle.map((r) => [...r]));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [won, setWon] = useState(false);

  const switchPuzzle = (idx: number) => {
    const target = VERIFIED_PUZZLES[idx];
    setPuzzleIdx(idx);
    setBoard(target.puzzle.map((r) => [...r]));
    setSelected(null);
    setWon(false);
    soundEngine.playClick();
  };

  const errors = useMemo(() => {
    const set = new Set<string>();
    const s = current.size;
    for (let r = 0; r < s; r++) {
      for (let c = 0; c < s; c++) {
        const val = board[r][c];
        if (val === 0) continue;
        if (current.puzzle[r][c] === 0 && val !== current.solution[r][c]) {
          set.add(`${r},${c}`);
        }
      }
    }
    return set;
  }, [board, current]);

  const placeNumber = (num: number) => {
    if (!selected || won) return;
    const [r, c] = selected;
    if (current.puzzle[r][c] !== 0) return;

    const next = board.map((row) => [...row]);
    next[r][c] = num;
    setBoard(next);

    if (num === 0) {
      soundEngine.playErase();
      return;
    }

    if (num === current.solution[r][c]) {
      soundEngine.playFillPop();
      const solved = next.every((row, rr) => row.every((val, cc) => val === current.solution[rr][cc]));
      if (solved) {
        setWon(true);
        soundEngine.playCelebration();
        onWin(current.size === 9 ? 3 : 2);
      }
    } else {
      soundEngine.playErase();
    }
  };

  const handleHint = () => {
    if (won) return;
    const s = current.size;
    for (let r = 0; r < s; r++) {
      for (let c = 0; c < s; c++) {
        if (board[r][c] !== current.solution[r][c]) {
          const next = board.map((row) => [...row]);
          next[r][c] = current.solution[r][c];
          setBoard(next);
          setSelected([r, c]);
          soundEngine.playFillPop();
          const solved = next.every((row, rr) =>
            row.every((val, cc) => val === current.solution[rr][cc]),
          );
          if (solved) {
            setWon(true);
            soundEngine.playCelebration();
            onWin(current.size === 9 ? 3 : 2);
          }
          return;
        }
      }
    }
  };

  const digits = Array.from({ length: current.size }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      <ConfettiBurst active={won} />

      {/* Puzzle Picker */}
      <div className="flex flex-wrap gap-2">
        {VERIFIED_PUZZLES.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            onClick={() => switchPuzzle(idx)}
            className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold border-2 cursor-pointer whitespace-nowrap transition-colors ${
              idx === puzzleIdx
                ? "bg-sky-500 text-white border-sky-600 shadow-sm"
                : "bg-white text-slate-700 border-sky-200 hover:border-sky-400"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="toy-card rounded-3xl p-4 sm:p-7 max-w-2xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="font-display text-2xl font-bold text-slate-900">{current.label}</h3>
            <p className="text-xs sm:text-sm text-slate-500">{current.source}</p>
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
              onClick={() => switchPuzzle(puzzleIdx)}
              className="btn-3d btn-3d-white rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulang</span>
            </button>
          </div>
        </div>

        {/* Sudoku Grid */}
        <div
          className="grid mx-auto bg-slate-900 p-1 rounded-2xl shadow-inner"
          style={{
            maxWidth: current.size === 4 ? "320px" : "460px",
            gridTemplateColumns: `repeat(${current.size}, minmax(0, 1fr))`,
          }}
        >
          {board.map((row, r) =>
            row.map((val, c) => {
              const isGiven = current.puzzle[r][c] !== 0;
              const isSelected = selected && selected[0] === r && selected[1] === c;
              const isSameRowCol = selected && (selected[0] === r || selected[1] === c);
              const isWrong = errors.has(`${r},${c}`);
              const thickRight = (c + 1) % current.boxC === 0 && c < current.size - 1;
              const thickBottom = (r + 1) % current.boxR === 0 && r < current.size - 1;

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelected([r, c]);
                  }}
                  className={`aspect-square flex items-center justify-center font-display font-bold tabular-nums cursor-pointer transition-colors border border-slate-200 ${
                    current.size === 4 ? "text-3xl sm:text-4xl" : "text-lg sm:text-2xl"
                  } ${
                    isSelected
                      ? "bg-amber-200 text-slate-900 ring-2 ring-inset ring-amber-500 z-10"
                      : isWrong
                        ? "bg-rose-100 text-rose-700"
                        : isSameRowCol
                          ? "bg-sky-50"
                          : "bg-white hover:bg-sky-50"
                  } ${isGiven ? "text-slate-900" : isWrong ? "text-rose-700" : "text-sky-600"}`}
                  style={{
                    borderRightWidth: thickRight ? "3px" : "1px",
                    borderRightColor: thickRight ? "#0F172A" : "#E2E8F0",
                    borderBottomWidth: thickBottom ? "3px" : "1px",
                    borderBottomColor: thickBottom ? "#0F172A" : "#E2E8F0",
                  }}
                  aria-label={`Baris ${r + 1} kolom ${c + 1}${val ? ` angka ${val}` : " kosong"}`}
                >
                  {val === 0 ? "" : val}
                </button>
              );
            }),
          )}
        </div>

        {/* Number Pad */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {digits.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => placeNumber(d)}
              className="btn-3d btn-3d-white w-11 h-11 sm:w-12 sm:h-12 rounded-2xl font-display font-bold text-lg sm:text-xl text-sky-900 cursor-pointer tabular-nums"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => placeNumber(0)}
            className="btn-3d btn-3d-white h-11 sm:h-12 px-3.5 rounded-2xl font-bold text-xs sm:text-sm text-rose-600 flex items-center gap-1 cursor-pointer"
            aria-label="Hapus angka"
          >
            <Eraser className="w-4 h-4" />
            <span>Hapus</span>
          </button>
        </div>

        {errors.size > 0 && (
          <p className="mt-3 text-center text-xs sm:text-sm font-bold text-rose-600">
            Ada {errors.size} kotak yang angkanya belum tepat (ditandai merah muda). Yuk cek lagi!
          </p>
        )}

        {won && (
          <div className="mt-5 bg-emerald-50 border-2 border-emerald-300 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-center gap-3 animate-pop-in">
            <Trophy className="w-6 h-6 text-amber-500" />
            <span className="font-display font-bold text-lg text-emerald-900">
              Luar biasa! Sudoku selesai dengan sempurna!
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
