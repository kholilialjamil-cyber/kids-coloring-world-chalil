import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, HelpCircle, RotateCcw, Star, Trophy } from "lucide-react";
import { soundEngine } from "../../utils/sound";
import { ConfettiBurst } from "../ConfettiBurst";

interface MazeGameProps {
  onWin: (stars: number) => void;
}

interface MazeTheme {
  id: string;
  title: string;
  subtitle: string;
  size: number;
  startLabel: string;
  goalLabel: string;
  color: string;
  seed: number;
}

const MAZE_THEMES: MazeTheme[] = [
  { id: "kelinci", title: "Kelinci ke Wortel", subtitle: "Mudah · 7×7", size: 7, startLabel: "Kelinci", goalLabel: "Wortel", color: "#F97316", seed: 101 },
  { id: "rubah", title: "Rubah ke Jamur", subtitle: "Mudah · 7×7", size: 7, startLabel: "Rubah", goalLabel: "Jamur", color: "#14B8A6", seed: 202 },
  { id: "tikus", title: "Tikus ke Keju", subtitle: "Sedang · 9×9", size: 9, startLabel: "Tikus", goalLabel: "Keju", color: "#F59E0B", seed: 303 },
  { id: "kucing", title: "Kucing ke Susu", subtitle: "Sedang · 9×9", size: 9, startLabel: "Kucing", goalLabel: "Susu", color: "#0EA5E9", seed: 404 },
  { id: "beruang", title: "Beruang ke Madu", subtitle: "Sedang · 9×9", size: 9, startLabel: "Beruang", goalLabel: "Madu", color: "#D97706", seed: 505 },
  { id: "domba", title: "Domba ke Kandang", subtitle: "Sulit · 11×11", size: 11, startLabel: "Domba", goalLabel: "Kandang", color: "#22C55E", seed: 606 },
  { id: "pinguin", title: "Pinguin ke Ikan", subtitle: "Sulit · 11×11", size: 11, startLabel: "Pinguin", goalLabel: "Ikan", color: "#0284C7", seed: 707 },
  { id: "monyet", title: "Monyet ke Pisang", subtitle: "Sulit · 11×11", size: 11, startLabel: "Monyet", goalLabel: "Pisang", color: "#EAB308", seed: 808 },
];

// Deterministic PRNG for repeatable solvable mazes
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

interface CellWalls {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

function generateMaze(size: number, seed: number): CellWalls[][] {
  const rand = mulberry32(seed);
  const grid: CellWalls[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({ top: true, right: true, bottom: true, left: true })),
  );
  const visited: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const stack: [number, number][] = [[0, 0]];
  visited[0][0] = true;

  const dirs = [
    { dr: -1, dc: 0, wall: "top" as const, opp: "bottom" as const },
    { dr: 0, dc: 1, wall: "right" as const, opp: "left" as const },
    { dr: 1, dc: 0, wall: "bottom" as const, opp: "top" as const },
    { dr: 0, dc: -1, wall: "left" as const, opp: "right" as const },
  ];

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const neighbors = dirs
      .map((d) => ({ ...d, nr: r + d.dr, nc: c + d.dc }))
      .filter((n) => n.nr >= 0 && n.nr < size && n.nc >= 0 && n.nc < size && !visited[n.nr][n.nc]);

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const pick = neighbors[Math.floor(rand() * neighbors.length)];
      grid[r][c][pick.wall] = false;
      grid[pick.nr][pick.nc][pick.opp] = false;
      visited[pick.nr][pick.nc] = true;
      stack.push([pick.nr, pick.nc]);
    }
  }
  return grid;
}

