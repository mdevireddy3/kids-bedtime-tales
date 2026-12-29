/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Loader2,
  Pause,
  Play,
  Square,
  Volume2,
  VolumeX,
  ZoomIn,
} from 'lucide-react';
import {
  STORIES,
  TOTAL_PAGES,
  TOTAL_SPREADS,
  pageToSpread,
  spreadToPages,
  spreadToPrimaryPage,
} from './data/stories';
import { soundEngine } from './audio/soundEngine';
import { NARRATION_ENABLED } from './config';
import { useViewportMode } from './hooks/useViewportMode';
import { useNarration } from './hooks/useNarration';
import { FlipBookStage } from './components/FlipBookStage';
import { ThumbnailsSheet } from './components/ThumbnailsSheet';
import { AudioPopover } from './components/AudioPopover';
import { StoryTextSheet } from './components/StoryTextSheet';
import { ZoomLightbox } from './components/ZoomLightbox';

const STORAGE_PAGE_KEY = 'bedtime_tales_page';
const STORAGE_SFX_KEY = 'bedtime_tales_sfx';
const STORAGE_MUSIC_VOL_KEY = 'bedtime_tales_music_vol';

function loadInitialPage(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_PAGE_KEY);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isInteger(parsed) && parsed >= 0 && parsed < TOTAL_PAGES) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return 0;
}

function loadInitialSfx(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_SFX_KEY);
    if (raw === '0') return false;
  } catch {
    // ignore
  }
  return true;
}

function loadInitialMusicVolume(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_MUSIC_VOL_KEY);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0.12 && parsed <= 0.75) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return 0.38;
}

