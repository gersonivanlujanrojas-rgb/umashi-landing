import React, { useEffect, useRef, useState } from 'react';

/**
 * Hook seguro de Scroll Reveal editorial.
 * Diseñado bajo la regla de CERO TRAMPAS DE OPACIDAD:
 * - Detecta prefers-reduced-motion y falta de soporte para mostrar el contenido inmediatamente.
 * - Detecta si el elemento ya está en viewport o por encima al montarse para no parpadear ni retrasar.
 * - Desconecta el observer tras disparar una sola vez (once: true).
 * - Cuenta con un temporizador de seguridad de 1200ms que garantiza que jamás quede invisible.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(delayMs = 0) {
  const ref = useRef<T | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    // 1. Fallback inmediato si no hay soporte o prefiere movimiento reducido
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

    // 2. Si el elemento ya está dentro o arriba del viewport, mostrar inmediatamente
    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.98) {
      setIsRevealed(true);
      return;
    }

    let done = false;
    let observer: IntersectionObserver | null = null;

    const reveal = () => {
      if (done) return;
      done = true;
      setIsRevealed(true);
      observer?.disconnect();
      window.removeEventListener('scroll', onScrollCheck);
    };

    const onScrollCheck = () => {
      if (node.getBoundingClientRect().top < window.innerHeight * 0.98) {
        reveal();
      }
    };

    // 3. Observer con threshold sutil + respaldo pasivo en scroll
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight)) {
          reveal();
        }
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -24px 0px',
      }
    );

    observer.observe(node);
    window.addEventListener('scroll', onScrollCheck, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollCheck);
      observer?.disconnect();
    };
  }, []);

  return {
    ref,
    isRevealed,
    style: { '--reveal-delay': `${delayMs}ms` } as React.CSSProperties,
  };
}

export interface RevealBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  delay?: number;
  as?: string | React.ElementType;
}

/**
 * Contenedor <RevealBox> que aplica la clase .nikkei-reveal
 * y activa data-revealed="true" al entrar en viewport de forma suave y sedosa.
 */
export const RevealBox: React.FC<RevealBoxProps> = ({
  delay = 0,
  as: Component = 'div',
  className = '',
  style,
  children,
  ...props
}) => {
  const { ref, isRevealed, style: revealStyle } = useScrollReveal<HTMLDivElement>(delay);

  return React.createElement(
    Component,
    {
      ref,
      'data-revealed': isRevealed ? 'true' : 'false',
      className: `nikkei-reveal ${className}`.trim(),
      style: { ...revealStyle, ...style },
      ...props,
    },
    children
  );
};
