import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bot, Dices, RotateCcw, Trophy, Users } from "lucide-react";
import { soundEngine } from "../../utils/sound";
import { ConfettiBurst } from "../ConfettiBurst";

interface SnakesLaddersGameProps {
  onWin: (stars: number) => void;
}

type GameMode = "bot" | "2p" | "3p" | "4p";

interface PlayerConfig {
  id: number;
  name: string;
  short: string;
  color: string;
  border: string;
  bgSoft: string;
  isBot?: boolean;
}

const ALL_PLAYERS: PlayerConfig[] = [
  { id: 0, name: "Pemain 1", short: "P1", color: "#EF4444", border: "#991B1B", bgSoft: "bg-red-50 border-red-200" },
  { id: 1, name: "Pemain 2", short: "P2", color: "#0EA5E9", border: "#075985", bgSoft: "bg-sky-50 border-sky-200" },
  { id: 2, name: "Pemain 3", short: "P3", color: "#22C55E", border: "#166534", bgSoft: "bg-emerald-50 border-emerald-200" },
  { id: 3, name: "Pemain 4", short: "P4", color: "#F59E0B", border: "#92400E", bgSoft: "bg-amber-50 border-amber-200" },
];

// 7 Ladders (strictly climbing up) & 7 friendly Cartoon Snakes (strictly sliding down)
// All 28 endpoints are completely unique and exclude 1 & 100.
const LADDERS: Record<number, number> = {
  4: 25,
  13: 46,
  33: 49,
  42: 63,
  50: 69,
  62: 81,
  74: 92,
};

const SNAKES: Record<number, number> = {
  27: 5,
  40: 3,
  43: 18,
  54: 31,
  66: 45,
  89: 53,
  99: 41,
};

const SNAKE_PALETTES = [
  { body: "#22C55E", stripe: "#86EFAC", outline: "#14532D" },
  { body: "#A855F7", stripe: "#D8B4FE", outline: "#581C87" },
  { body: "#F97316", stripe: "#FED7AA", outline: "#7C2D12" },
  { body: "#EC4899", stripe: "#FBCFE8", outline: "#831843" },
  { body: "#14B8A6", stripe: "#99F6E4", outline: "#134E4A" },
  { body: "#EF4444", stripe: "#FECACA", outline: "#7F1D1D" },
  { body: "#3B82F6", stripe: "#BFDBFE", outline: "#1E3A8A" },
];

// Convert square number (1..100) to grid row (0 top .. 9 bottom) and col (0 left .. 9 right)
function cellToRowCol(cell: number): { row: number; col: number } {
  const idx = Math.max(1, Math.min(100, cell)) - 1;
  const fromBottom = Math.floor(idx / 10);
  const row = 9 - fromBottom;
  const offset = idx % 10;
  const col = fromBottom % 2 === 0 ? offset : 9 - offset;
  return { row, col };
}

// Center coordinates inside a 1000x1000 SVG board overlay
function cellCenter(cell: number): { x: number; y: number } {
  const { row, col } = cellToRowCol(cell);
  return { x: col * 100 + 50, y: row * 100 + 50 };
}

const TILE_COLORS = ["#FFFFFF", "#E0F2FE", "#FEF9C3", "#DCFCE7", "#FFEDD5", "#F3E8FF"];

const PIP_LAYOUTS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[26, 26], [50, 50], [74, 74]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

