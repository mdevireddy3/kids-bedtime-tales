import { Music2, Volume2, VolumeX, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface AudioPopoverProps {
  isOpen: boolean;
  sfxEnabled: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
  onChangeMusicVolume: (volume: number) => void;
  onClose: () => void;
}

export function AudioPopover({
  isOpen,
  sfxEnabled,
  musicEnabled,
  musicVolume,
  onToggleSfx,
  onToggleMusic,
  onChangeMusicVolume,
  onClose,
}: AudioPopoverProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-end bg-[#3a1827]/20 pt-14 pr-3 backdrop-blur-[2px] sm:pr-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Audio settings"
    >
      <div
        className="modal-enter w-[min(320px,calc(100vw-24px))] rounded-2xl border border-hairline bg-white/95 p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-ink">
            Storybook Audio
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close audio settings"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-candy-pink-soft hover:text-candy-pink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Page-Turn Sound Effects Toggle */}
        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-soft px-3.5 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                sfxEnabled
                  ? 'bg-candy-pink text-white'
                  : 'bg-white text-ink-muted'
              }`}
            >
              {sfxEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">Page-Turn Sound</p>
              <p className="text-[11px] text-ink-muted">
                Paper rustle on swipe &amp; tap
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={sfxEnabled}
            onClick={() => {
              const next = !sfxEnabled;
              onToggleSfx();
              if (next) {
                soundEngine.playPageTurn(1, 0.9);
              }
            }}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${
              sfxEnabled ? 'bg-candy-pink' : 'bg-[#e5d2da]'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ${
                sfxEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Background Bedtime Music Toggle */}
        <div className="mt-2.5 rounded-xl bg-candy-teal-soft/55 px-3.5 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  musicEnabled
                    ? 'bg-candy-teal text-white'
                    : 'bg-white text-ink-muted'
                }`}
              >
                <Music2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">Bedtime Music</p>
                <p className="text-[11px] text-ink-muted">
                  Soft lullaby · lowers while reading
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={musicEnabled}
              onClick={onToggleMusic}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${
                musicEnabled ? 'bg-candy-teal' : 'bg-[#cfe3e6]'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ${
                  musicEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {musicEnabled && (
            <div className="mt-3 flex items-center gap-3 pt-1">
              <span className="text-[11px] font-medium text-ink-muted">Soft</span>
              <input
                type="range"
                min={0.12}
                max={0.75}
                step={0.03}
                value={musicVolume}
                onChange={(e) => onChangeMusicVolume(Number(e.target.value))}
                aria-label="Bedtime music volume"
                className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white accent-candy-teal"
              />
              <span className="w-8 text-right text-[11px] font-medium tabular-nums text-ink-muted">
                {Math.round((musicVolume / 0.75) * 100)}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
