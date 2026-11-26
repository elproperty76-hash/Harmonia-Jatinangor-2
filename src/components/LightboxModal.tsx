import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export function LightboxModal({
  isOpen,
  imageSrc,
  title,
  caption,
  counterText,
  onClose,
  onPrev,
  onNext,
}: {
  isOpen: boolean;
  imageSrc: string;
  title: string;
  caption?: string;
  counterText?: string;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, onPrev, onNext]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-[#0F172A]/90 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl w-full bg-white dark:bg-[#131D31] border border-transparent dark:border-slate-800 rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const diff = touchStartX.current - endX;
          if (diff > 45 && onNext) onNext();
          if (diff < -45 && onPrev) onPrev();
          touchStartX.current = null;
        }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-semibold text-[#1C2A44] dark:text-slate-100 truncate">
                {title}
              </h3>
              {counterText && (
                <span className="text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[#1C2A44] dark:text-[#F2BA36] shrink-0">
                  {counterText}
                </span>
              )}
            </div>
            {caption && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{caption}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau gambar"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative bg-slate-100 dark:bg-[#0B1120] flex items-center justify-center max-h-[82vh] overflow-auto">
          <img
            src={imageSrc}
            alt={title}
            referrerPolicy="no-referrer"
            className="max-h-[80vh] max-w-full w-auto object-contain mx-auto"
          />

          {onPrev && (
            <button
              type="button"
              onClick={onPrev}
              aria-label="Gambar sebelumnya"
              className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/90 dark:bg-slate-900/90 text-[#1C2A44] dark:text-slate-100 shadow-md hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {onNext && (
            <button
              type="button"
              onClick={onNext}
              aria-label="Gambar berikutnya"
              className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/90 dark:bg-slate-900/90 text-[#1C2A44] dark:text-slate-100 shadow-md hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
