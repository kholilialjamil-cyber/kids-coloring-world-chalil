import React, { useEffect, useState } from "react";
import { Bot, RotateCcw, Trophy, Users } from "lucide-react";
import { soundEngine } from "../../utils/sound";
import { ConfettiBurst } from "../ConfettiBurst";

interface TicTacToeGameProps {
  onWin: (stars: number) => void;
}

type Cell = "X" | "O" | null;
type GameMode = "bot" | "pvp";
type BotDifficulty = "easy" | "smart";

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Cell[]): { winner: "X" | "O" | "draw" | null; line: number[] } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: "draw", line: [] };
  }
  return { winner: null, line: [] };
}

function chooseBotMove(board: Cell[], difficulty: BotDifficulty): number {
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (empty.length === 0) return -1;

  if (difficulty === "easy") {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  // Smart bot: win if possible -> block X -> center -> corner -> random
  for (const idx of empty) {
    const test = [...board];
    test[idx] = "O";
    if (checkWinner(test).winner === "O") return idx;
  }
  for (const idx of empty) {
    const test = [...board];
    test[idx] = "X";
    if (checkWinner(test).winner === "X") return idx;
  }
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
  return empty[Math.floor(Math.random() * empty.length)];
}

export const TicTacToeGame: React.FC<TicTacToeGameProps> = ({ onWin }) => {
  const [mode, setMode] = useState<GameMode>("bot");
  const [botDiff, setBotDiff] = useState<BotDifficulty>("easy");
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 });
  const [botThinking, setBotThinking] = useState(false);

  const { winner, line } = checkWinner(board);

  const resetBoard = () => {
    setBoard(Array(9).fill(null));
    setTurn("X");
    setBotThinking(false);
    soundEngine.playUndo();
  };

  const handleMove = (idx: number, player: "X" | "O") => {
    const next = [...board];
    next[idx] = player;
    setBoard(next);
    soundEngine.playFillPop();

    const result = checkWinner(next);
    if (result.winner) {
      setScores((prev) => ({
        ...prev,
        [result.winner!]: prev[result.winner!] + 1,
      }));
      if (result.winner === "X") {
        soundEngine.playCelebration();
        onWin(botDiff === "smart" && mode === "bot" ? 2 : 1);
      } else if (result.winner === "O" && mode === "pvp") {
        soundEngine.playCelebration();
        onWin(1);
      } else {
        soundEngine.playClick();
      }
    } else {
      setTurn(player === "X" ? "O" : "X");
    }
  };

  // Bot turn with friendly 450ms pause
  useEffect(() => {
    if (mode !== "bot" || turn !== "O" || winner) return;
    setBotThinking(true);
    const timer = window.setTimeout(() => {
      const move = chooseBotMove(board, botDiff);
      setBotThinking(false);
      if (move >= 0) handleMove(move, "O");
    }, 450);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, turn, winner, botDiff, board]);

  const handleCellClick = (idx: number) => {
    if (board[idx] || winner || botThinking) return;
    if (mode === "bot" && turn !== "X") return;
    handleMove(idx, turn);
  };

  return (
    <div className="toy-card rounded-3xl p-5 sm:p-8 max-w-xl mx-auto text-center space-y-6">
      <ConfettiBurst active={winner === "X" || (winner === "O" && mode === "pvp")} />

      {/* Mode Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-1 p-1 bg-sky-100 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setMode("bot");
              resetBoard();
            }}
            className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl flex items-center gap-1.5 cursor-pointer ${
              mode === "bot" ? "bg-white text-sky-900 shadow-sm" : "text-sky-700"
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Lawan Komputer</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("pvp");
              resetBoard();
            }}
            className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl flex items-center gap-1.5 cursor-pointer ${
              mode === "pvp" ? "bg-white text-sky-900 shadow-sm" : "text-sky-700"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>2 Pemain</span>
          </button>
        </div>

        {mode === "bot" && (
          <div className="flex items-center gap-1 p-1 bg-amber-100 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setBotDiff("easy");
                resetBoard();
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl cursor-pointer ${
                botDiff === "easy" ? "bg-white text-amber-900 shadow-sm" : "text-amber-800"
              }`}
            >
              Mudah
            </button>
            <button
              type="button"
              onClick={() => {
                setBotDiff("smart");
                resetBoard();
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl cursor-pointer ${
                botDiff === "smart" ? "bg-white text-amber-900 shadow-sm" : "text-amber-800"
              }`}
            >
              Pintar
            </button>
          </div>
        )}
      </div>

      {/* Score Strip */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 py-2.5">
          <p className="text-xs font-bold text-sky-700">Pemain X</p>
          <p className="font-display text-2xl font-bold text-sky-900 tabular-nums">{scores.X}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 border-2 border-slate-200 py-2.5">
          <p className="text-xs font-bold text-slate-600">Seri</p>
          <p className="font-display text-2xl font-bold text-slate-800 tabular-nums">{scores.draw}</p>
        </div>
        <div className="rounded-2xl bg-pink-50 border-2 border-pink-200 py-2.5">
          <p className="text-xs font-bold text-pink-700">{mode === "bot" ? "Komputer O" : "Pemain O"}</p>
          <p className="font-display text-2xl font-bold text-pink-900 tabular-nums">{scores.O}</p>
        </div>
      </div>

      {/* Turn / Winner Label */}
      <div className="font-display text-xl font-bold text-slate-900 flex items-center justify-center gap-2 min-h-[32px]">
        {winner ? (
          <>
            {winner !== "draw" && <Trophy className="w-6 h-6 text-amber-500" />}
            <span>
              {winner === "draw"
                ? "Hasilnya Seri! Seru banget!"
                : winner === "X"
                  ? "Hore! Pemain X Menang!"
                  : mode === "bot"
                    ? "Komputer Menang! Coba lagi yuk!"
                    : "Hore! Pemain O Menang!"}
            </span>
          </>
        ) : botThinking ? (
          <span className="text-pink-600">Komputer sedang berpikir...</span>
        ) : (
          <span>
            Giliran:{" "}
            <strong className={turn === "X" ? "text-sky-600" : "text-pink-600"}>
              {turn === "X" ? "Pemain X" : mode === "bot" ? "Komputer O" : "Pemain O"}
            </strong>
          </span>
        )}
      </div>

      {/* 3x3 Board */}
      <div className="grid grid-cols-3 gap-3 max-w-[330px] mx-auto">
        {board.map((val, idx) => {
          const isWinCell = line.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleCellClick(idx)}
              className={`aspect-square rounded-3xl border-3 font-display text-5xl sm:text-6xl font-bold flex items-center justify-center transition-all cursor-pointer ${
                isWinCell
                  ? "bg-amber-200 border-amber-500 scale-105 shadow-md"
                  : "bg-slate-50 border-sky-200 hover:bg-sky-50 hover:border-sky-400 active:scale-95"
              } ${val === "X" ? "text-sky-600" : "text-pink-500"}`}
              aria-label={`Kotak ${idx + 1}${val ? ` terisi ${val}` : " kosong"}`}
            >
              {val}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={resetBoard}
        className="btn-3d btn-3d-coral rounded-2xl px-6 py-3 inline-flex items-center gap-2 font-bold cursor-pointer"
      >
        <RotateCcw className="w-5 h-5" />
        <span>Main Lagi</span>
      </button>
    </div>
  );
};
