import React, { useEffect, useRef, useState } from 'react';

/**
 * Hook seguro de Scroll Reveal editorial (B7).
 * - Usa exclusivamente IntersectionObserver (sin listeners de scroll).
 * - Detecta prefers-reduced-motion y falta de soporte para mostrar inmediatamente.
 * - Detecta si el elemento ya está en viewport o por encima al montarse.
 * - Desconecta el observer tras revelar una vez (once).
 * - Temporizador de seguridad de 1500ms para garantizar que nunca quede invisible.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(delayMs = 0) {
  const ref = useRef<T | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsRevealed(true);
      return;
    }

    const node = ref.current;
    if (!node) {
      setIsRevealed(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.98) {
      setIsRevealed(true);
      return;
    }

    let done = false;
    let observer: IntersectionObserver | null = null;
    let safetyTimerId: number | null = null;

    const reveal = () => {
      if (done) return;
      done = true;
      if (safetyTimerId !== null) {
        window.clearTimeout(safetyTimerId);
        safetyTimerId = null;
      }
      setIsRevealed(true);
      observer?.disconnect();
    };

    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight)) {
          reveal();
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    observer.observe(node);
    safetyTimerId = window.setTimeout(reveal, 1500);

    return () => {
      if (safetyTimerId !== null) {
        window.clearTimeout(safetyTimerId);
      }
      observer?.disconnect();
    };
  }, []);

  return {
    ref,
    isRevealed,
    style: { '--reveal-delay': `${delayMs}ms` } as React.CSSProperties,
  };
}

export type RevealVariant = 'up' | 'left' | 'right' | 'scale';

const REVEAL_VARIANT_CLASSES: Record<RevealVariant, string> = {
  up: 'nikkei-reveal',
  left: 'nikkei-reveal-left',
  right: 'nikkei-reveal-right',
  scale: 'nikkei-reveal-scale',
};

export interface RevealBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  delay?: number;
  variant?: RevealVariant;
  as?: string | React.ElementType;
}

/**
 * Contenedor <RevealBox> que aplica la clase direccional .nikkei-reveal*
 * y activa data-revealed="true" al entrar en viewport.
 */
export const RevealBox: React.FC<RevealBoxProps> = ({
  delay = 0,
  variant = 'up',
  as: Component = 'div',
  className = '',
  style,
  children,
  ...props
}) => {
  const { ref, isRevealed, style: revealStyle } = useScrollReveal<HTMLDivElement>(delay);
  const revealClass = REVEAL_VARIANT_CLASSES[variant] ?? 'nikkei-reveal';

  return React.createElement(
    Component,
    {
      ref,
      'data-revealed': isRevealed ? 'true' : 'false',
      className: `${revealClass} ${className}`.trim(),
      style: { ...revealStyle, ...style },
      ...props,
    },
    children
  );
};
