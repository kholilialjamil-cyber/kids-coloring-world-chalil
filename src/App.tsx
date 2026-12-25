/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { AIGeneratorModal } from "./components/AIGeneratorModal";
import { ArtworksView } from "./components/ArtworksView";
import { CelebrationView } from "./components/CelebrationView";
import { ChallengeView } from "./components/ChallengeView";
import { ColoringEditor } from "./components/ColoringEditor";
import { DashboardHome } from "./components/DashboardHome";
import { DashboardLayout } from "./components/DashboardLayout";
import { GalleryView } from "./components/GalleryView";
import { HangmanGame } from "./components/games/HangmanGame";
import { MazeGame } from "./components/games/MazeGame";
import { SnakesLaddersGame } from "./components/games/SnakesLaddersGame";
import { SudokuGame } from "./components/games/SudokuGame";
import { TicTacToeGame } from "./components/games/TicTacToeGame";
import { WordSearchGame } from "./components/games/WordSearchGame";
import { ParentsView } from "./components/ParentsView";
import { PdfLibraryView } from "./components/PdfLibraryView";
import { BUILTIN_COLORING_PAGES } from "./data/coloringPages";
import type {
  AppView,
  ColoringPage,
  ExtraGameId,
  GalleryFilter,
  GameProgress,
  SavedArtwork,
} from "./types/coloring";
import { soundEngine } from "./utils/sound";
import {
  getDailyChallengePage,
  getTodayKey,
  loadAIPages,
  loadArtworks,
  loadMuted,
  loadProgress,
  resetAllData,
  saveAIPages,
  saveArtworks,
  saveMuted,
  saveProgress,
} from "./utils/storage";

interface EditorSession {
  page: ColoringPage;
  initialFills?: Record<string, string>;
  initialFreehandDataUrl?: string | null;
  editingArtworkId?: string | null;
  isDailyChallenge?: boolean;
}

interface CelebrationState {
  page: ColoringPage;
  fills: Record<string, string>;
  freehandDataUrl: string | null;
  compositeDataUrl: string;
  starsEarned: number;
  coloredCount: number;
  editingArtworkId?: string | null;
  isDailyChallenge?: boolean;
  isDailyBonus: boolean;
}

