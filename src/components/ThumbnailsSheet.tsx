import { X } from 'lucide-react';
import { STORIES, pageToSpread, spreadToPages } from '../data/stories';
import { StoryImage } from './StoryImage';

interface ThumbnailsSheetProps {
  isOpen: boolean;
  currentPage: number;
  isSpreadMode: boolean;
  onSelectPage: (pageIndex: number) => void;
  onClose: () => void;
}

export function ThumbnailsSheet({
  isOpen,
  currentPage,
  isSpreadMode,
  onSelectPage,
  onClose,
}: ThumbnailsSheetProps) {
  if (!isOpen) return null;

  const activePages = isSpreadMode
    ? spreadToPages(pageToSpread(currentPage))
    : [currentPage];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#3a1827]/40 backdrop-blur-[3px] sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Jump to a story page"
    >
      <div
        className="sheet-enter flex max-h-[84vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white/95 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-hairline sm:hidden"
        />

        <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5 sm:px-6">
          <div>
            <h2 className="font-display text-lg font-semibold leading-tight text-ink">
              All Pages
            </h2>
            <p className="text-xs text-ink-muted">
              {STORIES.length} pages · Tap any illustration to jump there
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pages menu"
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-candy-pink-soft hover:text-candy-pink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3.5 overflow-y-auto p-5 sm:grid-cols-4 sm:gap-3.5 sm:p-6">
          {STORIES.map((story, idx) => {
            const isActive = activePages.includes(idx);
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => {
                  onSelectPage(idx);
                  onClose();
                }}
                className={`group flex flex-col overflow-hidden rounded-2xl border p-1.5 text-left transition-all duration-150 active:scale-[0.98] ${
                  isActive
                    ? 'border-candy-pink bg-candy-pink-soft/65 shadow-sm'
                    : 'border-hairline bg-surface-soft/50 hover:border-candy-pink/50 hover:bg-white'
                }`}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-paper">
                  <StoryImage story={story} priority={idx < 3} />
                </div>
                <div className="px-1 pt-2 pb-0.5">
                  <p className="truncate text-xs font-semibold text-ink">
                    {story.pageNumber}. {story.shortLabel}
                  </p>
                  <p className="truncate text-[11px] text-ink-muted">
                    {story.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
