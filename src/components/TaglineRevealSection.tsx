import React, { useEffect, useRef, useState } from 'react';

export interface TaglineRevealSectionProps {
  id?: string;
}

const TAGLINE =
  'Cortes frescos preparados al momento en Salaverry. Disfruta en nuestro salón, recoge en local o pide por delivery.';
const WORDS = TAGLINE.split(' ');

export const TaglineRevealSection: React.FC<TaglineRevealSectionProps> = ({
  id = 'filosofia',
}) => {
  const blockRef = useRef<HTMLDivElement | null>(null);
  const [activeCount, setActiveCount] = useState<number>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return WORDS.length;
    }
    return 0;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      setActiveCount(WORDS.length);
      return;
    }

    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const node = blockRef.current;
      if (!node) return;

      const rect = node.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const startY = viewportHeight * 0.82;
      const endY = viewportHeight * 0.3;
      const rawProgress = (startY - rect.top) / (startY - endY);
      const clampedProgress = Math.min(1, Math.max(0, rawProgress));
      const nextCount = Math.round(clampedProgress * WORDS.length);

      setActiveCount((prev) => (prev === nextCount ? prev : nextCount));
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setActiveCount(WORDS.length);
      } else {
        updateProgress();
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    mediaQuery.addEventListener('change', onMotionPreferenceChange);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      mediaQuery.removeEventListener('change', onMotionPreferenceChange);
    };
  }, []);

  return (
    <section
      id={id}
      className="w-full scroll-mt-24 bg-[#131209] border-y border-white/10 py-20 sm:py-24 px-4 sm:px-8"
    >
      <div
        ref={blockRef}
        className="max-w-[680px] mx-auto text-left sm:text-center"
      >
        <span className="caption-3 uppercase tracking-widest text-[#E2C285] mb-4 block">
          Cocina Nikkei en Salaverry
        </span>

        <p className="heading-4 sm:heading-3 lg:heading-2 text-balance">
          {WORDS.map((word, index) => {
            const isActive = index < activeCount;
            return (
              <React.Fragment key={`${word}-${index}`}>
                <span
                  className={`transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive ? 'text-white' : 'text-white/30'
                  }`}
                >
                  {word}
                </span>
                {index < WORDS.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          })}
        </p>

        <p className="body-3 text-zinc-400 mt-6">
          Salsas artesanales, ingredientes del día y atención rápida para cualquier modalidad de servicio.
        </p>
      </div>
    </section>
  );
};
