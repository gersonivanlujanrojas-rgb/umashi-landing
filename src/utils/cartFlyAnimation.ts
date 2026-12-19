/**
 * Micro-interacción GPU de vuelo al carrito (sin librerías externas).
 * Lanza un punto dorado/carmesí desde el botón pulsado hasta el ícono del carrito visible.
 */
export function launchCartFlyDot(sourceEl: HTMLElement | null): void {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    !sourceEl ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const mobileTarget = document.querySelector<HTMLElement>('[data-cart-target="mobile"]');
  const mobileRect = mobileTarget?.getBoundingClientRect();
  const isMobileVisible = Boolean(
    mobileTarget && mobileRect && mobileRect.width > 0 && mobileRect.height > 0
  );

  const targetEl = isMobileVisible
    ? mobileTarget
    : document.querySelector<HTMLElement>('[data-cart-target="header"]');

  if (!targetEl) return;

  const targetRect = targetEl.getBoundingClientRect();
  if (targetRect.width <= 0 || targetRect.height <= 0) return;

  const sourceRect = sourceEl.getBoundingClientRect();
  const startX = sourceRect.left + sourceRect.width / 2;
  const startY = sourceRect.top + sourceRect.height / 2;
  const endX = targetRect.left + targetRect.width / 2;
  const endY = targetRect.top + targetRect.height / 2;
  const dx = endX - startX;
  const dy = endY - startY;

  const dot = document.createElement('div');
  dot.className = 'nikkei-fly-dot';
  dot.setAttribute('aria-hidden', 'true');
  dot.style.left = `${startX - 6}px`;
  dot.style.top = `${startY - 6}px`;
  dot.style.opacity = '1';
  dot.style.transform = 'translate3d(0, 0, 0) scale(1)';

  document.body.appendChild(dot);

  // Fuerza lectura de layout para asegurar transición GPU limpia
  void dot.offsetWidth;

  window.requestAnimationFrame(() => {
    dot.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.45)`;
    dot.style.opacity = '0.15';
  });

  window.setTimeout(() => {
    dot.remove();
  }, 460);
}
