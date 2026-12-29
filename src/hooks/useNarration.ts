import { useCallback, useEffect, useRef, useState } from 'react';
import { STORIES } from '../data/stories';
import { soundEngine } from '../audio/soundEngine';

export type NarrationStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export function useNarration() {
  const [status, setStatus] = useState<NarrationStatus>('idle');
  const [activePageIndex, setActivePageIndex] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlCacheRef = useRef<Map<string, string>>(new Map());
  const queueRef = useRef<number[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  // Duck background bedtime music softly while narration is active
  useEffect(() => {
    soundEngine.setDucked(status === 'playing' || status === 'loading');
  }, [status]);

  const stop = useCallback(() => {
    requestIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    queueRef.current = [];
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
    }
    setStatus('idle');
    setActivePageIndex(null);
    setErrorMessage(null);
  }, []);

  const fetchAudioUrl = useCallback(async (pageIndex: number, signal: AbortSignal): Promise<string> => {
    const story = STORIES[pageIndex];
    const cached = blobUrlCacheRef.current.get(story.id);
    if (cached) {
      return cached;
    }

    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageId: story.id }),
      signal,
    });

    if (!response.ok) {
      let message = 'Could not load story narration. Please try again.';
      try {
        const data = (await response.json()) as { error?: string };
        if (data?.error) message = data.error;
      } catch {
        // fallback message
      }
      throw new Error(message);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    blobUrlCacheRef.current.set(story.id, url);
    return url;
  }, []);

  const playSingle = useCallback(
    async (pageIndex: number, reqId: number) => {
      const controller = new AbortController();
      abortRef.current = controller;

      setActivePageIndex(pageIndex);
      setStatus('loading');
      setErrorMessage(null);

      try {
        const url = await fetchAudioUrl(pageIndex, controller.signal);
        if (requestIdRef.current !== reqId) return;

        if (!audioRef.current) {
          audioRef.current = new Audio();
        }
        const audio = audioRef.current;
        audio.src = url;
        audio.preload = 'auto';

        audio.onended = () => {
          if (requestIdRef.current !== reqId) return;
          const next = queueRef.current.shift();
          if (typeof next === 'number') {
            void playSingle(next, reqId);
          } else {
            setStatus('idle');
            setActivePageIndex(null);
          }
        };

        audio.onerror = () => {
          if (requestIdRef.current !== reqId) return;
          setStatus('error');
          setErrorMessage('Audio playback failed on this device. Tap Retry to try again.');
        };

        await audio.play();
        if (requestIdRef.current !== reqId) return;
        setStatus('playing');
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        if (requestIdRef.current !== reqId) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to play story narration right now.';
        setStatus('error');
        setErrorMessage(message);
      }
    },
    [fetchAudioUrl]
  );

  const playPages = useCallback(
    (pageIndices: number[]) => {
      if (pageIndices.length === 0) return;
      requestIdRef.current += 1;
      const reqId = requestIdRef.current;
      abortRef.current?.abort();

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
      }

      const [first, ...rest] = pageIndices;
      queueRef.current = rest;
      void playSingle(first, reqId);
    },
    [playSingle]
  );

  const togglePauseResume = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (status === 'playing') {
      audio.pause();
      setStatus('paused');
    } else if (status === 'paused') {
      void audio
        .play()
        .then(() => setStatus('playing'))
        .catch(() => {
          setStatus('error');
          setErrorMessage('Tap Play again to resume narration.');
        });
    }
  }, [status]);

  const dismissError = useCallback(() => {
    setStatus('idle');
    setErrorMessage(null);
    setActivePageIndex(null);
  }, []);

  useEffect(() => {
    const cache = blobUrlCacheRef.current;
    return () => {
      abortRef.current?.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
      soundEngine.setDucked(false);
    };
  }, []);

  return {
    status,
    activePageIndex,
    errorMessage,
    playPages,
    togglePauseResume,
    stop,
    dismissError,
  };
}
