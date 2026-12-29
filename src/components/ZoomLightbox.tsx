import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { STORIES, TOTAL_PAGES } from '../data/stories';
import { StoryImage } from './StoryImage';

interface ZoomLightboxProps {
  pageIndex: number | null;
  onChangePage: (pageIndex: number) => void;
  onClose: () => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 3;

export function ZoomLightbox({ pageIndex, onChangePage, onClose }: ZoomLightboxProps) {
  const [scale, setScale] = useState(1.75);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement | null>(null);
  const activePointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; scale: number } | null>(null);
  const panStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  // Reset pan when changing page or reopening
  useEffect(() => {
    setOffset({ x: 0, y: 0 });
    setScale(1.75);
  }, [pageIndex]);

  if (pageIndex === null) return null;
  const story = STORIES[pageIndex];

  const clampOffset = (x: number, y: number, targetScale: number) => {
    if (targetScale <= 1) return { x: 0, y: 0 };
    const rect = stageRef.current?.getBoundingClientRect();
    const maxX = rect ? ((targetScale - 1) * rect.width) / 2 : 300;
    const maxY = rect ? ((targetScale - 1) * rect.height) / 2 : 300;
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  };

  const applyScale = (nextScale: number) => {
    const clamped = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number(nextScale.toFixed(2))));
    setScale(clamped);
    setOffset((prev) => clampOffset(prev.x, prev.y, clamped));
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.current.size === 2) {
      const pts = Array.from(activePointers.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = { dist, scale };
      panStartRef.current = null;
    } else if (activePointers.current.size === 1) {
      panStartRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!activePointers.current.has(e.pointerId)) return;
    activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointers.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (pinchStartRef.current.dist > 0) {
        const nextScale = pinchStartRef.current.scale * (dist / pinchStartRef.current.dist);
        applyScale(nextScale);
      }
    } else if (activePointers.current.size === 1 && panStartRef.current && scale > 1) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      setOffset(clampOffset(panStartRef.current.ox + dx, panStartRef.current.oy + dy, scale));
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    activePointers.current.delete(e.pointerId);
    if (activePointers.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (activePointers.current.size === 0) {
      panStartRef.current = null;
    }
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    applyScale(scale + delta);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#2d1420]/92 text-white backdrop-blur-md modal-enter"
      role="dialog"
      aria-modal="true"
      aria-label={`Zoom view of ${story.title}`}
    >
      {/* Top Bar */}
      <div className="pt-safe flex items-center justify-between border-b border-white/10 px-4 py-2.5 sm:px-6">
        <div className="min-w-0">
          <p className="truncate font-display text-base font-semibold leading-tight">
            {story.title}
          </p>
          <p className="text-xs text-white/70 tabular-nums">
            Page {story.pageNumber} of {TOTAL_PAGES} · Drag to pan, pinch to zoom
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close zoom view"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Interactive Zoom Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onDoubleClick={() => applyScale(scale > 1.25 ? 1 : 2)}
        className={`relative flex flex-1 items-center justify-center overflow-hidden p-4 ${
          scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
        }`}
        style={{ touchAction: 'none' }}
      >
        <div
          className="aspect-[3/4] h-full max-h-full max-w-full overflow-hidden rounded-xl bg-paper shadow-2xl transition-transform duration-100 ease-out"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
          }}
        >
          <StoryImage story={story} priority />
        </div>

        {/* Adjacent page quick buttons */}
        {pageIndex > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangePage(pageIndex - 1);
            }}
            aria-label="Zoom previous page"
            className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#2d1420]/70 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-[#2d1420]/90"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        {pageIndex < TOTAL_PAGES - 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangePage(pageIndex + 1);
            }}
            aria-label="Zoom next page"
            className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#2d1420]/70 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-[#2d1420]/90"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Bottom Zoom Controls */}
      <div className="pb-safe flex items-center justify-center gap-2 border-t border-white/10 px-4 py-3">
        <button
          type="button"
          onClick={() => applyScale(scale - 0.5)}
          disabled={scale <= MIN_SCALE}
          aria-label="Zoom out"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22 disabled:opacity-35"
        >
          <Minus className="h-4 w-4" />
        </button>

        {[1, 1.75, 2.5].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => applyScale(preset)}
            className={`min-h-[40px] rounded-full px-3.5 text-xs font-semibold tabular-nums transition-colors ${
              Math.abs(scale - preset) < 0.12
                ? 'bg-candy-pink text-white'
                : 'bg-white/12 text-white/85 hover:bg-white/22'
            }`}
          >
            {preset}×
          </button>
        ))}

        <button
          type="button"
          onClick={() => applyScale(scale + 0.5)}
          disabled={scale >= MAX_SCALE}
          aria-label="Zoom in"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22 disabled:opacity-35"
        >
          <Plus className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            setScale(1);
            setOffset({ x: 0, y: 0 });
          }}
          aria-label="Reset zoom"
          className="ml-1 flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