const DiceFace: React.FC<{ value: number; rolling: boolean }> = ({ value, rolling }) => {
  const pips = PIP_LAYOUTS[value] || PIP_LAYOUTS[1];
  return (
    <div
      className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white border-4 border-sky-200 shadow-[0_8px_0_#bae6fd,inset_0_-4px_0_#e2e8f0] flex items-center justify-center transition-transform ${
        rolling ? "animate-bounce scale-105 rotate-12" : ""
      }`}
    >
      <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20">
        {pips.map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r="9.5"
            fill={value === 6 ? "#EF4444" : "#1E293B"}
          />
        ))}
      </svg>
    </div>
  );
};

// Render a cute chunky wooden ladder between `from` and `to`
const LadderSvg: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const a = cellCenter(from);
  const b = cellCenter(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * 18;
  const ny = (dx / len) * 18;
  const rungCount = Math.max(4, Math.floor(len / 52));

  return (
    <g opacity="0.96">
      {/* Soft shadow */}
      <line
        x1={a.x + nx + 4}
        y1={a.y + ny + 5}
        x2={b.x + nx + 4}
        y2={b.y + ny + 5}
        stroke="rgba(15,23,42,0.16)"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <line
        x1={a.x - nx + 4}
        y1={a.y - ny + 5}
        x2={b.x - nx + 4}
        y2={b.y - ny + 5}
        stroke="rgba(15,23,42,0.16)"
        strokeWidth="12"
        strokeLinecap="round"
      />
      {/* Rungs */}
      {Array.from({ length: rungCount }).map((_, i) => {
        const t = (i + 0.65) / (rungCount + 0.3);
        const rx = a.x + dx * t;
        const ry = a.y + dy * t;
        return (
          <g key={i}>
            <line
              x1={rx - nx}
              y1={ry - ny}
              x2={rx + nx}
              y2={ry + ny}
              stroke="#78350F"
              strokeWidth="11"
              strokeLinecap="round"
            />
            <line
              x1={rx - nx}
              y1={ry - ny}
              x2={rx + nx}
              y2={ry + ny}
              stroke="#FCD34D"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
        );
      })}
      {/* Side Rails */}
      {[1, -1].map((sign) => (
        <g key={sign}>
          <line
            x1={a.x + nx * sign}
            y1={a.y + ny * sign}
            x2={b.x + nx * sign}
            y2={b.y + ny * sign}
            stroke="#78350F"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <line
            x1={a.x + nx * sign}
            y1={a.y + ny * sign}
            x2={b.x + nx * sign}
            y2={b.y + ny * sign}
            stroke="#D97706"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <line
            x1={a.x + nx * sign - 1.5}
            y1={a.y + ny * sign - 1.5}
            x2={b.x + nx * sign - 1.5}
            y2={b.y + ny * sign - 1.5}
            stroke="#FDE68A"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      ))}
    </g>
  );
};

// Render an adorable wavy cartoon snake from `head` down to `tail`
const SnakeSvg: React.FC<{ head: number; tail: number; paletteIndex: number }> = ({
  head,
  tail,
  paletteIndex,
}) => {
  const h = cellCenter(head);
  const t = cellCenter(tail);
  const pal = SNAKE_PALETTES[paletteIndex % SNAKE_PALETTES.length];
  const dx = t.x - h.x;
  const dy = t.y - h.y;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const amp = Math.min(68, Math.max(36, len * 0.16));

  const c1x = h.x + dx * 0.25 + nx * amp;
  const c1y = h.y + dy * 0.25 + ny * amp;
  const mx = h.x + dx * 0.5;
  const my = h.y + dy * 0.5;
  const c2x = h.x + dx * 0.75 - nx * amp;
  const c2y = h.y + dy * 0.75 - ny * amp;

  const d = `M ${h.x} ${h.y} Q ${c1x} ${c1y}, ${mx} ${my} T ${t.x} ${t.y}`;
  const angle = Math.atan2(c1y - h.y, c1x - h.x) * (180 / Math.PI) - 90;

  return (
    <g opacity="0.94">
      {/* Ground shadow */}
      <path
        d={d}
        transform="translate(4, 6)"
        fill="none"
        stroke="rgba(15,23,42,0.16)"
        strokeWidth="24"
        strokeLinecap="round"
      />
      {/* Dark outline */}
      <path d={d} fill="none" stroke={pal.outline} strokeWidth="26" strokeLinecap="round" />
      {/* Body fill */}
      <path d={d} fill="none" stroke={pal.body} strokeWidth="18" strokeLinecap="round" />
      {/* Cute stripe dashes */}
      <path
        d={d}
        fill="none"
        stroke={pal.stripe}
        strokeWidth="9"
        strokeDasharray="12 18"
        strokeLinecap="round"
      />
      {/* Smiling cute head */}
      <g transform={`translate(${h.x}, ${h.y}) rotate(${angle})`}>
        {/* Forked little tongue */}
        <path
          d="M 0 -20 L 0 -30 M 0 -30 L -5 -36 M 0 -30 L 5 -36"
          fill="none"
          stroke="#EF4444"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <ellipse cx="0" cy="-2" rx="20" ry="22" fill={pal.body} stroke={pal.outline} strokeWidth="5" />
        {/* Big cute eyes */}
        <circle cx="-7" cy="-6" r="5.8" fill="#FFFFFF" stroke={pal.outline} strokeWidth="2" />
        <circle cx="7" cy="-6" r="5.8" fill="#FFFFFF" stroke={pal.outline} strokeWidth="2" />
        <circle cx="-7" cy="-5" r="2.7" fill="#0F172A" />
        <circle cx="7" cy="-5" r="2.7" fill="#0F172A" />
        <circle cx="-6" cy="-6.5" r="1" fill="#FFFFFF" />
        <circle cx="8" cy="-6.5" r="1" fill="#FFFFFF" />
        {/* Happy cheeks */}
        <circle cx="-11" cy="3" r="3" fill="#FDA4AF" opacity="0.7" />
        <circle cx="11" cy="3" r="3" fill="#FDA4AF" opacity="0.7" />
      </g>
    </g>
  );
};

export const SnakesLaddersGame: React.FC<SnakesLaddersGameProps> = ({ onWin }) => {
  const [mode, setMode] = useState<GameMode>("bot");
  const [positions, setPositions] = useState<number[]>([1, 1]);
  const [turn, setTurn] = useState<number>(0);
  const [diceValue, setDiceValue] = useState<number>(6);
  const [rolling, setRolling] = useState<boolean>(false);
  const [moving, setMoving] = useState<boolean>(false);
  const [winnerIdx, setWinnerIdx] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>("Tekan Lempar Dadu untuk mulai petualangan!");

  const moveTimerRef = useRef<number | null>(null);
  const botTimerRef = useRef<number | null>(null);
  const rollTimerRef = useRef<number | null>(null);

  const players: PlayerConfig[] = useMemo(() => {
    if (mode === "bot") {
      return [
        { ...ALL_PLAYERS[0], name: "Kamu", short: "P1" },
        { ...ALL_PLAYERS[1], name: "Bot Ceria", short: "BOT", isBot: true },
      ];
    }
    const count = mode === "2p" ? 2 : mode === "3p" ? 3 : 4;
    return ALL_PLAYERS.slice(0, count);
  }, [mode]);

  const clearTimers = () => {
    if (moveTimerRef.current) window.clearTimeout(moveTimerRef.current);
    if (botTimerRef.current) window.clearTimeout(botTimerRef.current);
    if (rollTimerRef.current) window.clearInterval(rollTimerRef.current);
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const resetGame = useCallback((nextMode?: GameMode) => {
    clearTimers();
    const targetMode = nextMode ?? mode;
    if (nextMode) setMode(nextMode);
    const count = targetMode === "4p" ? 4 : targetMode === "3p" ? 3 : 2;
    setPositions(Array.from({ length: count }, () => 1));
    setTurn(0);
    setDiceValue(6);
    setRolling(false);
    setMoving(false);
    setWinnerIdx(null);
    setStatusMsg("Tekan Lempar Dadu untuk mulai petualangan!");
    soundEngine.playClick();
  }, [mode]);

  const boardCells = useMemo(() => {
    const rows: number[][] = [];
    for (let r = 0; r < 10; r++) {
      const fromBottom = 9 - r;
      const start = fromBottom * 10 + 1;
      const row = Array.from({ length: 10 }, (_, c) => start + c);
      if (fromBottom % 2 === 1) row.reverse();
      rows.push(row);
    }
    return rows.flat();
  }, []);

  const performRoll = useCallback(
    (activeTurn: number, currentPositions: number[]) => {
      if (rolling || moving || winnerIdx !== null) return;
      const activePlayer = players[activeTurn];
      setRolling(true);
      soundEngine.playClick();

      let ticks = 0;
      const finalRoll = Math.floor(Math.random() * 6) + 1;

      rollTimerRef.current = window.setInterval(() => {
        ticks++;
        setDiceValue(Math.floor(Math.random() * 6) + 1);
        if (ticks >= 7) {
          if (rollTimerRef.current) window.clearInterval(rollTimerRef.current);
          setDiceValue(finalRoll);
          setRolling(false);
          setMoving(true);

          const startPos = currentPositions[activeTurn];
          const targetPos = Math.min(100, startPos + finalRoll);
          let step = startPos;

          const hopNext = () => {
            if (step < targetPos) {
              step++;
              soundEngine.playFillPop();
              setPositions((prev) => {
                const next = [...prev];
                next[activeTurn] = step;
                return next;
              });
              moveTimerRef.current = window.setTimeout(hopNext, 165);
              return;
            }

            // Reached finish!
            if (targetPos >= 100) {
              setMoving(false);
              setWinnerIdx(activeTurn);
              setStatusMsg(`🎉 Hore! ${activePlayer.name} mencapai petak 100 dan MENANG!`);
              soundEngine.playCelebration();
              if (!activePlayer.isBot) {
                onWin(3);
              }
              return;
            }

            // Check Ladder
            const ladderDest = LADDERS[targetPos];
            if (ladderDest) {
              setStatusMsg(`🪜 Yeay! ${activePlayer.name} naik tangga dari ${targetPos} ke ${ladderDest}!`);
              soundEngine.playCelebration();
              moveTimerRef.current = window.setTimeout(() => {
                setPositions((prev) => {
                  const next = [...prev];
                  next[activeTurn] = ladderDest;
                  return next;
                });
                const extraTurn = finalRoll === 6;
                const nextTurn = extraTurn ? activeTurn : (activeTurn + 1) % players.length;
                setTurn(nextTurn);
                setMoving(false);
                if (extraTurn) {
                  setStatusMsg(`🎲 ${activePlayer.name} dapat angka 6! Lempar lagi ya!`);
                }
              }, 380);
              return;
            }

            // Check Snake
            const snakeDest = SNAKES[targetPos];
            if (snakeDest) {
              setStatusMsg(`🐍 Ups! ${activePlayer.name} turun ular dari ${targetPos} ke ${snakeDest}!`);
              soundEngine.playUndo();
              moveTimerRef.current = window.setTimeout(() => {
                setPositions((prev) => {
                  const next = [...prev];
                  next[activeTurn] = snakeDest;
                  return next;
                });
                const extraTurn = finalRoll === 6;
                const nextTurn = extraTurn ? activeTurn : (activeTurn + 1) % players.length;
                setTurn(nextTurn);
                setMoving(false);
                if (extraTurn) {
                  setStatusMsg(`🎲 ${activePlayer.name} dapat angka 6! Lempar lagi ya!`);
                }
              }, 420);
              return;
            }

            // Normal move
            const extraTurn = finalRoll === 6;
            const nextTurn = extraTurn ? activeTurn : (activeTurn + 1) % players.length;
            setTurn(nextTurn);
            setMoving(false);
            if (extraTurn) {
              setStatusMsg(`🎲 ${activePlayer.name} dapat angka 6! Lempar sekali lagi!`);
            } else {
              setStatusMsg(
                `${activePlayer.name} dapat ${finalRoll} → petak ${targetPos}. Giliran ${players[nextTurn].name}!`,
              );
            }
          };

          moveTimerRef.current = window.setTimeout(hopNext, 180);
        }
      }, 65);
    },
    [rolling, moving, winnerIdx, players, onWin],
  );

  // Automatic Bot turn when it's Bot Ceria's turn
  useEffect(() => {
    const activePlayer = players[turn];
    if (winnerIdx !== null || rolling || moving || !activePlayer?.isBot) return;
    botTimerRef.current = window.setTimeout(() => {
      performRoll(turn, positions);
    }, 750);
    return () => {
      if (botTimerRef.current) window.clearTimeout(botTimerRef.current);
    };
  }, [turn, players, winnerIdx, rolling, moving, positions, performRoll]);

  const activePlayer = players[turn];
  const isBusy = rolling || moving || Boolean(activePlayer?.isBot);

  return (
    <div className="space-y-5">
      <ConfettiBurst active={winnerIdx !== null} />

      {/* Top Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "bot", label: "vs Bot Ceria", icon: <Bot className="w-4 h-4" /> },
              { id: "2p", label: "2 Pemain", icon: <Users className="w-4 h-4" /> },
              { id: "3p", label: "3 Pemain", icon: <Users className="w-4 h-4" /> },
              { id: "4p", label: "4 Pemain", icon: <Users className="w-4 h-4" /> },
            ] as { id: GameMode; label: string; icon: React.ReactNode }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => resetGame(m.id)}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold border-2 flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                mode === m.id
                  ? "bg-sky-500 text-white border-sky-600 shadow-sm"
                  : "bg-white text-slate-700 border-sky-200 hover:border-sky-400"
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => resetGame()}
          className="btn-3d btn-3d-white rounded-2xl px-4 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Main Ulang</span>
        </button>
      </div>

      {/* Main Board + Controls Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* 10x10 Board */}
        <div className="xl:col-span-8 toy-card rounded-[2rem] p-2.5 sm:p-4 bg-white">
          <div className="relative w-full aspect-square rounded-2xl overflow-hidden border-4 border-sky-300 shadow-inner bg-white">
            {/* Checkerboard Tiles */}
            <div className="grid grid-cols-10 grid-rows-10 w-full h-full">
              {boardCells.map((num) => {
                const { row, col } = cellToRowCol(num);
                const bg =
                  num === 100
                    ? "#FEF08A"
                    : num === 1
                      ? "#BBF7D0"
                      : TILE_COLORS[(row * 3 + col) % TILE_COLORS.length];
                return (
                  <div
                    key={num}
                    className="relative border border-sky-100/90 flex items-start justify-start p-0.5 sm:p-1 select-none"
                    style={{ backgroundColor: bg }}
                  >
                    <span
                      className={`font-display font-bold tabular-nums leading-none text-[10px] sm:text-xs md:text-sm ${
                        num === 100
                          ? "text-amber-700"
                          : num === 1
                            ? "text-emerald-700"
                            : "text-slate-600/85"
                      }`}
                    >
                      {num}
                    </span>
                    {num === 100 && (
                      <Trophy className="w-4 h-4 sm:w-6 sm:h-6 text-amber-500 absolute bottom-1 right-1" />
                    )}
                    {num === 1 && (
                      <span className="hidden sm:block text-[9px] font-bold text-emerald-700 absolute bottom-0.5 right-1">
                        START
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Ladders & Friendly Cartoon Snakes SVG Overlay */}
            <svg
              viewBox="0 0 1000 1000"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {Object.entries(LADDERS).map(([from, to]) => (
                <LadderSvg key={`l-${from}`} from={Number(from)} to={to} />
              ))}
              {Object.entries(SNAKES).map(([head, tail], idx) => (
                <SnakeSvg
                  key={`s-${head}`}
                  head={Number(head)}
                  tail={tail}
                  paletteIndex={idx}
                />
              ))}
            </svg>

            {/* Glossy Animated Player Pawns */}
            {players.map((p, idx) => {
              const pos = positions[idx] || 1;
              const { row, col } = cellToRowCol(pos);
              // Offset multiple pawns sharing the same square neatly so none hides another
              const sameSquare = players
                .map((_, pi) => pi)
                .filter((pi) => (positions[pi] || 1) === pos);
              const subIdx = sameSquare.indexOf(idx);
              const offsets = [
                [0, 0],
                [-16, -12],
                [16, -12],
                [-16, 12],
                [16, 12],
              ];
              const [ox, oy] = sameSquare.length === 1 ? offsets[0] : offsets[subIdx + 1] || [0, 0];
              const leftPct = col * 10 + 5 + ox * 0.1;
              const topPct = row * 10 + 5 + oy * 0.1;
              const isCurrent = turn === idx && winnerIdx === null;

              return (
                <div
                  key={p.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 pointer-events-none"
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    zIndex: isCurrent ? 30 : 20,
                  }}
                >
                  <div
                    className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full border-3 shadow-md flex items-center justify-center font-display font-bold text-[9px] sm:text-xs text-white ${
                      isCurrent ? "ring-4 ring-white/90 scale-110" : ""
                    }`}
                    style={{
                      backgroundColor: p.color,
                      borderColor: p.border,
                    }}
                    title={`${p.name} di petak ${pos}`}
                  >
                    {p.short}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Controls & Live Scoreboard */}
        <div className="xl:col-span-4 space-y-4">
          {/* Active Turn & Big Dice Card */}
          <div className="toy-card rounded-3xl p-5 sm:p-6 bg-white flex flex-col items-center text-center gap-4">
            <div className="w-full flex items-center justify-between gap-2 pb-3 border-b-2 border-sky-100">
              <span className="text-xs font-bold text-slate-500">Giliran Sekarang</span>
              <span
                className="px-3 py-1 rounded-xl text-xs font-bold text-white"
                style={{ backgroundColor: activePlayer.color }}
              >
                {activePlayer.name}
              </span>
            </div>

            <button
              type="button"
              disabled={isBusy || winnerIdx !== null}
              onClick={() => performRoll(turn, positions)}
              className="cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none"
              aria-label="Lempar dadu"
            >
              <DiceFace value={diceValue} rolling={rolling} />
            </button>

            <p className="font-display font-bold text-sm sm:text-base text-slate-800 leading-snug min-h-[42px] flex items-center justify-center">
              {statusMsg}
            </p>

            {winnerIdx !== null ? (
              <button
                type="button"
                onClick={() => resetGame()}
                className="btn-3d btn-3d-coral w-full rounded-2xl py-3.5 text-base font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Main Lagi!</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => performRoll(turn, positions)}
                className="btn-3d btn-3d-amber w-full rounded-2xl py-3.5 text-base font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Dices className="w-5 h-5" />
                <span>
                  {activePlayer.isBot
                    ? "Bot sedang melempar..."
                    : rolling
                      ? "Mengocok dadu..."
                      : moving
                        ? "Melangkah..."
                        : "Lempar Dadu!"}
                </span>
              </button>
            )}
          </div>

          {/* Live Player Positions */}
          <div className="toy-card rounded-3xl p-5 bg-white space-y-3">
            <h3 className="font-display font-bold text-lg text-slate-900">Posisi Pemain</h3>
            <div className="space-y-2.5">
              {players.map((p, idx) => {
                const pos = positions[idx] || 1;
                const active = turn === idx && winnerIdx === null;
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border-2 transition-all ${
                      active ? `${p.bgSoft} shadow-sm` : "bg-slate-50/70 border-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-full border-2 text-white font-display font-bold text-[10px] flex items-center justify-center shrink-0"
                        style={{ backgroundColor: p.color, borderColor: p.border }}
                      >
                        {p.short}
                      </span>
                      <span className="font-bold text-sm text-slate-900 truncate">{p.name}</span>
                    </div>
                    <span className="font-display font-bold text-base text-slate-900 tabular-nums">
                      Petak {pos}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Rules Card */}
          <div className="bg-sky-50 border-2 border-sky-200 rounded-3xl p-4 text-xs sm:text-sm text-sky-950 space-y-1.5">
            <p className="font-display font-bold text-sm">Aturan Bermain</p>
            <p>• Lempar dadu dan maju sesuai angkanya.</p>
            <p>• Dapat <strong>angka 6</strong>? Kamu boleh lempar lagi!</p>
            <p>• Berhenti di bawah <strong>tangga</strong> → naik ke atas!</p>
            <p>• Berhenti di kepala <strong>ular</strong> → turun ke ekor.</p>
            <p>• Pertama sampai <strong>petak 100</strong> menang!</p>
          </div>
        </div>
      </div>
    </div>
  );
};
