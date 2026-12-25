import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Brush,
  Check,
  Download,
  Eraser,
  Maximize2,
  Minimize2,
  PaintBucket,
  Pencil,
  Redo2,
  RotateCcw,
  Save,
  Star,
  Undo2,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { COLOR_PALETTE } from "../data/palette";
import {
  CATEGORY_LABEL_MAP,
  type ColoringPage,
  type HistorySnapshot,
  type ToolMode,
} from "../types/coloring";
import { renderCompositePng, triggerPngDownload } from "../utils/exportImage";
import {
  buildLineArtMask,
  computeRasterCoverage,
  floodFillCanvas,
  type LineArtMask,
} from "../utils/floodFill";
import { soundEngine } from "../utils/sound";
import { computeStars } from "../utils/storage";
import { useFullscreen } from "../utils/useFullscreen";
import { ColoringSvg } from "./ColoringSvg";
import { ConfirmModal } from "./ConfirmModal";

interface ColoringEditorProps {
  page: ColoringPage;
  initialFills?: Record<string, string>;
  initialFreehandDataUrl?: string | null;
  editingArtworkId?: string | null;
  isDailyChallenge?: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onBack: () => void;
  onSaveArtwork: (payload: {
    page: ColoringPage;
    fills: Record<string, string>;
    freehandDataUrl: string | null;
    thumbnailDataUrl: string;
    starsEarned: number;
    coloredCount: number;
    editingArtworkId?: string | null;
    isDailyChallenge?: boolean;
  }) => void;
  onFinishArtwork: (payload: {
    page: ColoringPage;
    fills: Record<string, string>;
    freehandDataUrl: string | null;
    compositeDataUrl: string;
    starsEarned: number;
    coloredCount: number;
    editingArtworkId?: string | null;
    isDailyChallenge?: boolean;
  }) => void;
}

const LOGICAL_W = 800;
const LOGICAL_H = 600;
const MAX_HISTORY = 30;

