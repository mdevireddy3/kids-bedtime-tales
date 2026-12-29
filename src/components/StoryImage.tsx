import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { StoryPage } from '../data/stories';

interface StoryImageProps {
  story: StoryPage;
  className?: string;
  priority?: boolean;
}

export function StoryImage({ story, className = '', priority = false }: StoryImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-candy-pink-soft via-paper to-candy-teal-soft p-6 text-center text-ink ${className}`}
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-candy-pink shadow-sm">
          <BookOpen className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="font-display text-lg font-semibold leading-snug">{story.title}</p>
        <p className="mt-1 text-xs text-ink-muted">{story.subtitle}</p>
        <p className="mt-3 text-xs text-ink-muted">Page {story.pageNumber}</p>
      </div>
    );
  }

  return (
    <img
      src={story.imageSrc}
      alt={story.altText}
      referrerPolicy="no-referrer"
      draggable={false}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setHasError(true)}
      className={`h-full w-full select-none object-contain ${className}`}
    />
  );
}