export default function App() {
  const [view, setView] = useState<AppView>("home");
  const [viewHistory, setViewHistory] = useState<AppView[]>([]);
  const [aiPages, setAiPages] = useState<ColoringPage[]>(() => loadAIPages());
  const [artworks, setArtworks] = useState<SavedArtwork[]>(() => loadArtworks());
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress());
  const [muted, setMuted] = useState<boolean>(() => {
    const initial = loadMuted();
    soundEngine.setMuted(initial);
    return initial;
  });

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState<GalleryFilter>("all");
  const [editorSession, setEditorSession] = useState<EditorSession | null>(null);
  const [celebration, setCelebration] = useState<CelebrationState | null>(null);

  const allPages = useMemo(() => [...aiPages, ...BUILTIN_COLORING_PAGES], [aiPages]);
  const dailyPage = useMemo(
    () => getDailyChallengePage(BUILTIN_COLORING_PAGES),
    [],
  );

  useEffect(() => {
    soundEngine.setMuted(muted);
    saveMuted(muted);
  }, [muted]);

  const handleToggleMute = useCallback(() => {
    setMuted((m) => !m);
  }, []);

  const navigateTo = useCallback(
    (next: AppView) => {
      if (next === view) return;
      if (next === "home") {
        setViewHistory([]);
      } else {
        setViewHistory((prev) => [...prev, view]);
      }
      setView(next);
    },
    [view],
  );

  const handleGoBack = useCallback(() => {
    if (viewHistory.length === 0) {
      setView("home");
      return;
    }
    const nextHistory = viewHistory.slice(0, -1);
    const previousView = viewHistory[viewHistory.length - 1];
    setViewHistory(nextHistory);
    setView(previousView);
  }, [viewHistory]);

  const openEditor = useCallback(
    (
      page: ColoringPage,
      options?: {
        initialFills?: Record<string, string>;
        initialFreehandDataUrl?: string | null;
        editingArtworkId?: string | null;
        isDailyChallenge?: boolean;
      },
    ) => {
      setEditorSession({
        page,
        initialFills: options?.initialFills,
        initialFreehandDataUrl: options?.initialFreehandDataUrl ?? null,
        editingArtworkId: options?.editingArtworkId ?? null,
        isDailyChallenge: options?.isDailyChallenge ?? false,
      });
      setViewHistory((prev) => {
        if (view === "editor" || view === "celebration") return prev;
        return [...prev, view];
      });
      setView("editor");
    },
    [view],
  );

  const handleSaveArtwork = useCallback(
    (payload: {
      page: ColoringPage;
      fills: Record<string, string>;
      freehandDataUrl: string | null;
      thumbnailDataUrl: string;
      starsEarned: number;
      coloredCount: number;
      editingArtworkId?: string | null;
      isDailyChallenge?: boolean;
    }) => {
      setArtworks((prev) => {
        const now = Date.now();
        let next: SavedArtwork[];
        if (payload.editingArtworkId) {
          const exists = prev.some((item) => item.id === payload.editingArtworkId);
          if (exists) {
            next = prev.map((item) =>
              item.id === payload.editingArtworkId
                ? {
                    ...item,
                    fills: { ...payload.fills },
                    freehandDataUrl: payload.freehandDataUrl,
                    thumbnailDataUrl: payload.thumbnailDataUrl,
                    starsEarned: payload.starsEarned,
                    coloredCount: payload.coloredCount,
                    totalRegions: payload.page.imageUrl ? 100 : payload.page.regions.length,
                    savedAt: now,
                  }
                : item,
            );
          } else {
            next = [
              {
                id: payload.editingArtworkId,
                pageId: payload.page.id,
                title: payload.page.title,
                category: payload.page.category,
                difficulty: payload.page.difficulty,
                fills: { ...payload.fills },
                freehandDataUrl: payload.freehandDataUrl,
                thumbnailDataUrl: payload.thumbnailDataUrl,
                starsEarned: payload.starsEarned,
                coloredCount: payload.coloredCount,
                totalRegions: payload.page.imageUrl ? 100 : payload.page.regions.length,
                isDailyChallenge: payload.isDailyChallenge,
                isAI: payload.page.isAI,
                savedAt: now,
              },
              ...prev,
            ];
          }
        } else {
          const newId = `art-${now}-${Math.random().toString(36).slice(2, 6)}`;
          next = [
            {
              id: newId,
              pageId: payload.page.id,
              title: payload.page.title,
              category: payload.page.category,
              difficulty: payload.page.difficulty,
              fills: { ...payload.fills },
              freehandDataUrl: payload.freehandDataUrl,
              thumbnailDataUrl: payload.thumbnailDataUrl,
              starsEarned: payload.starsEarned,
              coloredCount: payload.coloredCount,
              totalRegions: payload.page.imageUrl ? 100 : payload.page.regions.length,
              isDailyChallenge: payload.isDailyChallenge,
              isAI: payload.page.isAI,
              savedAt: now,
            },
            ...prev,
          ];
          setEditorSession((cur) => (cur ? { ...cur, editingArtworkId: newId } : cur));
        }
        saveArtworks(next);
        return next;
      });
    },
    [],
  );

  const handleFinishArtwork = useCallback(
    (payload: {
      page: ColoringPage;
      fills: Record<string, string>;
      freehandDataUrl: string | null;
      compositeDataUrl: string;
      starsEarned: number;
      coloredCount: number;
      editingArtworkId?: string | null;
      isDailyChallenge?: boolean;
    }) => {
      const todayKey = getTodayKey();
      let gotDailyBonus = false;

      setProgress((prev) => {
        const alreadyDaily = prev.dailyCompletedDates.includes(todayKey);
        gotDailyBonus = Boolean(payload.isDailyChallenge && !alreadyDaily);
        const bonusStars = gotDailyBonus ? 1 : 0;

        const nextCompletedIds = prev.completedPageIds.includes(payload.page.id)
          ? prev.completedPageIds
          : [...prev.completedPageIds, payload.page.id];

        const nextDailyDates = gotDailyBonus
          ? [...prev.dailyCompletedDates, todayKey]
          : prev.dailyCompletedDates;

        const nextCatCounts = { ...prev.categoryCounts };
        nextCatCounts[payload.page.category] = (nextCatCounts[payload.page.category] || 0) + 1;

        const next: GameProgress = {
          ...prev,
          totalCompleted: prev.totalCompleted + 1,
          totalStars: prev.totalStars + payload.starsEarned + bonusStars,
          completedPageIds: nextCompletedIds,
          dailyCompletedDates: nextDailyDates,
          categoryCounts: nextCatCounts,
        };
        saveProgress(next);
        return next;
      });

      soundEngine.playCelebration();
      setCelebration({
        ...payload,
        isDailyBonus: gotDailyBonus,
      });
      setView("celebration");
    },
    [],
  );

  const handleEditSavedArtwork = useCallback(
    (art: SavedArtwork) => {
      const found = allPages.find((p) => p.id === art.pageId) ?? BUILTIN_COLORING_PAGES[0];
      openEditor(found, {
        initialFills: art.fills,
        initialFreehandDataUrl: art.freehandDataUrl,
        editingArtworkId: art.id,
        isDailyChallenge: art.isDailyChallenge,
      });
    },
    [allPages, openEditor],
  );

  const handleDeleteArtwork = useCallback((id: string) => {
    setArtworks((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveArtworks(next);
      return next;
    });
  }, []);

  const handleGeneratedAIPage = useCallback((page: ColoringPage) => {
    setAiPages((prev) => {
      const next = [page, ...prev];
      saveAIPages(next);
      return next;
    });
    setProgress((prev) => {
      const next: GameProgress = {
        ...prev,
        aiGeneratedCount: prev.aiGeneratedCount + 1,
      };
      saveProgress(next);
      return next;
    });
  }, []);

  const handleDeleteAIPage = useCallback((pageId: string) => {
    setAiPages((prev) => {
      const next = prev.filter((p) => p.id !== pageId);
      saveAIPages(next);
      return next;
    });
  }, []);

  const handleExtraGameWin = useCallback((gameId: ExtraGameId, stars: number) => {
    setProgress((prev) => {
      const nextWins = {
        ...(prev.extraGameWins || {}),
        [gameId]: (prev.extraGameWins?.[gameId] || 0) + 1,
      };
      const next: GameProgress = {
        ...prev,
        totalStars: prev.totalStars + stars,
        extraGameWins: nextWins,
      };
      saveProgress(next);
      return next;
    });
  }, []);

  const handleResetAll = useCallback(() => {
    resetAllData();
    setArtworks([]);
    setProgress({
      totalCompleted: 0,
      totalStars: 0,
      completedPageIds: [],
      dailyCompletedDates: [],
      aiGeneratedCount: 0,
      categoryCounts: {},
      extraGameWins: {},
    });
  }, []);

  const isFullscreenView = view === "editor" || view === "celebration";

  return (
    <>
      {!isFullscreenView && (
        <DashboardLayout
          currentView={view}
          totalStars={progress.totalStars}
          artworksCount={artworks.length}
          muted={muted}
          canGoBack={viewHistory.length > 0 || view !== "home"}
          onBack={handleGoBack}
          onNavigate={navigateTo}
          onToggleMute={handleToggleMute}
          onOpenAIGenerator={() => setAiModalOpen(true)}
        >
          {view === "home" && (
            <DashboardHome
              pages={allPages}
              progress={progress}
              artworksCount={artworks.length}
              onOpenGallerySeries={(filter) => {
                setGalleryFilter(filter);
                navigateTo("gallery");
              }}
              onNavigate={(target) => {
                if (target === "gallery") setGalleryFilter("all");
                navigateTo(target);
              }}
              onOpenAIGenerator={() => setAiModalOpen(true)}
            />
          )}

          {view === "gallery" && (
            <GalleryView
              pages={allPages}
              completedPageIds={progress.completedPageIds}
              totalStars={progress.totalStars}
              initialFilter={galleryFilter}
              embedded
              onFilterChange={setGalleryFilter}
              onBack={handleGoBack}
              onSelectPage={(page) => openEditor(page)}
              onOpenAIGenerator={() => setAiModalOpen(true)}
              onDeleteAIPage={handleDeleteAIPage}
            />
          )}

          {view === "artworks" && (
            <ArtworksView
              artworks={artworks}
              embedded
              onBack={handleGoBack}
              onOpenGallery={() => navigateTo("gallery")}
              onEditArtwork={handleEditSavedArtwork}
              onDeleteArtwork={handleDeleteArtwork}
            />
          )}

          {view === "challenge" && (
            <ChallengeView
              dailyPage={dailyPage}
              progress={progress}
              artworksCount={artworks.length}
              embedded
              onBack={handleGoBack}
              onStartChallenge={(page) => openEditor(page, { isDailyChallenge: true })}
            />
          )}

          {view === "maze" && (
            <MazeGame onWin={(stars) => handleExtraGameWin("maze", stars)} />
          )}

          {view === "wordsearch" && (
            <WordSearchGame onWin={(stars) => handleExtraGameWin("wordsearch", stars)} />
          )}

          {view === "tictactoe" && (
            <TicTacToeGame onWin={(stars) => handleExtraGameWin("tictactoe", stars)} />
          )}

          {view === "sudoku" && (
            <SudokuGame onWin={(stars) => handleExtraGameWin("sudoku", stars)} />
          )}

          {view === "hangman" && (
            <HangmanGame onWin={(stars) => handleExtraGameWin("hangman", stars)} />
          )}

          {view === "snakesladders" && (
            <SnakesLaddersGame onWin={(stars) => handleExtraGameWin("snakesladders", stars)} />
          )}

          {view === "pdfs" && <PdfLibraryView />}

          {view === "parents" && (
            <ParentsView
              progress={progress}
              artworks={artworks}
              embedded
              onBack={handleGoBack}
              onResetAll={handleResetAll}
            />
          )}
        </DashboardLayout>
      )}

      {view === "editor" && editorSession && (
        <ColoringEditor
          key={`${editorSession.page.id}-${editorSession.editingArtworkId ?? "new"}`}
          page={editorSession.page}
          initialFills={editorSession.initialFills}
          initialFreehandDataUrl={editorSession.initialFreehandDataUrl}
          editingArtworkId={editorSession.editingArtworkId}
          isDailyChallenge={editorSession.isDailyChallenge}
          muted={muted}
          onToggleMute={handleToggleMute}
          onBack={handleGoBack}
          onSaveArtwork={handleSaveArtwork}
          onFinishArtwork={handleFinishArtwork}
        />
      )}

      {view === "celebration" && celebration && (
        <CelebrationView
          page={celebration.page}
          compositeDataUrl={celebration.compositeDataUrl}
          starsEarned={celebration.starsEarned}
          isDailyBonus={celebration.isDailyBonus}
          onColorAgain={() =>
            openEditor(celebration.page, { isDailyChallenge: celebration.isDailyChallenge })
          }
          onPickAnother={() => {
            setViewHistory(["home"]);
            setView("gallery");
          }}
          onSaveArtwork={() =>
            handleSaveArtwork({
              page: celebration.page,
              fills: celebration.fills,
              freehandDataUrl: celebration.freehandDataUrl,
              thumbnailDataUrl: celebration.compositeDataUrl,
              starsEarned: celebration.starsEarned,
              coloredCount: celebration.coloredCount,
              editingArtworkId: celebration.editingArtworkId,
              isDailyChallenge: celebration.isDailyChallenge,
            })
          }
        />
      )}

      <AIGeneratorModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onGenerated={handleGeneratedAIPage}
        onOpenEditor={(page) => openEditor(page)}
      />
    </>
  );
}
