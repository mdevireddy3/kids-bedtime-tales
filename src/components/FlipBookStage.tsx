import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { STORIES, TOTAL_PAGES, TOTAL_SPREADS, pageToSpread, spreadToPages } from '../data/stories';
import { StoryImage } from './StoryImage';

interface FlipBookStageProps {
  currentPage: number;
  isSpreadMode: boolean;
  reducedMotion: boolean;
  narratingPageIndex: number | null;
  onNavigatePage: (targetPage: number, direction: 1 | -1, intensity?: number) => void;
  onNavigateSpread: (targetSpread: number, direction: 1 | -1, intensity?: number) => void;
  onOpenZoom: (pageIndex: number) => void;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastTime: number;
  direction: 1 | -1 | 0;
  progress: number; // 0 to 1
  moved: boolean;
  lockedAxis: 'x' | 'y' | null;
}

export function FlipBookStage({
  currentPage,
  isSpreadMode,
  reducedMotion,
  narratingPageIndex,
  onNavigatePage,
  onNavigateSpread,
  onOpenZoom,
}: FlipBookStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const lastTapRef = useRef<{ time: number; pageIndex: number } | null>(null);
  const singleTapTimerRef = useRef<number | null>(null);

  const [activeDrag, setActiveDrag] = useState<{ direction: 1 | -1; progress: number } | null>(
    null
  );

  const currentSpread = pageToSpread(currentPage);
  const activeSpreadPages = spreadToPages(currentSpread);

  const canGoNext = isSpreadMode ? currentSpread < TOTAL_SPREADS - 1 : currentPage < TOTAL_PAGES - 1;
  const canGoPrev = isSpreadMode ? currentSpread > 0 : currentPage > 0;

  // Build double-sided hardcover leaves dynamically from STORIES (pairs of 2)
  const spreadLeaves = Array.from(
    { length: Math.ceil(STORIES.length / 2) },
    (_, leafIdx) => ({
      front: STORIES[leafIdx * 2],
      back: STORIES[leafIdx * 2 + 1],
    })
  );

  const getTappedPageIndex = (clientX: number): number => {
    const el = containerRef.current;
    if (!el) return currentPage;
    const rect = el.getBoundingClientRect();
    const relX = (clientX - rect.left) / rect.width;

    if (!isSpreadMode) return currentPage;
    if (activeSpreadPages.length === 1) return activeSpreadPages[0];
    return relX < 0.5 ? activeSpreadPages[0] : activeSpreadPages[1];
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (dragRef.current) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unsupported
    }

    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      direction: 0,
      progress: 0,
      moved: false,
      lockedAxis: null,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.lockedAxis) {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        drag.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      } else {
        return;
      }
    }

    if (drag.lockedAxis !== 'x') return;

    drag.moved = true;
    drag.lastX = e.clientX;
    drag.lastTime = performance.now();

    const rect = containerRef.current?.getBoundingClientRect();
    const width = rect?.width || 360;
    const flipWidth = isSpreadMode ? Math.max(width * 0.48, 220) : Math.max(width * 0.78, 200);

    if (dx < 0 && canGoNext) {
      const progress = Math.min(1, Math.max(0, -dx / flipWidth));
      drag.direction = 1;
      drag.progress = progress;
      setActiveDrag({ direction: 1, progress });
    } else if (dx > 0 && canGoPrev) {
      const progress = Math.min(1, Math.max(0, dx / flipWidth));
      drag.direction = -1;
      drag.progress = progress;
      setActiveDrag({ direction: -1, progress });
    } else {
      drag.direction = 0;
      drag.progress = 0;
      setActiveDrag(null);
    }
  };

  const handlePointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    dragRef.current = null;
    setActiveDrag(null);

    if (!drag.moved) {
      if (e.type === 'pointercancel') return;
      const now = performance.now();
      const tappedPage = getTappedPageIndex(e.clientX);
      const lastTap = lastTapRef.current;

      // Double-tap anywhere opens Tap-to-Zoom on that exact illustration
      if (lastTap && now - lastTap.time < 300 && lastTap.pageIndex === tappedPage) {
        if (singleTapTimerRef.current !== null) {
          window.clearTimeout(singleTapTimerRef.current);
          singleTapTimerRef.current = null;
        }
        lastTapRef.current = null;
        onOpenZoom(tappedPage);
        return;
      }

      lastTapRef.current = { time: now, pageIndex: tappedPage };

      // Gentle single-tap edge zones for one-handed reading
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        const relX = (e.clientX - rect.left) / rect.width;
        if (singleTapTimerRef.current !== null) {
          window.clearTimeout(singleTapTimerRef.current);
        }
        singleTapTimerRef.current = window.setTimeout(() => {
          singleTapTimerRef.current = null;
          if (relX <= 0.22 && canGoPrev) {
            if (isSpreadMode) {
              onNavigateSpread(currentSpread - 1, -1, 0.92);
            } else {
              onNavigatePage(currentPage - 1, -1, 0.92);
            }
          } else if (relX >= 0.78 && canGoNext) {
            if (isSpreadMode) {
              onNavigateSpread(currentSpread + 1, 1, 0.92);
            } else {
              onNavigatePage(currentPage + 1, 1, 0.92);
            }
          }
        }, 220);
      }
      return;
    }

    const dx = e.clientX - drag.startX;
    const threshold = isSpreadMode ? 52 : 42;
    const intensity = Math.min(1.2, Math.max(0.7, Math.abs(dx) / 140));

    if (drag.direction === 1 && (drag.progress > 0.22 || -dx > threshold) && canGoNext) {
      if (isSpreadMode) {
        onNavigateSpread(currentSpread + 1, 1, intensity);
      } else {
        onNavigatePage(currentPage + 1, 1, intensity);
      }
    } else if (drag.direction === -1 && (drag.progress > 0.22 || dx > threshold) && canGoPrev) {
      if (isSpreadMode) {
        onNavigateSpread(currentSpread - 1, -1, intensity);
      } else {
        onNavigatePage(currentPage - 1, -1, intensity);
      }
    }
  };

  // Horizontal optical centering in two-page landscape spread mode
  const spreadShiftX =
    currentSpread === 0 ? '-25%' : currentSpread === TOTAL_SPREADS - 1 ? '25%' : '0%';

  if (isSpreadMode) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden px-6 py-2">
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="book-scene relative h-full max-h-[calc(100vh-146px)] max-w-full cursor-grab select-none active:cursor-grabbing"
          style={{
            aspectRatio: '3 / 2',
            touchAction: 'pan-y',
          }}
          role="region"
          aria-label="Interactive two-page spread flip book"
        >
          <div
            className={`relative h-full w-full book-preserve-3d ${
              activeDrag ? '' : 'book-edge-transition'
            }`}
            style={{
              transform: reducedMotion ? 'translateX(0%)' : `translateX(${spreadShiftX})`,
            }}
          >
            {/* Layered cardstock stack thickness hints behind book halves */}
            {currentSpread < TOTAL_SPREADS - 1 && (
              <div
                aria-hidden="true"
                className="book-paper-stack-right pointer-events-none absolute top-[1.2%] right-[-6px] bottom-[1.2%] w-[7px] rounded-r-[4px] border border-l-0 border-[#e2cbd5] opacity-95 shadow-sm"
                style={{ left: 'auto' }}
              />
            )}
            {currentSpread > 0 && (
              <div
                aria-hidden="true"
                className="book-paper-stack-left pointer-events-none absolute top-[1.2%] bottom-[1.2%] left-[-6px] w-[7px] rounded-l-[4px] border border-r-0 border-[#e2cbd5] opacity-95 shadow-sm"
              />
            )}

            {/* Dynamic center spine backdrop */}
            {currentSpread > 0 && currentSpread < TOTAL_SPREADS - 1 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 left-1/2 z-[1] w-5 -translate-x-1/2 bg-gradient-to-r from-black/10 via-black/18 to-black/10"
              />
            )}

            {/* 3 Double-Sided Physical Hardcover Leaves */}
            {spreadLeaves.map((leaf, i) => {
              const isFlipped = i < currentSpread;
              const isDraggingForward =
                activeDrag?.direction === 1 && i === currentSpread;
              const isDraggingBackward =
                activeDrag?.direction === -1 && i === currentSpread - 1;

              let rotateY = isFlipped ? -180 : 0;
              if (isDraggingForward && activeDrag) {
                rotateY = -180 * activeDrag.progress;
              } else if (isDraggingBackward && activeDrag) {
                rotateY = -180 * (1 - activeDrag.progress);
              }

              const zIndex =
                isDraggingForward || isDraggingBackward
                  ? 50
                  : isFlipped
                  ? 10 + i
                  : 30 - i;

              const isFrontNarrating = narratingPageIndex === leaf.front.pageNumber - 1;
              const isBackNarrating = narratingPageIndex === leaf.back.pageNumber - 1;

              return (
                <div
                  key={leaf.front.id}
                  className={`absolute top-0 left-1/2 h-full w-1/2 origin-left book-preserve-3d ${
                    isDraggingForward || isDraggingBackward
                      ? ''
                      : 'leaf-turn-transition'
                  }`}
                  style={{
                    zIndex,
                    transform: reducedMotion ? undefined : `rotateY(${rotateY}deg)`,
                    opacity: reducedMotion ? (isFlipped ? 0 : 1) : 1,
                  }}
                >
                  {/* Front (Right-side) Face */}
                  <div
                    className={`book-face absolute inset-0 overflow-hidden bg-paper book-shadow ${
                      i === 0
                        ? 'rounded-r-2xl rounded-l-[4px]'
                        : 'rounded-r-xl rounded-l-[3px]'
                    } ${
                      isFrontNarrating ? 'ring-2 ring-inset ring-candy-pink' : ''
                    }`}
                  >
                    <StoryImage story={leaf.front} priority />
                    <div
                      aria-hidden="true"
                      className="book-spine-shadow-right pointer-events-none absolute inset-0"
                    />
                    {isDraggingForward && activeDrag && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/22 via-transparent to-white/12"
                        style={{ opacity: Math.sin(activeDrag.progress * Math.PI) }}
                      />
                    )}
                  </div>

                  {/* Back (Left-side) Face */}
                  <div
                    className={`book-face book-face-back absolute inset-0 overflow-hidden bg-paper book-shadow ${
                      i === spreadLeaves.length - 1
                        ? 'rounded-l-2xl rounded-r-[4px]'
                        : 'rounded-l-xl rounded-r-[3px]'
                    } ${
                      isBackNarrating ? 'ring-2 ring-inset ring-candy-pink' : ''
                    }`}
                  >
                    <StoryImage story={leaf.back} priority />
                    <div
                      aria-hidden="true"
                      className="book-spine-shadow-left pointer-events-none absolute inset-0"
                    />
                    {isDraggingBackward && activeDrag && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/22 via-transparent to-white/12"
                        style={{ opacity: Math.sin(activeDrag.progress * Math.PI) }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Mobile & Portrait Tablet: Single 3:4 full-clarity interactive 3D flipping page
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden px-3 py-1.5 sm:px-6 sm:py-3">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className="book-scene relative h-full max-h-full max-w-full cursor-grab select-none active:cursor-grabbing"
        style={{
          aspectRatio: '3 / 4',
          touchAction: 'pan-y',
        }}
        role="region"
        aria-label="Interactive single-page flip book"
      >
        {/* Layered cream paper stack along right edge */}
        {currentPage < TOTAL_PAGES - 1 && (
          <div
            aria-hidden="true"
            className="book-paper-stack-right pointer-events-none absolute top-[1.2%] right-[-5px] bottom-[1.2%] w-[6px] rounded-r-[4px] border border-l-0 border-[#e2cbd5] shadow-sm"
          />
        )}

        {STORIES.map((story, i) => {
          const isTurned = i < currentPage;
          const isCurrent = i === currentPage;
          const isNext = i === currentPage + 1;
          const isPrev = i === currentPage - 1;
          const isDraggingForward = activeDrag?.direction === 1 && isCurrent;
          const isDraggingBackward = activeDrag?.direction === -1 && isPrev;

          // Keep render tree lean & avoid stray offscreen shadows
          if (!isCurrent && !isNext && !isPrev) {
            return null;
          }

          let rotateY = isTurned ? -115 : 0;
          let opacity = isTurned ? 0 : 1;

          if (isDraggingForward && activeDrag) {
            rotateY = -112 * activeDrag.progress;
            opacity = 1 - Math.max(0, (activeDrag.progress - 0.65) / 0.35);
          } else if (isDraggingBackward && activeDrag) {
            rotateY = -112 * (1 - activeDrag.progress);
            opacity = Math.min(1, activeDrag.progress * 1.45);
          }

          const zIndex = isDraggingBackward
            ? 45
            : isDraggingForward
            ? 40
            : isCurrent
            ? 30
            : isNext
            ? 20
            : 10;

          const isNarrating = narratingPageIndex === i;

          return (
            <div
              key={story.id}
              className={`absolute inset-0 origin-left book-preserve-3d ${
                isDraggingForward || isDraggingBackward ? '' : 'leaf-turn-transition'
              }`}
              style={{
                zIndex,
                opacity: reducedMotion ? (isCurrent ? 1 : 0) : opacity,
                transform: reducedMotion
                  ? undefined
                  : `rotateY(${rotateY}deg)`,
                transitionProperty: reducedMotion ? 'opacity' : 'transform, opacity',
              }}
            >
              <div
                className={`book-face relative h-full w-full overflow-hidden rounded-r-2xl rounded-l-md bg-paper book-shadow ${
                  isNarrating ? 'ring-2 ring-inset ring-candy-pink' : ''
                }`}
              >
                <StoryImage story={story} priority={isCurrent || isNext} />
                <div
                  aria-hidden="true"
                  className="book-spine-shadow-right pointer-events-none absolute inset-0"
                />
                {/* Dynamic turning sheen overlay */}
                {isDraggingForward && activeDrag && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/22 via-transparent to-white/14"
                    style={{ opacity: Math.sin(activeDrag.progress * Math.PI) }}
                  />
                )}
                {isDraggingBackward && activeDrag && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/18 via-transparent to-white/10"
                    style={{ opacity: Math.sin((1 - activeDrag.progress) * Math.PI) }}
                  />
                )}
              </div>

              {/* Matte warm paper reverse side visible briefly mid-swing */}
              <div
                aria-hidden="true"
                className="book-face book-face-back absolute inset-0 rounded-l-2xl rounded-r-md bg-gradient-to-r from-[#f8e7ee] via-paper to-[#f3dce5] book-shadow"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