export const ColoringEditor: React.FC<ColoringEditorProps> = ({
  page,
  initialFills,
  initialFreehandDataUrl = null,
  editingArtworkId = null,
  isDailyChallenge = false,
  muted,
  onToggleMute,
  onBack,
  onSaveArtwork,
  onFinishArtwork,
}) => {
  const [fills, setFills] = useState<Record<string, string>>(initialFills ? { ...initialFills } : {});
  const [tool, setTool] = useState<ToolMode>(page.isTracing ? "pencil" : "fill");
  const [selectedColor, setSelectedColor] = useState<string>("#FF6B35");
  const [brushSize, setBrushSize] = useState<number>(16);
  const [zoom, setZoom] = useState<number>(1);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [busy, setBusy] = useState<boolean>(false);
  const [hasFreehand, setHasFreehand] = useState<boolean>(Boolean(initialFreehandDataUrl));
  const [rasterPct, setRasterPct] = useState<number>(0);
  const [maskReady, setMaskReady] = useState<boolean>(!page.imageUrl);
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  const isRaster = Boolean(page.imageUrl);
  const canvasW = page.canvasWidth ?? LOGICAL_W;
  const canvasH = page.canvasHeight ?? LOGICAL_H;
  const isPortrait = canvasH > canvasW;
  const maskRef = useRef<LineArtMask | null>(null);

  // History stack storing fills + freehand canvas PNG snapshots
  const [history, setHistory] = useState<HistorySnapshot[]>([
    {
      fills: initialFills ? { ...initialFills } : {},
      freehandDataUrl: initialFreehandDataUrl,
    },
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const didDragRef = useRef<boolean>(false);
  const startPointRef = useRef<{ x: number; y: number; clientX: number; clientY: number } | null>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const refreshRasterPct = useCallback(() => {
    const canvas = canvasRef.current;
    const mask = maskRef.current;
    if (!canvas || !mask) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    setRasterPct(computeRasterCoverage(ctx, mask));
  }, []);

  // Build crisp flood-fill barrier mask for 3D raster coloring pages
  useEffect(() => {
    if (!page.imageUrl) {
      maskRef.current = null;
      setMaskReady(true);
      setRasterPct(0);
      return;
    }
    let cancelled = false;
    setMaskReady(false);
    buildLineArtMask(page.imageUrl, canvasW, canvasH, 175, page.isTracing ? 5 : 0)
      .then((mask) => {
        if (cancelled) return;
        maskRef.current = mask;
        setMaskReady(true);
        refreshRasterPct();
      })
      .catch(() => {
        if (cancelled) return;
        maskRef.current = null;
        setMaskReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [page.imageUrl, page.isTracing, canvasW, canvasH, refreshRasterPct]);

  const drawDataUrlToCanvas = useCallback(
    (dataUrl: string | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvasW, canvasH);
      if (!dataUrl) {
        setHasFreehand(false);
        if (isRaster) setRasterPct(0);
        return;
      }
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvasW, canvasH);
        ctx.drawImage(img, 0, 0, canvasW, canvasH);
        setHasFreehand(true);
        if (isRaster) refreshRasterPct();
      };
      img.src = dataUrl;
    },
    [isRaster, canvasW, canvasH, refreshRasterPct],
  );

  // Load initial freehand drawing when editing saved artwork
  useEffect(() => {
    drawDataUrlToCanvas(initialFreehandDataUrl);
  }, [initialFreehandDataUrl, drawDataUrlToCanvas]);

  const getCurrentFreehandDataUrl = useCallback((): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const imgData = ctx.getImageData(0, 0, canvasW, canvasH).data;
    let hasPixel = false;
    for (let i = 3; i < imgData.length; i += 16) {
      if (imgData[i] > 0) {
        hasPixel = true;
        break;
      }
    }
    return hasPixel ? canvas.toDataURL("image/png") : null;
  }, []);

  const pushHistory = useCallback(
    (nextFills: Record<string, string>, nextFreehand: string | null) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        const appended = [...sliced, { fills: { ...nextFills }, freehandDataUrl: nextFreehand }];
        if (appended.length > MAX_HISTORY) {
          return appended.slice(appended.length - MAX_HISTORY);
        }
        return appended;
      });
      setHistoryIndex((prev) => Math.min(prev + 1, MAX_HISTORY - 1));
    },
    [historyIndex],
  );

  const handleRegionClick = useCallback(
    (regionId: string) => {
      if (tool === "fill") {
        const currentFill = fills[regionId];
        if (selectedColor === "#FFFFFF" && !currentFill) return;
        if (currentFill === selectedColor) return;
        const next = { ...fills };
        if (selectedColor === "#FFFFFF") {
          delete next[regionId];
        } else {
          next[regionId] = selectedColor;
        }
        setFills(next);
        soundEngine.playFillPop();
        pushHistory(next, getCurrentFreehandDataUrl());
      } else if (tool === "eraser") {
        if (!fills[regionId]) return;
        const next = { ...fills };
        delete next[regionId];
        setFills(next);
        soundEngine.playErase();
        pushHistory(next, getCurrentFreehandDataUrl());
      }
    },
    [fills, tool, selectedColor, getCurrentFreehandDataUrl, pushHistory],
  );

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const handleUndo = useCallback(() => {
    if (!canUndo) return;
    const nextIdx = historyIndex - 1;
    const snap = history[nextIdx];
    setHistoryIndex(nextIdx);
    setFills({ ...snap.fills });
    drawDataUrlToCanvas(snap.freehandDataUrl);
    soundEngine.playUndo();
  }, [canUndo, historyIndex, history, drawDataUrlToCanvas]);

  const handleRedo = useCallback(() => {
    if (!canRedo) return;
    const nextIdx = historyIndex + 1;
    const snap = history[nextIdx];
    setHistoryIndex(nextIdx);
    setFills({ ...snap.fills });
    drawDataUrlToCanvas(snap.freehandDataUrl);
    soundEngine.playClick();
  }, [canRedo, historyIndex, history, drawDataUrlToCanvas]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      } else if (e.key === "+" || e.key === "=") {
        setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))));
      } else if (e.key === "-") {
        setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvasW;
    const y = ((e.clientY - rect.top) / rect.height) * canvasH;
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e);

    if (tool === "fill") {
      if (!isRaster) return;
      const mask = maskRef.current;
      if (!mask) {
        showToast("Tunggu sebentar, gambar sedang disiapkan...");
        return;
      }
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      const changed = floodFillCanvas(ctx, mask, pt.x, pt.y, selectedColor, false);
      if (changed) {
        soundEngine.playFillPop();
        const nextData = getCurrentFreehandDataUrl();
        setHasFreehand(Boolean(nextData));
        refreshRasterPct();
        pushHistory(fills, nextData);
      }
      return;
    }

    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    didDragRef.current = false;
    startPointRef.current = { x: pt.x, y: pt.y, clientX: e.clientX, clientY: e.clientY };
    lastPointRef.current = pt;

    if (tool === "brush" || tool === "pencil") {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = tool === "brush" ? 0.85 : 1;
      ctx.fillStyle = selectedColor;
      const radius = tool === "pencil" ? Math.max(2, brushSize * 0.3) : brushSize * 0.5;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      setHasFreehand(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pt = getCanvasPoint(e);
    const start = startPointRef.current;
    if (start && Math.hypot(pt.x - start.x, pt.y - start.y) > 4) {
      didDragRef.current = true;
    }

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = Math.max(12, brushSize * 1.4);
      ctx.strokeStyle = "rgba(0,0,0,1)";
    } else if (tool === "brush") {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = brushSize;
      ctx.strokeStyle = selectedColor;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.lineWidth = Math.max(3, brushSize * 0.58);
      ctx.strokeStyle = selectedColor;
    }

    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();

    lastPointRef.current = pt;
    if (tool !== "eraser") {
      setHasFreehand(true);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const start = startPointRef.current;
    const wasTap = !didDragRef.current;
    startPointRef.current = null;
    lastPointRef.current = null;

    if (canvasRef.current?.hasPointerCapture(e.pointerId)) {
      canvasRef.current.releasePointerCapture(e.pointerId);
    }

    if (tool === "eraser" && wasTap && start) {
      if (isRaster && maskRef.current) {
        const ctx = canvasRef.current?.getContext("2d", { willReadFrequently: true });
        if (ctx) {
          const changed = floodFillCanvas(ctx, maskRef.current, start.x, start.y, "#FFFFFF", true);
          if (changed) {
            soundEngine.playErase();
            const nextData = getCurrentFreehandDataUrl();
            setHasFreehand(Boolean(nextData));
            refreshRasterPct();
            pushHistory(fills, nextData);
            return;
          }
        }
      } else {
        // Find SVG region underneath tap so eraser clears clicked region effortlessly!
        const elements = document.elementsFromPoint(start.clientX, start.clientY);
        const regionEl = elements.find((el) => el.getAttribute("data-region-id"));
        const regionId = regionEl?.getAttribute("data-region-id");
        if (regionId) {
          handleRegionClick(regionId);
          return;
        }
      }
    }

    const nextFreehand = getCurrentFreehandDataUrl();
    setHasFreehand(Boolean(nextFreehand));
    if (isRaster) refreshRasterPct();
    pushHistory(fills, nextFreehand);
  };

  const handleConfirmReset = () => {
    setConfirmReset(false);
    setFills({});
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvasW, canvasH);
    }
    setHasFreehand(false);
    setRasterPct(0);
    pushHistory({}, null);
    soundEngine.playUndo();
    showToast("Kanvas sudah dibersihkan!");
  };

  const coloredCount = useMemo(
    () => (isRaster ? rasterPct : Object.keys(fills).length),
    [isRaster, rasterPct, fills],
  );
  const totalRegions = isRaster ? 100 : page.regions.length;
  const previewStars = useMemo(() => {
    if (isRaster) {
      if (rasterPct >= 30) return 3;
      if (rasterPct >= 8 || hasFreehand) return 2;
      return 1;
    }
    return computeStars(coloredCount, totalRegions, hasFreehand);
  }, [isRaster, rasterPct, hasFreehand, coloredCount, totalRegions]);
  const progressPct = isRaster
    ? Math.min(100, rasterPct)
    : totalRegions > 0
      ? Math.min(100, Math.round((coloredCount / totalRegions) * 100))
      : 0;

  const selectedColorName = useMemo(
    () => COLOR_PALETTE.find((c) => c.hex.toLowerCase() === selectedColor.toLowerCase())?.name ?? "Warna Pilihan",
    [selectedColor],
  );

  const handleDownload = async () => {
    if (busy) return;
    setBusy(true);
    soundEngine.playClick();
    try {
      const freehand = getCurrentFreehandDataUrl();
      const png = await renderCompositePng(
        page,
        fills,
        freehand,
        isPortrait ? 900 : 1200,
        isPortrait ? 1320 : 900,
      );
      triggerPngDownload(png, page.title);
      showToast("Gambar PNG berhasil diunduh!");
    } catch {
      showToast("Maaf, gagal mengunduh gambar.");
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    if (busy) return;
    setBusy(true);
    soundEngine.playClick();
    try {
      const freehand = getCurrentFreehandDataUrl();
      const thumb = await renderCompositePng(
        page,
        fills,
        freehand,
        isPortrait ? 360 : 480,
        isPortrait ? 528 : 360,
      );
      onSaveArtwork({
        page,
        fills,
        freehandDataUrl: freehand,
        thumbnailDataUrl: thumb,
        starsEarned: previewStars,
        coloredCount,
        editingArtworkId,
        isDailyChallenge,
      });
      showToast("Karya disimpan ke Karyaku!");
    } catch {
      showToast("Gagal menyimpan karya.");
    } finally {
      setBusy(false);
    }
  };

  const handleFinish = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const freehand = getCurrentFreehandDataUrl();
      const composite = await renderCompositePng(
        page,
        fills,
        freehand,
        isPortrait ? 750 : 1000,
        isPortrait ? 1100 : 750,
      );
      onFinishArtwork({
        page,
        fills,
        freehandDataUrl: freehand,
        compositeDataUrl: composite,
        starsEarned: previewStars,
        coloredCount,
        editingArtworkId,
        isDailyChallenge,
      });
    } finally {
      setBusy(false);
    }
  };

  const toolItems: { id: ToolMode; label: string; icon: React.ReactNode }[] = [
    { id: "fill", label: "Isi Warna", icon: <PaintBucket className="w-5 h-5" /> },
    { id: "brush", label: "Kuas", icon: <Brush className="w-5 h-5" /> },
    { id: "pencil", label: "Pensil", icon: <Pencil className="w-5 h-5" /> },
    { id: "eraser", label: "Hapus", icon: <Eraser className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen h-screen flex flex-col bg-sky-100/90 overflow-hidden select-none">
      {/* Compact Editor Top Toolbar */}
      <header className="shrink-0 bg-white border-b-2 border-sky-200 px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 sm:gap-4 z-20">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBack();
            }}
            className="btn-3d btn-3d-white rounded-xl px-3 py-2 flex items-center gap-1.5 text-sm font-bold shrink-0 cursor-pointer"
            aria-label="Kembali ke halaman sebelumnya"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline whitespace-nowrap">Kembali</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display font-bold text-base sm:text-lg text-slate-900 truncate leading-tight">
              {page.title}
            </h1>
            <div className="text-xs text-slate-500 flex items-center gap-1.5 tabular-nums whitespace-nowrap">
              <span className="hidden md:inline">
                {page.series === "dinosaurus-ceria"
                  ? "Dinosaurus Ceria"
                  : page.series === "seri-islami"
                    ? "Seri Islami"
                    : page.series === "benda-sehari-hari"
                      ? "Benda Sehari-Hari"
                      : page.series === "seri-profesi"
                        ? "Seri Profesi"
                        : page.series === "bawah-laut"
                          ? "Dunia Bawah Laut"
                          : page.series === "karakter-kartun"
                            ? "Karakter Kartun"
                            : page.series === "rumah-bangunan"
                              ? "Rumah & Bangunan"
                              : page.series === "pemandangan-indah"
                                ? "Pemandangan Indah"
                                : page.series === "sayuran-ceria"
                                  ? "Sayuran Ceria"
                                  : page.series === "tracing-kendaraan"
                                    ? "Vehicle Tracing"
                                    : page.series === "tracing-buah"
                                      ? "Fruits Tracing"
                                      : page.series === "tracing-hewan" || page.isTracing
                                        ? "Animal Tracing"
                                        : page.is3D
                                          ? "Ilustrasi 3D"
                                          : CATEGORY_LABEL_MAP[page.category]}
              </span>
              <span className="hidden md:inline" aria-hidden="true">·</span>
              <span>{isRaster ? `${rasterPct}% terwarnai` : `${coloredCount}/${totalRegions} area`}</span>
              {hoveredLabel && !isRaster && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-sky-700 font-bold truncate max-w-[140px]">{hoveredLabel}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Center Undo/Redo/Zoom Controls (desktop) */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            className="btn-3d btn-3d-white rounded-xl p-2 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            aria-label="Undo"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
            className="btn-3d btn-3d-white rounded-xl p-2 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            aria-label="Redo"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <div className="h-6 w-px bg-sky-200 mx-1" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
            title="Perkecil"
            className="btn-3d btn-3d-white rounded-xl p-2 cursor-pointer"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="text-xs font-bold text-slate-700 tabular-nums px-2 py-1 rounded-lg hover:bg-sky-50 cursor-pointer"
            title="Reset zoom"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
            title="Perbesar"
            className="btn-3d btn-3d-white rounded-xl p-2 cursor-pointer"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="h-6 w-px bg-sky-200 mx-1" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            title="Reset gambar"
            className="btn-3d btn-3d-white rounded-xl px-2.5 py-2 flex items-center gap-1 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>

        {/* Right Primary Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              toggleFullscreen();
            }}
            className={`btn-3d rounded-xl p-2 cursor-pointer ${
              isFullscreen ? "btn-3d-sky" : "btn-3d-white"
            }`}
            aria-label={isFullscreen ? "Keluar layar penuh" : "Layar penuh"}
            title={isFullscreen ? "Keluar Layar Penuh (Esc)" : "Layar Penuh"}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4 text-sky-600" />}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="btn-3d btn-3d-white rounded-xl p-2 cursor-pointer"
            aria-label={muted ? "Aktifkan suara" : "Matikan suara"}
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-sky-600" />}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={busy}
            className="btn-3d btn-3d-white rounded-xl px-2.5 sm:px-3 py-2 flex items-center gap-1.5 text-sm font-bold cursor-pointer"
            title="Unduh sebagai PNG"
          >
            <Download className="w-4 h-4 text-sky-600" />
            <span className="hidden xl:inline whitespace-nowrap">PNG</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={busy}
            className="btn-3d btn-3d-sky rounded-xl px-3 py-2 flex items-center gap-1.5 text-sm font-bold whitespace-nowrap cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span className="hidden sm:inline">Simpan</span>
          </button>
          <button
            type="button"
            onClick={handleFinish}
            disabled={busy}
            className="btn-3d btn-3d-coral rounded-xl px-3.5 sm:px-4 py-2 flex items-center gap-1.5 text-sm font-bold whitespace-nowrap cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Selesai</span>
          </button>
        </div>
      </header>

      {/* Main Editor Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left Tool Rail (desktop) */}
        <aside className="hidden lg:flex flex-col justify-between w-[108px] shrink-0 bg-white border-r-2 border-sky-200 p-3 gap-4 overflow-y-auto">
          <div className="flex flex-col gap-2.5">
            {toolItems.map((item) => {
              const active = tool === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setTool(item.id);
                  }}
                  className={`btn-3d rounded-2xl py-3 px-2 flex flex-col items-center gap-1.5 text-xs font-bold cursor-pointer ${
                    active ? "btn-3d-amber" : "btn-3d-white"
                  }`}
                >
                  {item.icon}
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}

            {/* Brush Size Control */}
            <div className="mt-2 pt-3 border-t-2 border-sky-100 flex flex-col items-center gap-2">
              <span className="text-[11px] font-bold text-slate-500 text-center">Ukuran Kuas</span>
              <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center">
                <div
                  className="rounded-full transition-all"
                  style={{
                    width: `${Math.max(6, Math.min(36, brushSize))}px`,
                    height: `${Math.max(6, Math.min(36, brushSize))}px`,
                    backgroundColor: tool === "eraser" ? "#E2E8F0" : selectedColor,
                    border: "2px solid #1E293B",
                  }}
                />
              </div>
              <input
                type="range"
                min={6}
                max={36}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
                aria-label="Ukuran kuas"
              />
              <span className="text-[11px] font-bold text-slate-600 tabular-nums">{brushSize}px</span>
            </div>
          </div>

          {/* Live Star Progress Indicator */}
          <div className="pt-3 border-t-2 border-sky-100 flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-5 h-5 ${
                    n <= previewStars
                      ? "fill-amber-400 text-amber-500"
                      : "fill-slate-100 text-slate-300"
                  }`}
                />
              ))}
            </div>
            <div className="w-full h-2.5 bg-sky-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-slate-500 tabular-nums">{progressPct}%</span>
          </div>
        </aside>

        {/* Center Canvas Stage */}
        <main className="flex-1 min-w-0 min-h-0 overflow-auto flex items-center justify-center p-3 sm:p-5 lg:p-6 relative bg-[radial-gradient(#bae6fd_1.5px,transparent_1.5px)] [background-size:22px_22px] bg-sky-100/70">
          {toast && (
            <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 bg-emerald-600 text-white font-display font-bold text-sm px-5 py-2.5 rounded-2xl shadow-lg animate-pop-in whitespace-nowrap">
              {toast}
            </div>
          )}

          <div
            className="relative bg-white rounded-3xl shadow-[0_14px_38px_rgba(3,105,161,0.18)] border-4 border-white overflow-hidden shrink-0 transition-transform duration-150 origin-center"
            style={{
              width: isPortrait
                ? isFullscreen
                  ? "min(100%, 600px)"
                  : "min(100%, 490px)"
                : isFullscreen
                  ? "min(100%, 1040px)"
                  : "min(100%, 840px)",
              aspectRatio: `${canvasW} / ${canvasH}`,
              transform: `scale(${zoom})`,
            }}
          >
            {/* Interactive SVG Closed-Region Layer (for SVG pages only) */}
            {!isRaster && (
              <ColoringSvg
                page={page}
                fills={fills}
                interactive={tool === "fill" || tool === "eraser"}
                onRegionClick={handleRegionClick}
                onRegionHover={setHoveredLabel}
                className="w-full h-full block"
              />
            )}

            {/* Paint Layer (SVG freehand overlay OR 3D/Tracing raster flood-fill + freehand canvas) */}
            <canvas
              ref={canvasRef}
              width={canvasW}
              height={canvasH}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`absolute inset-0 w-full h-full touch-none ${
                tool === "fill"
                  ? isRaster
                    ? "pointer-events-auto cursor-pointer"
                    : "pointer-events-none"
                  : tool === "eraser"
                    ? "pointer-events-auto cursor-cell"
                    : "pointer-events-auto cursor-crosshair"
              }`}
              aria-label={isRaster ? "Area mewarnai gambar 3D" : "Area gambar kuas bebas"}
            />

            {/* Crisp Multiply-Blended 3D Line-Art Overlay (keeps black lines razor-sharp above all colors!) */}
            {isRaster && page.imageUrl && (
              <img
                src={page.imageUrl}
                alt={page.title}
                referrerPolicy="no-referrer"
                draggable={false}
                className="absolute inset-0 w-full h-full object-fill mix-blend-multiply pointer-events-none select-none"
              />
            )}

            {isRaster && !maskReady && (
              <div className="absolute inset-0 bg-white/70 flex items-center justify-center pointer-events-none">
                <span className="font-display font-bold text-sky-700 text-base">
                  Menyiapkan gambar 3D...
                </span>
              </div>
            )}

            <span
              className="pointer-events-none absolute bottom-2 right-2.5 rounded-full bg-white/80 border border-sky-200/70 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-sky-800/85 shadow-xs"
              aria-hidden="true"
            >
              © Kholili Digital · Kids Coloring
            </span>
          </div>
        </main>

        {/* Right Color Palette Rail (desktop) / Bottom Drawer (mobile & tablet) */}
        <aside className="shrink-0 lg:w-[236px] bg-white border-t-2 lg:border-t-0 lg:border-l-2 border-sky-200 p-3 sm:p-4 flex flex-col gap-3 overflow-y-auto max-h-[210px] lg:max-h-none z-10">
          {/* Mobile quick tools + Undo/Redo/Zoom row */}
          <div className="flex lg:hidden items-center justify-between gap-2 overflow-x-auto pb-1">
            <div className="flex items-center gap-1.5 shrink-0">
              {toolItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setTool(item.id);
                  }}
                  className={`btn-3d rounded-xl p-2 cursor-pointer ${
                    tool === item.id ? "btn-3d-amber" : "btn-3d-white"
                  }`}
                  aria-label={item.label}
                  title={item.label}
                >
                  {item.icon}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleUndo}
                disabled={!canUndo}
                className="btn-3d btn-3d-white rounded-xl p-2 disabled:opacity-40 cursor-pointer"
                aria-label="Undo"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={!canRedo}
                className="btn-3d btn-3d-white rounded-xl p-2 disabled:opacity-40 cursor-pointer"
                aria-label="Redo"
              >
                <Redo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
                className="btn-3d btn-3d-white rounded-xl p-2 cursor-pointer"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
                className="btn-3d btn-3d-white rounded-xl p-2 cursor-pointer"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="btn-3d btn-3d-white rounded-xl p-2 cursor-pointer"
                aria-label="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile brush slider */}
          {tool !== "fill" && (
            <div className="flex lg:hidden items-center gap-3 px-1">
              <span className="text-xs font-bold text-slate-600 whitespace-nowrap">Ukuran</span>
              <input
                type="range"
                min={6}
                max={36}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="flex-1 accent-sky-500"
              />
              <span className="text-xs font-bold text-slate-700 tabular-nums">{brushSize}px</span>
            </div>
          )}

          {/* Selected color readout */}
          <div className="hidden lg:flex items-center gap-2.5 pb-2 border-b-2 border-sky-100">
            <div
              className="w-10 h-10 rounded-xl border-2 border-slate-800 shadow-inner shrink-0"
              style={{ backgroundColor: selectedColor }}
            />
            <div className="min-w-0 flex-1">
              <p className="font-display font-bold text-sm text-slate-900 truncate leading-tight">
                {selectedColorName}
              </p>
              <p className="text-[11px] text-slate-500">42 warna pilihan</p>
            </div>
          </div>

          {/* 42-Color Swatch Grid */}
          <div className="grid grid-cols-10 sm:grid-cols-12 lg:grid-cols-5 gap-1.5 sm:gap-2">
            {COLOR_PALETTE.map((c) => {
              const active = selectedColor.toLowerCase() === c.hex.toLowerCase();
              return (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedColor(c.hex);
                    if (tool === "eraser") setTool("fill");
                  }}
                  title={c.name}
                  aria-label={c.name}
                  className={`aspect-square w-full min-w-[26px] rounded-xl transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    active
                      ? "scale-110 ring-3 ring-sky-500 border-2 border-white shadow-md z-10"
                      : "hover:scale-105 border-2 border-slate-300/80 shadow-sm"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
          </div>

          {/* Custom Color Picker */}
          <label className="hidden lg:flex items-center justify-between gap-2 pt-2 border-t-2 border-sky-100 cursor-pointer text-xs font-bold text-slate-600 hover:text-sky-700">
            <span>Pilih Warna Sendiri</span>
            <input
              type="color"
              value={selectedColor}
              onChange={(e) => {
                setSelectedColor(e.target.value);
                if (tool === "eraser") setTool("fill");
              }}
              className="w-9 h-7 rounded-lg border border-slate-300 cursor-pointer bg-transparent"
            />
          </label>
        </aside>
      </div>

      <ConfirmModal
        open={confirmReset}
        title="Reset Gambar?"
        description="Semua warna dan coretan di gambar ini akan dikembalikan menjadi putih bersih."
        confirmLabel="Ya, Reset"
        danger
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
};
