import { useEffect, useState } from 'react';

function getIsSpreadMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(min-width: 900px) and (orientation: landscape)').matches
  );
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useViewportMode() {
  const [isSpreadMode, setIsSpreadMode] = useState<boolean>(getIsSpreadMode);
  const [reducedMotion, setReducedMotion] = useState<boolean>(getPrefersReducedMotion);

  useEffect(() => {
    const spreadMq = window.matchMedia('(min-width: 900px) and (orientation: landscape)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const onSpreadChange = (e: MediaQueryListEvent) => setIsSpreadMode(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);

    setIsSpreadMode(spreadMq.matches);
    setReducedMotion(motionMq.matches);

    spreadMq.addEventListener('change', onSpreadChange);
    motionMq.addEventListener('change', onMotionChange);

    return () => {
      spreadMq.removeEventListener('change', onSpreadChange);
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  return { isSpreadMode, reducedMotion };
}