export default function App() {
  const { isSpreadMode, reducedMotion } = useViewportMode();
  const narration = useNarration();

  const [currentPage, setCurrentPage] = useState<number>(loadInitialPage);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(loadInitialSfx);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(false);
  const [musicVolume, setMusicVolume] = useState<number>(loadInitialMusicVolume);

  const [isThumbnailsOpen, setIsThumbnailsOpen] = useState(false);
  const [isAudioMenuOpen, setIsAudioMenuOpen] = useState(false);
  const [isStoryTextOpen, setIsStoryTextOpen] = useState(false);
  const [zoomPageIndex, setZoomPageIndex] = useState<number | null>(null);

  const currentSpread = pageToSpread(currentPage);
  const visiblePageIndices = isSpreadMode
    ? spreadToPages(currentSpread)
    : [currentPage];

  // Eagerly preload all 6 untouched story images so page flips never flash blank
  useEffect(() => {
    STORIES.forEach((story) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = story.imageSrc;
    });
  }, []);

  // Persist reading position and SFX preferences
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PAGE_KEY, String(currentPage));
    } catch {
      // ignore
    }
  }, [currentPage]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SFX_KEY, sfxEnabled ? '1' : '0');
    } catch {
      // ignore
    }
  }, [sfxEnabled]);

  useEffect(() => {
    soundEngine.setMusicVolume(musicVolume);
    try {
      window.localStorage.setItem(STORAGE_MUSIC_VOL_KEY, String(musicVolume));
    } catch {
      // ignore
    }
  }, [musicVolume]);

  useEffect(() => {
    return () => {
      soundEngine.dispose();
    };
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      soundEngine.setMusicEnabled(next);
      return next;
    });
  }, []);

  const navigateToPage = useCallback(
    (targetPage: number, direction?: 1 | -1, intensity = 1) => {
      const bounded = Math.max(0, Math.min(TOTAL_PAGES - 1, targetPage));
      if (bounded === currentPage) return;

      const resolvedDir: 1 | -1 = direction ?? (bounded > currentPage ? 1 : -1);
      if (sfxEnabled) {
        soundEngine.playPageTurn(resolvedDir, intensity);
      }

      // Stop active narration if reader moves to a different page so audio stays in sync
      if (narration.status !== 'idle') {
        narration.stop();
      }
      setCurrentPage(bounded);
    },
    [currentPage, sfxEnabled, narration]
  );

  const navigateToSpread = useCallback(
    (targetSpread: number, direction?: 1 | -1, intensity = 1) => {
      const boundedSpread = Math.max(0, Math.min(TOTAL_SPREADS - 1, targetSpread));
      if (boundedSpread === currentSpread) return;

      const resolvedDir: 1 | -1 =
        direction ?? (boundedSpread > currentSpread ? 1 : -1);
      if (sfxEnabled) {
        soundEngine.playPageTurn(resolvedDir, intensity);
      }

      if (narration.status !== 'idle') {
        narration.stop();
      }
      setCurrentPage(spreadToPrimaryPage(boundedSpread));
    },
    [currentSpread, sfxEnabled, narration]
  );

  const handlePrev = useCallback(() => {
    if (isSpreadMode) {
      navigateToSpread(currentSpread - 1, -1, 0.95);
    } else {
      navigateToPage(currentPage - 1, -1, 0.95);
    }
  }, [isSpreadMode, currentSpread, currentPage, navigateToSpread, navigateToPage]);

  const handleNext = useCallback(() => {
    if (isSpreadMode) {
      navigateToSpread(currentSpread + 1, 1, 0.95);
    } else {
      navigateToPage(currentPage + 1, 1, 0.95);
    }
  }, [isSpreadMode, currentSpread, currentPage, navigateToSpread, navigateToPage]);

  const handleReadCurrent = useCallback(() => {
    if (narration.status === 'playing' || narration.status === 'paused') {
      narration.togglePauseResume();
      return;
    }
    if (narration.status === 'loading') {
      narration.stop();
      return;
    }
    narration.playPages(visiblePageIndices);
  }, [narration, visiblePageIndices]);

  // Keyboard shortcuts for iPad keyboards & desktop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomPageIndex !== null) {
          setZoomPageIndex(null);
        } else if (isThumbnailsOpen) {
          setIsThumbnailsOpen(false);
        } else if (isStoryTextOpen) {
          setIsStoryTextOpen(false);
        } else if (isAudioMenuOpen) {
          setIsAudioMenuOpen(false);
        }
        return;
      }

      if (isThumbnailsOpen || isStoryTextOpen || isAudioMenuOpen) return;

      if (zoomPageIndex !== null) {
        if (e.key === 'ArrowLeft' && zoomPageIndex > 0) {
          setZoomPageIndex(zoomPageIndex - 1);
        } else if (e.key === 'ArrowRight' && zoomPageIndex < TOTAL_PAGES - 1) {
          setZoomPageIndex(zoomPageIndex + 1);
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        navigateToPage(0, -1, 1.1);
      } else if (e.key === 'End') {
        e.preventDefault();
        navigateToPage(TOTAL_PAGES - 1, 1, 1.1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    zoomPageIndex,
    isThumbnailsOpen,
    isStoryTextOpen,
    isAudioMenuOpen,
    handleNext,
    handlePrev,
    navigateToPage,
  ]);

  const canGoPrev = isSpreadMode ? currentSpread > 0 : currentPage > 0;
  const canGoNext = isSpreadMode
    ? currentSpread < TOTAL_SPREADS - 1
    : currentPage < TOTAL_PAGES - 1;

  const pageCounterText =
    isSpreadMode && visiblePageIndices.length === 2
      ? `Pages ${visiblePageIndices[0] + 1}–${visiblePageIndices[1] + 1} of ${TOTAL_PAGES}`
      : `Page ${visiblePageIndices[0] + 1} of ${TOTAL_PAGES}`;

  const dotCount = isSpreadMode ? TOTAL_SPREADS : TOTAL_PAGES;
  const activeDotIndex = isSpreadMode ? currentSpread : currentPage;

  const isNarratingVisible =
    narration.activePageIndex !== null &&
    visiblePageIndices.includes(narration.activePageIndex);

  const audioIconActive = musicEnabled || sfxEnabled;

  return (
    <div className="candy-backdrop flex h-[100dvh] w-full flex-col overflow-hidden text-ink">
      {/* Compact Top Reading Bar (50px mobile cap) */}
      <header className="pt-safe z-30 flex h-[52px] shrink-0 items-center justify-between gap-2 border-b border-hairline bg-white/85 px-3 backdrop-blur-md sm:h-14 sm:px-6">
        <button
          type="button"
          onClick={() => navigateToPage(0, -1, 0.9)}
          className="min-w-0 truncate text-left font-display text-base font-bold tracking-tight text-ink transition-colors hover:text-candy-pink sm:text-lg"
        >
          Candy-Colored Bedtime Tales
        </button>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <button
            type="button"
            onClick={() => setIsAudioMenuOpen(true)}
            aria-label="Audio settings"
            className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
              musicEnabled
                ? 'bg-candy-teal-soft text-candy-teal'
                : 'text-ink hover:bg-candy-pink-soft hover:text-candy-pink'
            }`}
          >
            {audioIconActive ? (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-5 w-5 text-ink-muted" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsStoryTextOpen(true)}
            aria-label="Open story card text"
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-candy-pink-soft hover:text-candy-pink sm:w-auto sm:gap-1.5 sm:px-3"
          >
            <BookOpenText className="h-5 w-5" aria-hidden="true" />
            <span className="hidden text-xs font-semibold whitespace-nowrap sm:inline">
              Text
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsThumbnailsOpen(true)}
            aria-label="All pages"
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-candy-pink-soft hover:text-candy-pink sm:w-auto sm:gap-1.5 sm:px-3"
          >
            <LayoutGrid className="h-5 w-5" aria-hidden="true" />
            <span className="hidden text-xs font-semibold whitespace-nowrap sm:inline">
              Pages
            </span>
          </button>

          <button
            type="button"
            onClick={() => setZoomPageIndex(visiblePageIndices[0])}
            aria-label="Zoom page"
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-candy-pink-soft hover:text-candy-pink sm:w-auto sm:gap-1.5 sm:px-3"
          >
            <ZoomIn className="h-5 w-5" aria-hidden="true" />
            <span className="hidden text-xs font-semibold whitespace-nowrap sm:inline">
              Zoom
            </span>
          </button>
        </div>
      </header>

      {/* Main Interactive 3D Flip Book Stage */}
      <main className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden">
        <FlipBookStage
          currentPage={currentPage}
          isSpreadMode={isSpreadMode}
          reducedMotion={reducedMotion}
          narratingPageIndex={
            narration.status === 'playing' || narration.status === 'loading'
              ? narration.activePageIndex
              : null
          }
          onNavigatePage={navigateToPage}
          onNavigateSpread={navigateToSpread}
          onOpenZoom={(pageIdx) => setZoomPageIndex(pageIdx)}
        />

        {/* Compact Floating Narration Status Strip (only visible when narrating or on error) */}
        {NARRATION_ENABLED && (narration.status !== 'idle' || narration.errorMessage) && (
          <div className="modal-enter pointer-events-auto absolute bottom-2 left-1/2 z-20 flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-2.5 rounded-full border border-hairline bg-white/95 px-3.5 py-1.5 shadow-lg backdrop-blur-md">
            {narration.status === 'error' ? (
              <>
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-candy-pink"
                  aria-hidden="true"
                />
                <span className="truncate text-xs font-medium text-ink">
                  {narration.errorMessage || 'Narration unavailable'}
                </span>
                <button
                  type="button"
                  onClick={() => narration.playPages(visiblePageIndices)}
                  className="shrink-0 rounded-full bg-candy-pink px-2.5 py-1 text-[11px] font-semibold text-white whitespace-nowrap"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={narration.dismissError}
                  aria-label="Dismiss error"
                  className="shrink-0 text-xs font-medium text-ink-muted hover:text-ink"
                >
                  Close
                </button>
              </>
            ) : (
              <>
                <span className="flex h-4 items-end gap-[2px]" aria-hidden="true">
                  <span
                    className={`w-[3px] rounded-full bg-candy-pink ${
                      narration.status === 'playing' ? 'eq-bar h-3.5' : 'h-1.5'
                    }`}
                  />
                  <span
                    className={`w-[3px] rounded-full bg-candy-gold ${
                      narration.status === 'playing' ? 'eq-bar h-4' : 'h-2.5'
                    }`}
                    style={{ animationDelay: '180ms' }}
                  />
                  <span
                    className={`w-[3px] rounded-full bg-candy-teal ${
                      narration.status === 'playing' ? 'eq-bar h-3' : 'h-1.5'
                    }`}
                    style={{ animationDelay: '340ms' }}
                  />
                </span>
                <span className="truncate text-xs font-semibold text-ink">
                  {narration.status === 'loading'
                    ? 'Preparing story...'
                    : narration.status === 'paused'
                    ? 'Paused'
                    : isNarratingVisible && narration.activePageIndex !== null
                    ? STORIES[narration.activePageIndex].title
                    : 'Reading story'}
                </span>
                <button
                  type="button"
                  onClick={() => setIsStoryTextOpen(true)}
                  className="shrink-0 text-[11px] font-semibold text-candy-teal hover:underline whitespace-nowrap"
                >
                  Follow
                </button>
                <button
                  type="button"
                  onClick={narration.stop}
                  aria-label="Stop narration"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-candy-pink-soft text-candy-pink transition-colors hover:bg-candy-pink hover:text-white"
                >
                  <Square className="h-3 w-3 fill-current" />
                </button>
              </>
            )}
          </div>
        )}
      </main>

      {/* Bottom Thumb Navigation Dock (compact for 15% mobile chrome cap) */}
      <footer className="pb-safe z-30 flex min-h-[60px] shrink-0 items-center justify-between gap-2 border-t border-hairline bg-white/88 px-2.5 backdrop-blur-md sm:h-[68px] sm:px-6">
        <button
          type="button"
          onClick={handlePrev}
          disabled={!canGoPrev}
          aria-label="Previous page"
          className="flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-full bg-surface-soft px-2.5 text-ink transition-all hover:bg-candy-pink-soft hover:text-candy-pink active:scale-95 disabled:opacity-35 disabled:hover:bg-surface-soft disabled:hover:text-ink sm:px-4"
        >
          <ChevronLeft className="h-5 w-5" />
          <span className="hidden text-xs font-semibold sm:inline">Previous</span>
        </button>

        {/* Center Page Dots & Tabular Counter */}
        <div className="flex min-w-0 flex-col items-center justify-center">
          <div className="flex items-center gap-0.5" role="tablist" aria-label="Story pages">
            {Array.from({ length: dotCount }).map((_, idx) => {
              const isActive = idx === activeDotIndex;
              const label = isSpreadMode
                ? idx === 0
                  ? 'Go to cover'
                  : idx === TOTAL_SPREADS - 1
                  ? 'Go to back page'
                  : `Go to spread ${idx + 1}`
                : `Go to page ${idx + 1}: ${STORIES[idx].shortLabel}`;

              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={label}
                  onClick={() => {
                    if (isSpreadMode) {
                      navigateToSpread(idx, undefined, 0.95);
                    } else {
                      navigateToPage(idx, undefined, 0.95);
                    }
                  }}
                  className="flex h-7 w-5 items-center justify-center rounded-full sm:w-8"
                >
                  <span
                    className={`block rounded-full transition-all duration-200 ${
                      isActive
                        ? 'h-2 w-4 bg-candy-pink sm:h-2.5 sm:w-6'
                        : 'h-1.5 w-1.5 bg-[#dfc2ce] hover:bg-candy-pink/60 sm:h-2 sm:w-2'
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <p className="text-[11px] font-medium leading-none tabular-nums text-ink-muted">
            {pageCounterText}
          </p>
        </div>

        {/* Read Aloud + Next */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {NARRATION_ENABLED && (
          <button
            type="button"
            onClick={handleReadCurrent}
            aria-label={
              narration.status === 'playing'
                ? 'Pause narration'
                : narration.status === 'paused'
                ? 'Resume narration'
                : 'Read this story aloud'
            }
            className={`flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold shadow-sm transition-all active:scale-95 whitespace-nowrap sm:px-4 ${
              narration.status === 'playing' || narration.status === 'loading'
                ? 'bg-candy-teal text-white'
                : 'bg-candy-pink text-white hover:brightness-105'
            }`}
          >
            {narration.status === 'loading' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : narration.status === 'playing' ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current" />
            )}
            <span className="hidden sm:inline">
              {narration.status === 'loading'
                ? 'Loading'
                : narration.status === 'playing'
                ? 'Pause'
                : narration.status === 'paused'
                ? 'Resume'
                : 'Read'}
            </span>
          </button>
          )}

          <button
            type="button"
            onClick={handleNext}
            disabled={!canGoNext}
            aria-label="Next page"
            className="flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-full bg-surface-soft px-2.5 text-ink transition-all hover:bg-candy-pink-soft hover:text-candy-pink active:scale-95 disabled:opacity-35 disabled:hover:bg-surface-soft disabled:hover:text-ink sm:px-4"
          >
            <span className="hidden text-xs font-semibold sm:inline">Next</span>
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </footer>

      {/* Sheets & Overlays */}
      <AudioPopover
        isOpen={isAudioMenuOpen}
        sfxEnabled={sfxEnabled}
        musicEnabled={musicEnabled}
        musicVolume={musicVolume}
        onToggleSfx={() => setSfxEnabled((prev) => !prev)}
        onToggleMusic={handleToggleMusic}
        onChangeMusicVolume={setMusicVolume}
        onClose={() => setIsAudioMenuOpen(false)}
      />

      <ThumbnailsSheet
        isOpen={isThumbnailsOpen}
        currentPage={currentPage}
        isSpreadMode={isSpreadMode}
        onSelectPage={(idx) => {
          if (isSpreadMode) {
            navigateToSpread(pageToSpread(idx), undefined, 1.0);
          } else {
            navigateToPage(idx, undefined, 1.0);
          }
        }}
        onClose={() => setIsThumbnailsOpen(false)}
      />

      <StoryTextSheet
        isOpen={isStoryTextOpen}
        visiblePageIndices={visiblePageIndices}
        narrationStatus={narration.status}
        narratingPageIndex={narration.activePageIndex}
        onReadPage={(idx) => narration.playPages([idx])}
        onTogglePauseResume={narration.togglePauseResume}
        onClose={() => setIsStoryTextOpen(false)}
      />

      <ZoomLightbox
        pageIndex={zoomPageIndex}
        onChangePage={(idx) => setZoomPageIndex(idx)}
        onClose={() => setZoomPageIndex(null)}
      />
    </div>
  );
}