function solveMazeBFS(grid: CellWalls[][], start: [number, number], goal: [number, number]): [number, number][] {
  const size = grid.length;
  const q: [number, number][] = [start];
  const prev = new Map<string, string>();
  const key = (r: number, c: number) => `${r},${c}`;
  prev.set(key(start[0], start[1]), "");

  while (q.length > 0) {
    const [r, c] = q.shift()!;
    if (r === goal[0] && c === goal[1]) break;
    const cell = grid[r][c];
    const moves: [number, number, boolean][] = [
      [r - 1, c, !cell.top],
      [r, c + 1, !cell.right],
      [r + 1, c, !cell.bottom],
      [r, c - 1, !cell.left],
    ];
    for (const [nr, nc, open] of moves) {
      if (!open || nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const k = key(nr, nc);
      if (!prev.has(k)) {
        prev.set(k, key(r, c));
        q.push([nr, nc]);
      }
    }
  }

  const path: [number, number][] = [];
  let cur = key(goal[0], goal[1]);
  while (cur) {
    const [r, c] = cur.split(",").map(Number);
    path.unshift([r, c]);
    cur = prev.get(cur) || "";
  }
  return path;
}

// Special Number Path Maze inspired directly by Maze_Game_5 PDF page 6 (Babi ke Kandang: 1 -> 17)
const NUMBER_PATH_GRID: number[][] = [
  [1, 2, 5, 7, 9],
  [4, 3, 4, 8, 10],
  [8, 6, 5, 6, 11],
  [9, 7, 10, 13, 12],
  [12, 11, 14, 15, 16],
];
const NUMBER_TARGET = 16;

function CharacterToken({ label, color }: { label: string; color: string }) {
  return (
    <div
      className="w-4/5 h-4/5 rounded-full flex items-center justify-center font-display font-bold text-white shadow-md border-2 border-white text-[10px] sm:text-xs leading-none"
      style={{ backgroundColor: color }}
      title={label}
    >
      {label.slice(0, 2).toUpperCase()}
    </div>
  );
}

export const MazeGame: React.FC<MazeGameProps> = ({ onWin }) => {
  const [mode, setMode] = useState<"classic" | "number">("classic");
  const [themeIdx, setThemeIdx] = useState(0);
  const [roundSeedOffset, setRoundSeedOffset] = useState(0);
  const [player, setPlayer] = useState<[number, number]>([0, 0]);
  const [trail, setTrail] = useState<string[]>(["0,0"]);
  const [showHint, setShowHint] = useState(false);
  const [won, setWon] = useState(false);
  const [steps, setSteps] = useState(0);

  // Number path state
  const [numCurrent, setNumCurrent] = useState(1);
  const [numVisited, setNumVisited] = useState<string[]>(["0,0"]);
  const [numWon, setNumWon] = useState(false);
  const [numWrongKey, setNumWrongKey] = useState<string | null>(null);

  const theme = MAZE_THEMES[themeIdx];
  const grid = useMemo(
    () => generateMaze(theme.size, theme.seed + roundSeedOffset),
    [theme.size, theme.seed, roundSeedOffset],
  );
  const hintPath = useMemo(
    () => solveMazeBFS(grid, player, [theme.size - 1, theme.size - 1]),
    [grid, player, theme.size],
  );
  const hintKeys = useMemo(
    () => new Set(showHint ? hintPath.slice(0, 4).map(([r, c]) => `${r},${c}`) : []),
    [showHint, hintPath],
  );

  const resetClassic = useCallback((nextSeedOffset?: number) => {
    if (typeof nextSeedOffset === "number") setRoundSeedOffset(nextSeedOffset);
    setPlayer([0, 0]);
    setTrail(["0,0"]);
    setShowHint(false);
    setWon(false);
    setSteps(0);
  }, []);

  const movePlayer = useCallback(
    (dr: number, dc: number) => {
      if (won || mode !== "classic") return;
      const [r, c] = player;
      const cell = grid[r][c];
      const blocked =
        (dr === -1 && cell.top) ||
        (dr === 1 && cell.bottom) ||
        (dc === -1 && cell.left) ||
        (dc === 1 && cell.right);
      if (blocked) {
        soundEngine.playErase();
        return;
      }
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= theme.size || nc < 0 || nc >= theme.size) return;

      setPlayer([nr, nc]);
      setSteps((s) => s + 1);
      setShowHint(false);
      setTrail((prev) => {
        const k = `${nr},${nc}`;
        return prev.includes(k) ? prev : [...prev, k];
      });
      soundEngine.playFillPop();

      if (nr === theme.size - 1 && nc === theme.size - 1) {
        setWon(true);
        soundEngine.playCelebration();
        onWin(theme.size >= 11 ? 3 : theme.size >= 9 ? 2 : 1);
      }
    },
    [won, mode, player, grid, theme.size, onWin],
  );

  const handleCellClick = (nr: number, nc: number) => {
    const [r, c] = player;
    const dist = Math.abs(nr - r) + Math.abs(nc - c);
    if (dist === 1) {
      movePlayer(nr - r, nc - c);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (mode !== "classic") return;
      if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") {
        e.preventDefault();
        movePlayer(-1, 0);
      } else if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") {
        e.preventDefault();
        movePlayer(1, 0);
      } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        e.preventDefault();
        movePlayer(0, -1);
      } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        e.preventDefault();
        movePlayer(0, 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, movePlayer]);

  const handleNumberCell = (r: number, c: number, val: number) => {
    if (numWon) return;
    const last = numVisited[numVisited.length - 1];
    const [lr, lc] = last.split(",").map(Number);
    const adjacent = Math.abs(r - lr) <= 1 && Math.abs(c - lc) <= 1 && !(r === lr && c === lc);
    const key = `${r},${c}`;
    if (val === numCurrent + 1 && adjacent && !numVisited.includes(key)) {
      setNumCurrent(val);
      setNumVisited((prev) => [...prev, key]);
      setNumWrongKey(null);
      soundEngine.playFillPop();
      if (val === NUMBER_TARGET) {
        setNumWon(true);
        soundEngine.playCelebration();
        onWin(2);
      }
    } else {
      setNumWrongKey(key);
      soundEngine.playErase();
      window.setTimeout(() => setNumWrongKey(null), 350);
    }
  };

  return (
    <div className="space-y-6">
      <ConfettiBurst active={won || numWon} />

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-sky-200/70 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMode("classic");
            }}
            className={`px-4 py-2 text-sm font-bold rounded-xl cursor-pointer whitespace-nowrap transition-colors ${
              mode === "classic" ? "bg-white text-sky-900 shadow-sm" : "text-sky-800 hover:text-sky-950"
            }`}
          >
            Labirin Peta Hewan
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMode("number");
            }}
            className={`px-4 py-2 text-sm font-bold rounded-xl cursor-pointer whitespace-nowrap transition-colors ${
              mode === "number" ? "bg-white text-sky-900 shadow-sm" : "text-sky-800 hover:text-sky-950"
            }`}
          >
            Labirin Angka 1–16
          </button>
        </div>

        <p className="text-xs sm:text-sm font-semibold text-slate-600">
          Terinspirasi dari buku <span className="text-slate-900 font-bold">Maze Game & Activity Puzzle</span>
        </p>
      </div>

      {mode === "classic" ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Theme Picker Sidebar */}
          <div className="xl:col-span-4 space-y-3">
            <div className="toy-card rounded-3xl p-4 sm:p-5 space-y-2.5">
              <h3 className="font-display font-bold text-lg text-slate-900">Pilih Misi Labirin</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2">
                {MAZE_THEMES.map((item, idx) => {
                  const active = idx === themeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setThemeIdx(idx);
                        resetClassic(0);
                      }}
                      className={`w-full text-left rounded-2xl px-3.5 py-2.5 border-2 flex items-center justify-between gap-2 cursor-pointer transition-all ${
                        active
                          ? "bg-sky-50 border-sky-500 shadow-sm"
                          : "bg-white border-sky-100 hover:border-sky-300"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-display font-bold text-sm text-slate-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500">{item.subtitle}</p>
                      </div>
                      <span
                        className="w-4 h-4 rounded-full shrink-0 border-2 border-white shadow-sm"
                        style={{ backgroundColor: item.color }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Maze Board */}
          <div className="xl:col-span-8 toy-card rounded-3xl p-5 sm:p-6 flex flex-col items-center">
            <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-slate-900">{theme.title}</h3>
                <p className="text-sm text-slate-600 tabular-nums">
                  Bantu {theme.startLabel} menuju {theme.goalLabel} · {steps} langkah
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowHint(true);
                  }}
                  className="btn-3d btn-3d-amber rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Petunjuk</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUndo();
                    resetClassic(roundSeedOffset + 1);
                  }}
                  className="btn-3d btn-3d-white rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Acak Baru</span>
                </button>
              </div>
            </div>

            {/* Interactive Grid Maze */}
            <div
              className="w-full max-w-[460px] aspect-square bg-white rounded-2xl border-4 border-sky-900 overflow-hidden grid shadow-inner"
              style={{
                gridTemplateColumns: `repeat(${theme.size}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${theme.size}, minmax(0, 1fr))`,
              }}
            >
              {grid.map((row, r) =>
                row.map((cell, c) => {
                  const key = `${r},${c}`;
                  const isPlayer = player[0] === r && player[1] === c;
                  const isGoal = r === theme.size - 1 && c === theme.size - 1;
                  const isTrail = trail.includes(key);
                  const isHint = hintKeys.has(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleCellClick(r, c)}
                      className={`relative flex items-center justify-center cursor-pointer transition-colors ${
                        isHint
                          ? "bg-amber-100"
                          : isTrail
                            ? "bg-sky-50"
                            : "bg-white hover:bg-sky-50/60"
                      }`}
                      style={{
                        borderTop: cell.top ? "2.5px solid #0C4A6E" : "1px solid transparent",
                        borderRight: cell.right ? "2.5px solid #0C4A6E" : "1px solid transparent",
                        borderBottom: cell.bottom ? "2.5px solid #0C4A6E" : "1px solid transparent",
                        borderLeft: cell.left ? "2.5px solid #0C4A6E" : "1px solid transparent",
                      }}
                      aria-label={`Kotak baris ${r + 1} kolom ${c + 1}`}
                    >
                      {isPlayer ? (
                        <CharacterToken label={theme.startLabel} color={theme.color} />
                      ) : isGoal ? (
                        <div className="w-4/5 h-4/5 rounded-full bg-emerald-500 border-2 border-white shadow flex items-center justify-center">
                          <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
                        </div>
                      ) : isTrail ? (
                        <span className="w-2.5 h-2.5 rounded-full bg-sky-300" />
                      ) : null}
                    </button>
                  );
                }),
              )}
            </div>

            {won && (
              <div className="mt-5 bg-emerald-50 border-2 border-emerald-300 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-center gap-3 animate-pop-in">
                <Trophy className="w-6 h-6 text-amber-500" />
                <span className="font-display font-bold text-lg text-emerald-900">
                  Hebat! {theme.startLabel} sampai ke {theme.goalLabel}!
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = (themeIdx + 1) % MAZE_THEMES.length;
                    setThemeIdx(nextIdx);
                    resetClassic(0);
                  }}
                  className="btn-3d btn-3d-mint rounded-xl px-4 py-2 text-sm font-bold cursor-pointer"
                >
                  Level Berikutnya
                </button>
              </div>
            )}

            {/* Touch D-Pad Controls */}
            <div className="mt-5 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => movePlayer(-1, 0)}
                className="btn-3d btn-3d-white w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
                aria-label="Atas"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => movePlayer(0, -1)}
                  className="btn-3d btn-3d-white w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
                  aria-label="Kiri"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => movePlayer(1, 0)}
                  className="btn-3d btn-3d-white w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
                  aria-label="Bawah"
                >
                  <ArrowDown className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => movePlayer(0, 1)}
                  className="btn-3d btn-3d-white w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer"
                  aria-label="Kanan"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Klik kotak di sebelah karakter, pakai panah keyboard (WASD), atau tombol arah di atas
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Number Path Maze (1 -> 16) */
        <div className="toy-card rounded-3xl p-5 sm:p-8 max-w-2xl mx-auto text-center">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 text-left">
            <div>
              <h3 className="font-display text-2xl font-bold text-slate-900">
                Labirin Angka: Babi ke Kandang
              </h3>
              <p className="text-sm text-slate-600 tabular-nums">
                Klik angka berurutan dari <strong>1</strong> sampai <strong>{NUMBER_TARGET}</strong>! Sekarang cari angka{" "}
                <strong className="text-sky-700">{Math.min(numCurrent + 1, NUMBER_TARGET)}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setNumCurrent(1);
                setNumVisited(["0,0"]);
                setNumWon(false);
                soundEngine.playUndo();
              }}
              className="btn-3d btn-3d-white rounded-xl px-4 py-2 text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulang</span>
            </button>
          </div>

          <div className="grid grid-cols-5 gap-2.5 sm:gap-3.5 max-w-md mx-auto">
            {NUMBER_PATH_GRID.map((row, r) =>
              row.map((val, c) => {
                const key = `${r},${c}`;
                const visited = numVisited.includes(key);
                const isLast = numVisited[numVisited.length - 1] === key;
                const wrong = numWrongKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleNumberCell(r, c, val)}
                    className={`aspect-square rounded-full font-display font-bold text-xl sm:text-2xl border-3 transition-transform cursor-pointer tabular-nums flex items-center justify-center ${
                      wrong
                        ? "bg-rose-100 border-rose-500 text-rose-700 scale-95"
                        : isLast
                          ? "bg-amber-400 border-amber-600 text-amber-950 scale-105 shadow-md"
                          : visited
                            ? "bg-emerald-500 border-emerald-700 text-white"
                            : "bg-white border-sky-300 text-slate-800 hover:border-sky-500 hover:bg-sky-50"
                    }`}
                  >
                    {val}
                  </button>
                );
              }),
            )}
          </div>

          {numWon && (
            <div className="mt-6 bg-emerald-50 border-2 border-emerald-300 rounded-2xl px-5 py-3.5 inline-flex items-center gap-3 animate-pop-in">
              <Trophy className="w-6 h-6 text-amber-500" />
              <span className="font-display font-bold text-lg text-emerald-900">
                Hebat! Kamu berhasil mengurutkan angka 1 sampai 16!
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
