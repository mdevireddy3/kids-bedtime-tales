import { Play, Pause, Loader2, X } from 'lucide-react';
import { NARRATION_ENABLED } from '../config';
import { STORIES, type AccentTone } from '../data/stories';
import type { NarrationStatus } from '../hooks/useNarration';

interface StoryTextSheetProps {
  isOpen: boolean;
  visiblePageIndices: number[];
  narrationStatus: NarrationStatus;
  narratingPageIndex: number | null;
  onReadPage: (pageIndex: number) => void;
  onTogglePauseResume: () => void;
  onClose: () => void;
}

const TONE_CLASSES: Record<AccentTone, { header: string; surface: string; border: string }> = {
  pink: {
    header: 'text-candy-pink',
    surface: 'bg-candy-pink-soft/45',
    border: 'border-candy-pink/25',
  },
  gold: {
    header: 'text-[#b56c08]',
    surface: 'bg-candy-gold-soft/55',
    border: 'border-candy-gold/30',
  },
  purple: {
    header: 'text-candy-purple',
    surface: 'bg-candy-purple-soft/55',
    border: 'border-candy-purple/25',
  },
  teal: {
    header: 'text-[#167683]',
    surface: 'bg-candy-teal-soft/55',
    border: 'border-candy-teal/25',
  },
};

export function StoryTextSheet({
  isOpen,
  visiblePageIndices,
  narrationStatus,
  narratingPageIndex,
  onReadPage,
  onTogglePauseResume,
  onClose,
}: StoryTextSheetProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#3a1827]/40 backdrop-blur-[3px] sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Story card text and read aloud"
    >
      <div
        className="sheet-enter flex max-h-[82vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white/95 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-hairline sm:hidden"
        />

        <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5 sm:px-6">
          <div>
            <h2 className="font-display text-lg font-semibold leading-tight text-ink">
              Story Cards
            </h2>
            <p className="text-xs text-ink-muted">
              Read along with the exact text on this page
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close story text"
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-candy-pink-soft hover:text-candy-pink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto p-5 sm:p-6">
          {visiblePageIndices.map((idx) => {
            const story = STORIES[idx];
            const isThisActive = narratingPageIndex === idx;
            const isPlaying = isThisActive && narrationStatus === 'playing';
            const isPaused = isThisActive && narrationStatus === 'paused';
            const isLoading = isThisActive && narrationStatus === 'loading';

            return (
              <section key={story.id} className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink-muted">
                      Page {story.pageNumber} of {STORIES.length}
                    </p>
                    <h3 className="font-display text-xl font-semibold leading-snug text-ink">
                      {story.title}
                    </h3>
                    <p className="text-xs text-ink-muted">{story.subtitle}</p>
                  </div>

                  {NARRATION_ENABLED && (
                  <button
                    type="button"
                    onClick={() => {
                      if (isPlaying || isPaused) {
                        onTogglePauseResume();
                      } else {
                        onReadPage(idx);
                      }
                    }}
                    className="flex min-h-[42px] shrink-0 items-center gap-2 rounded-full bg-candy-pink px-4 py-2 text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 whitespace-nowrap"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Loading</span>
                      </>
                    ) : isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5 fill-current" />
                        <span>Pause</span>
                      </>
                    ) : isPaused ? (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Resume</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Read Page</span>
                      </>
                    )}
                  </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {story.cards.map((card) => {
                    const tone = TONE_CLASSES[card.tone];
                    return (
                      <div
                        key={card.label}
                        className={`rounded-2xl border px-4 py-3 ${tone.surface} ${tone.border}`}
                      >
                        <p className={`text-xs font-bold ${tone.header}`}>
                          {card.label}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-ink">
                          {card.text}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {story.moral && (
                  <div className="rounded-2xl border border-candy-gold/40 bg-candy-gold-soft/75 px-4 py-3 text-sm font-semibold text-[#6b3f04]">
                    {story.id === 'back' ? story.moral : `Moral: ${story.moral}`}
                  </div>
                )}

                {story.attribution && (
                  <p className="text-[11px] text-ink-muted">{story.attribution}</p>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
