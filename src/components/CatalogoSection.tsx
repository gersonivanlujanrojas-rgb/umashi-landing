import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  MagnifyingGlass,
  X,
  ShareNetwork,
  Plus,
  Minus,
  Check,
  Sliders,
  ForkKnife,
  ClockCounterClockwise,
  SquaresFour,
  ListBullets,
} from '@phosphor-icons/react';
import type { Producto } from '../types/landing';
import type { LastConfirmedOrder } from './cartaTypes';
import {
  getProductoImagen,
  isDefaultProductImage,
  UMASHI_IMAGES,
} from '../data/umashiImagenes';
import { RevealBox } from '../hooks/useScrollReveal';
import { launchCartFlyDot } from '../utils/cartFlyAnimation';
import {
  getChoiceGroups,
  formatProductoDescripcion,
  getBeverageTempRequirement,
} from './cartaUtils';

const INITIAL_VISIBLE_COUNT = 6;
const LOAD_MORE_STEP = 9;

export interface CatalogoSectionProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filterPills: { id: string; label: string; matchCategorias: string[] }[];
  activeCategory: string;
  onSelectCategory: (catId: string) => void;
  productosCarta: Producto[];
  productosFiltrados: Producto[];
  cantidadesPorProducto: Map<number, number>;
  highlightedProductId?: number | null;
  onProductAction: (prod: Producto) => void;
  onAdjustDirectProductQty: (prod: Producto, delta: number) => void;
  onShareProduct: (prod: Producto) => void;
  lastOrder?: LastConfirmedOrder | null;
  onRepeatLastOrder?: () => void;
  onDismissLastOrder?: () => void;
}

function cleanDescriptionCopy(text: string): string {
  return text.replace(/\s+[—–-]+\s+/g, ', ').trim();
}

type IndicatorRect = {
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
};

const EMPTY_INDICATOR: IndicatorRect = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  visible: false,
};

export const CatalogoSection: React.FC<CatalogoSectionProps> = ({
  searchQuery,
  onSearchChange,
  filterPills,
  activeCategory,
  onSelectCategory,
  productosCarta,
  productosFiltrados,
  cantidadesPorProducto,
  highlightedProductId,
  onProductAction,
  onAdjustDirectProductQty,
  onShareProduct,
  lastOrder,
  onRepeatLastOrder,
  onDismissLastOrder,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopNavRef = useRef<HTMLDivElement | null>(null);
  const mobileNavRef = useRef<HTMLDivElement | null>(null);
  const desktopBtnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const mobileBtnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [viewMode, setViewMode] = useState<'cards' | 'list'>(() => {
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        const saved = sessionStorage.getItem('umashi_catalogo_view_mode');
        if (saved === 'list' || saved === 'cards') return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'cards';
  });
  const [desktopIndicator, setDesktopIndicator] = useState<IndicatorRect>(EMPTY_INDICATOR);
  const [mobileIndicator, setMobileIndicator] = useState<IndicatorRect>(EMPTY_INDICATOR);
  const [justAddedId, setJustAddedId] = useState<number | null>(null);
  const justAddedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        sessionStorage.setItem('umashi_catalogo_view_mode', viewMode);
      }
    } catch {
      // ignore storage errors
    }
  }, [viewMode]);

  useEffect(() => {
    return () => {
      if (justAddedTimerRef.current !== null) {
        window.clearTimeout(justAddedTimerRef.current);
      }
    };
  }, []);

  const triggerJustAdded = useCallback((pid: number) => {
    if (justAddedTimerRef.current !== null) {
      window.clearTimeout(justAddedTimerRef.current);
    }
    setJustAddedId(pid);
    justAddedTimerRef.current = window.setTimeout(() => {
      setJustAddedId(null);
      justAddedTimerRef.current = null;
    }, 550);
  }, []);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, [activeCategory, searchQuery]);

  useEffect(() => {
    if (!highlightedProductId) return;
    const idx = productosFiltrados.findIndex(
      (p) => Number(p.id) === highlightedProductId
    );
    if (idx >= INITIAL_VISIBLE_COUNT) {
      setVisibleCount((prev) => Math.max(prev, idx + 1));
    }
  }, [highlightedProductId, productosFiltrados]);

  const pillCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const pill of filterPills) {
      if (pill.id === 'TODOS') {
        counts.set(pill.id, productosCarta.length);
      } else {
        counts.set(
          pill.id,
          productosCarta.filter((p) =>
            pill.matchCategorias.includes((p.categoria || '').toUpperCase())
          ).length
        );
      }
    }
    return counts;
  }, [filterPills, productosCarta]);

  const isSearching = Boolean(searchQuery.trim());

  const updateIndicators = useCallback(() => {
    if (isSearching) {
      setDesktopIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      setMobileIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const dBtn = desktopBtnRefs.current.get(activeCategory);
    if (dBtn && dBtn.offsetWidth > 0 && dBtn.offsetHeight > 0) {
      setDesktopIndicator({
        x: dBtn.offsetLeft,
        y: dBtn.offsetTop,
        width: dBtn.offsetWidth,
        height: dBtn.offsetHeight,
        visible: true,
      });
    } else {
      setDesktopIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    }

    const mBtn = mobileBtnRefs.current.get(activeCategory);
    if (mBtn && mBtn.offsetWidth > 0 && mBtn.offsetHeight > 0) {
      setMobileIndicator({
        x: mBtn.offsetLeft,
        y: mBtn.offsetTop,
        width: mBtn.offsetWidth,
        height: mBtn.offsetHeight,
        visible: true,
      });
    } else {
      setMobileIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    }
  }, [activeCategory, isSearching]);

  useLayoutEffect(() => {
    let cancelled = false;
    updateIndicators();
    if (typeof window === 'undefined') return;

    window.addEventListener('resize', updateIndicators);
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateIndicators);
      if (desktopNavRef.current) observer.observe(desktopNavRef.current);
      if (mobileNavRef.current) observer.observe(mobileNavRef.current);
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) updateIndicators();
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('resize', updateIndicators);
      observer?.disconnect();
    };
  }, [updateIndicators, filterPills]);

  const handleCategoryClick = (catId: string) => {
    onSelectCategory(catId);
    if (typeof window !== 'undefined') {
      const mBtn = mobileBtnRefs.current.get(catId);
      const mobileNav = mobileNavRef.current;
      if (mBtn && mobileNav && mBtn.offsetWidth > 0) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const targetLeft = Math.max(
          0,
          mBtn.offsetLeft - (mobileNav.clientWidth - mBtn.offsetWidth) / 2
        );
        mobileNav.scrollTo({
          left: targetLeft,
          behavior: reduced ? 'auto' : 'smooth',
        });
      }
      if (sectionRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        if (rect.top < 80) {
          const sectionTop = rect.top + window.scrollY;
          window.scrollTo({
            top: Math.max(0, sectionTop - 88),
            behavior: 'smooth',
          });
        }
      }
    }
  };

  const activeLabel =
    filterPills.find((p) => p.id === activeCategory)?.label || 'Nuestra carta';
  const productosVisibles = useMemo(
    () => productosFiltrados.slice(0, visibleCount),
    [productosFiltrados, visibleCount]
  );

  return (
    <section
      ref={sectionRef}
      id="catalogo-carta"
      className="nikkei-paper-surface w-full scroll-mt-16 text-[#111111]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-20">
        {/* Cabecera tipo carta impresa */}
        <RevealBox className="pb-6 mb-7 border-b border-black/12 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div>
            <h2 className="font-display heading-3 sm:heading-2 text-[#111111]">
              Nuestra carta
            </h2>
            <p className="body-6 sm:body-3 text-[#524E47] mt-1.5">
              Makis, alitas en salsas de la casa, barcos y combos hechos al momento.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Buscador editorial */}
            <div className="relative w-full sm:min-w-[290px]">
              <MagnifyingGlass
                size={18}
                weight="bold"
                className="text-[#524E47] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar maki, alitas, barcos, combos..."
                className="editorial-search-input w-full pl-7 pr-8 py-2.5 bg-transparent border-0 border-b-2 border-black/20 focus:border-[#E51B1B] focus:outline-none text-[#111111] placeholder:text-[#78716C] body-6 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-[#524E47] hover:text-[#111111] flex items-center justify-center active:scale-[0.98] transition-colors duration-300 cursor-pointer p-1"
                  aria-label="Limpiar búsqueda"
                >
                  <X size={16} weight="bold" />
                </button>
              )}
            </div>
          </div>
        </RevealBox>

        {/* Franja 1 toque: Repetir último pedido (sin cuentas) */}
        {lastOrder && (
          <div className="bg-[#FAF7F2] border border-black/12 rounded-xl px-4 py-3 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#E51B1B]/10 text-[#E51B1B] flex items-center justify-center shrink-0">
                <ClockCounterClockwise size={18} weight="bold" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-[#111111]">
                  ¿Repetir tu último pedido?
                </p>
                <p className="text-xs text-[#524E47] truncate">
                  {lastOrder.summary} ·{' '}
                  <span className="font-mono-ui font-semibold text-[#111111]">
                    S/ {Number(lastOrder.subtotal).toFixed(2)}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => onRepeatLastOrder?.()}
                className="rounded-full bg-[#111111] hover:bg-[#E51B1B] text-white text-xs font-semibold px-4 py-2 transition-colors duration-200 active:scale-[0.97] cursor-pointer"
              >
                Repetir pedido
              </button>
              <button
                type="button"
                onClick={() => onDismissLastOrder?.()}
                aria-label="Ocultar último pedido"
                className="w-8 h-8 rounded-full text-[#524E47] hover:text-[#111111] hover:bg-black/5 flex items-center justify-center transition-colors duration-200 cursor-pointer"
              >
                <X size={15} weight="bold" />
              </button>
            </div>
          </div>
        )}

        {/* Desktop (md+): Wrap limpio visible de un vistazo */}
        <div ref={desktopNavRef} className="hidden md:flex flex-wrap gap-2 relative mb-7">
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 rounded-full pointer-events-none bg-[#111111] transition-[transform,width,height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{
              width: `${desktopIndicator.width}px`,
              height: `${desktopIndicator.height}px`,
              transform: `translate3d(${desktopIndicator.x}px, ${desktopIndicator.y}px, 0)`,
              opacity: desktopIndicator.visible ? 1 : 0,
            }}
          />
          {filterPills.map((pill) => {
            const isSelected = !isSearching && activeCategory === pill.id;
            const count = pillCounts.get(pill.id) ?? 0;
            return (
              <button
                key={pill.id}
                ref={(el) => {
                  if (el) desktopBtnRefs.current.set(pill.id, el);
                  else desktopBtnRefs.current.delete(pill.id);
                }}
                type="button"
                onClick={() => handleCategoryClick(pill.id)}
                className={`relative z-10 px-4 py-2 rounded-full button-xsm inline-flex items-center gap-2 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer border ${
                  isSelected
                    ? desktopIndicator.visible
                      ? 'bg-transparent text-white border-transparent'
                      : 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-black/[0.04] border-black/12 text-[#111111] hover:border-black/35'
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`font-mono-ui caption-3 ${
                    isSelected ? 'text-[#F4EFE6]/80' : 'text-[#524E47]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Móvil (< md): Barra sticky fija justo debajo del header al recorrer la carta */}
        <div className="md:hidden sticky top-[68px] sm:top-20 z-20 -mx-4 px-4 py-2.5 mb-5 bg-[#F2ECE0]/95 backdrop-blur-md border-b border-black/10">
          <div
            ref={mobileNavRef}
            className="relative w-full overflow-x-auto hide-scrollbar flex gap-2 snap-x snap-mandatory"
          >
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 rounded-full pointer-events-none bg-[#111111] transition-[transform,width,height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{
                width: `${mobileIndicator.width}px`,
                height: `${mobileIndicator.height}px`,
                transform: `translate3d(${mobileIndicator.x}px, ${mobileIndicator.y}px, 0)`,
                opacity: mobileIndicator.visible ? 1 : 0,
              }}
            />
            {filterPills.map((pill) => {
              const isSelected = !isSearching && activeCategory === pill.id;
              const count = pillCounts.get(pill.id) ?? 0;
              return (
                <button
                  key={pill.id}
                  ref={(el) => {
                    if (el) mobileBtnRefs.current.set(pill.id, el);
                    else mobileBtnRefs.current.delete(pill.id);
                  }}
                  type="button"
                  onClick={() => handleCategoryClick(pill.id)}
                  className={`relative z-10 shrink-0 snap-start px-3.5 py-2 rounded-full button-xsm inline-flex items-center gap-1.5 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer border ${
                    isSelected
                      ? mobileIndicator.visible
                        ? 'bg-transparent text-white border-transparent'
                        : 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-black/[0.04] border-black/12 text-[#111111] hover:border-black/35'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span
                    className={`font-mono-ui caption-3 ${
                      isSelected ? 'text-[#F4EFE6]/80' : 'text-[#524E47]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid / Lista rápida de Productos con Estabilidad Visual */}
        <div className="w-full min-w-0 min-h-[340px]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <p className="caption-2 text-[#524E47] font-mono-ui">
              {isSearching
                ? `Resultados en toda la carta · ${productosFiltrados.length} platos`
                : `${activeLabel} · Mostrando ${productosVisibles.length} de ${productosFiltrados.length} platos`}
            </p>

            <div
              role="group"
              aria-label="Modo de vista de la carta"
              className="bg-black/[0.05] border border-black/12 rounded-full p-0.5 inline-flex items-center gap-0.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-pressed={viewMode === 'cards'}
                className={`px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-200 cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-[#111111] text-white'
                    : 'text-[#524E47] hover:text-[#111111]'
                }`}
              >
                <SquaresFour size={14} weight={viewMode === 'cards' ? 'fill' : 'regular'} />
                <span>Con fotos</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-pressed={viewMode === 'list'}
                className={`px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-200 cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#111111] text-white'
                    : 'text-[#524E47] hover:text-[#111111]'
                }`}
              >
                <ListBullets size={14} weight={viewMode === 'list' ? 'bold' : 'regular'} />
                <span>Lista rápida</span>
              </button>
            </div>
          </div>

          {productosFiltrados.length === 0 ? (
            <div className="rounded-xl bg-[#FAF7F2] border border-black/12 p-10 sm:p-12 text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-lg bg-[#EAE2D3] border border-black/12 flex items-center justify-center text-[#E51B1B] mb-4">
                <ForkKnife size={28} weight="duotone" />
              </div>
              <p className="heading-6 text-[#111111]">
                No encontramos platos con ese nombre
              </p>
              <p className="body-6 text-[#524E47] mt-2 max-w-md">
                Prueba buscando otro término o regresa a explorar toda nuestra carta nikkei.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  handleCategoryClick('TODOS');
                }}
                className="mt-6 px-6 py-2.5 rounded-lg bg-[#E51B1B] hover:bg-[#C41414] text-white button-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
              >
                Ver toda la carta
              </button>
            </div>
          ) : viewMode === 'list' ? (
            <>
              <div className="bg-[#FAF7F2] border border-black/12 rounded-xl divide-y divide-black/10 overflow-hidden">
                {productosVisibles.map((producto, idx) => {
                  const pid = Number(producto.id);
                  const choiceGroups = getChoiceGroups(producto);
                  const tieneEleccion = choiceGroups.length > 0;
                  const requiereTempBebida = getBeverageTempRequirement(
                    producto,
                    productosCarta
                  ).required;
                  const requierePersonalizar = tieneEleccion || requiereTempBebida;
                  const qtyEnCarrito = cantidadesPorProducto.get(pid) || 0;
                  const isJustAdded = justAddedId === pid && qtyEnCarrito > 0;
                  const resumenReal = cleanDescriptionCopy(formatProductoDescripcion(producto));
                  const catUpper = (producto.categoria || '').toUpperCase();
                  const badgeCorner =
                    catUpper === 'MAKIS'
                      ? '10 pcs'
                      : catUpper === 'COMBIMAKIS'
                      ? '5+5 cortes'
                      : producto.nombre.match(/(\d+\s*Cortes|\d+\s*Alitas)/i)?.[0] || null;
                  const isHighlighted = highlightedProductId === pid;
                  const isBarco = producto.nombre.toLowerCase().includes('barco');

                  return (
                    <div
                      key={`list-${activeCategory}-${isSearching ? 'search' : 'cat'}-${producto.id}`}
                      data-product-id={producto.id}
                      style={{ '--card-delay': `${Math.min(idx * 35, 220)}ms` } as React.CSSProperties}
                      className={`nikkei-card-cascade px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3 transition-colors ${
                        isHighlighted
                          ? 'bg-[#E51B1B]/[0.06]'
                          : 'hover:bg-black/[0.025]'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2 min-w-0">
                          <h3 className="font-semibold text-sm sm:text-base text-[#111111] truncate">
                            {producto.nombre}
                          </h3>
                          {qtyEnCarrito > 0 && (
                            <span
                              key={qtyEnCarrito}
                              className="nikkei-qty-pop px-1.5 py-0.5 text-[10px] leading-none rounded-md bg-[#E51B1B] text-white font-mono-ui font-semibold shrink-0"
                            >
                              {qtyEnCarrito}×
                            </span>
                          )}
                          {badgeCorner && (
                            <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] leading-none rounded-md bg-black/[0.06] text-[#524E47] font-mono-ui shrink-0">
                              {badgeCorner}
                            </span>
                          )}
                          <span
                            aria-hidden="true"
                            className="hidden sm:block flex-1 border-b border-dotted border-black/25 mx-2 translate-y-[-4px]"
                          />
                          <span className="font-mono-ui font-semibold text-sm sm:text-base text-[#111111] shrink-0">
                            S/ {Number(producto.precio).toFixed(2)}
                          </span>
                        </div>

                        {resumenReal.trim().toUpperCase() !== (producto.categoria || '').trim().toUpperCase() && (
                          <p className="text-xs text-[#524E47] line-clamp-1 mt-0.5">
                            {resumenReal}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 flex items-center gap-1.5">
                        {requierePersonalizar ? (
                          <button
                            type="button"
                            onClick={() => onProductAction(producto)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#E51B1B] hover:bg-[#C41414] text-white button-xsm flex items-center gap-1 hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(229,27,27,0.28)] active:scale-[0.96] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                          >
                            {isBarco ? <Sliders size={13} weight="bold" /> : <Plus size={13} weight="bold" />}
                            <span>{isBarco ? 'Armar' : 'Elegir'}</span>
                          </button>
                        ) : qtyEnCarrito > 0 && !isJustAdded ? (
                          <div className="flex items-center bg-[#111111] border border-[#111111] rounded-lg p-0.5">
                            <button
                              type="button"
                              onClick={() => onAdjustDirectProductQty(producto, -1)}
                              aria-label={`Disminuir ${producto.nombre}`}
                              className="w-7 h-7 rounded-md flex items-center justify-center bg-[#272727] text-white hover:bg-[#3A3A3A] active:scale-[0.96] transition-colors duration-300 cursor-pointer"
                            >
                              <Minus size={12} weight="bold" />
                            </button>
                            <span className="w-6 text-center font-mono-ui caption-3 text-[#F4EFE6] font-semibold">
                              {qtyEnCarrito}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                launchCartFlyDot(e.currentTarget);
                                onAdjustDirectProductQty(producto, 1);
                              }}
                              aria-label={`Aumentar ${producto.nombre}`}
                              className="w-7 h-7 rounded-md flex items-center justify-center bg-[#E51B1B] hover:bg-[#C41414] text-white active:scale-[0.96] transition-colors duration-300 cursor-pointer"
                            >
                              <Plus size={12} weight="bold" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              launchCartFlyDot(e.currentTarget);
                              triggerJustAdded(pid);
                              onProductAction(producto);
                            }}
                            className={`px-3.5 py-1.5 rounded-lg text-white button-xsm flex items-center gap-1 hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(229,27,27,0.28)] active:scale-[0.96] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                              isJustAdded
                                ? 'bg-emerald-700 hover:bg-emerald-800'
                                : 'bg-[#E51B1B] hover:bg-[#C41414]'
                            }`}
                          >
                            {isJustAdded ? (
                              <>
                                <Check size={12} weight="bold" />
                                <span>Listo</span>
                              </>
                            ) : (
                              <>
                                <Plus size={12} weight="bold" />
                                <span>Agregar</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {productosFiltrados.length > visibleCount ? (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                    className="rounded-lg bg-transparent hover:bg-[#111111] border border-black/25 hover:border-[#111111] px-6 py-3 button-sm text-[#111111] hover:text-white active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                  >
                    Ver más platos ({productosFiltrados.length - visibleCount} restantes)
                  </button>
                </div>
              ) : productosFiltrados.length > INITIAL_VISIBLE_COUNT ? (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount(INITIAL_VISIBLE_COUNT)}
                    className="rounded-lg bg-transparent hover:bg-black/[0.05] border border-black/15 px-5 py-2.5 caption-1 text-[#524E47] hover:text-[#111111] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                  >
                    Mostrar menos
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8 w-full min-w-0">
                {productosVisibles.map((producto, idx) => {
                  const pid = Number(producto.id);
                  const choiceGroups = getChoiceGroups(producto);
                  const tieneEleccion = choiceGroups.length > 0;
                  const requiereTempBebida = getBeverageTempRequirement(
                    producto,
                    productosCarta
                  ).required;
                  const requierePersonalizar = tieneEleccion || requiereTempBebida;
                  const qtyEnCarrito = cantidadesPorProducto.get(pid) || 0;
                  const isJustAdded = justAddedId === pid && qtyEnCarrito > 0;
                  const resumenReal = cleanDescriptionCopy(formatProductoDescripcion(producto));
                  const imgSrc = getProductoImagen(producto);
                  const isDefaultImg = isDefaultProductImage(imgSrc);
                  const catUpper = (producto.categoria || '').toUpperCase();
                  const badgeCorner =
                    catUpper === 'MAKIS'
                      ? '10 pcs'
                      : catUpper === 'COMBIMAKIS'
                      ? '5+5 cortes'
                      : producto.nombre.match(/(\d+\s*Cortes|\d+\s*Alitas)/i)?.[0] || null;
                  const isHighlighted = highlightedProductId === pid;

                  return (
                    <article
                      key={`${activeCategory}-${isSearching ? 'search' : 'cat'}-${producto.id}`}
                      data-product-id={producto.id}
                      style={{ '--card-delay': `${Math.min(idx * 45, 270)}ms` } as React.CSSProperties}
                      className={`nikkei-card-cascade w-full min-w-0 overflow-hidden rounded-xl bg-[#FAF7F2] border flex flex-col justify-between p-4 sm:p-0 transition-[transform,translate,opacity,background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-black/30 hover:shadow-[0_12px_28px_rgba(17,17,17,0.08)] ${
                        isHighlighted
                          ? 'border-[#111111] ring-2 ring-[#E51B1B]'
                          : qtyEnCarrito > 0
                          ? 'border-[#E51B1B] ring-1 ring-[#E51B1B]/20'
                          : 'border-black/12'
                      }`}
                    >
                      {/* Móvil (< sm): Fila superior (miniatura + título/descripción) / Tablet y Desktop (sm+): Foto a sangre arriba */}
                      <div className="flex sm:flex-col gap-3 sm:gap-0 items-start sm:items-stretch sm:flex-1">
                        {/* Foto del plato */}
                        <div
                          onClick={() => onProductAction(producto)}
                          className={`w-20 h-20 rounded-lg sm:rounded-none sm:w-full sm:h-auto sm:aspect-[4/3] shrink-0 overflow-hidden relative cursor-pointer group ${
                            isDefaultImg ? 'bg-[#E51B1B]' : 'bg-[#111111]'
                          }`}
                        >
                          <div className="w-full h-full nikkei-scroll-img-reveal">
                            <img
                              className={`w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                isDefaultImg
                                  ? 'object-contain group-hover:scale-[1.03]'
                                  : 'object-cover group-hover:scale-[1.04]'
                              }`}
                              src={imgSrc}
                              alt={producto.nombre}
                              loading="lazy"
                              onError={(e) => {
                                if (e.currentTarget.src.endsWith(UMASHI_IMAGES.productoDefault)) return;
                                e.currentTarget.src = UMASHI_IMAGES.productoDefault;
                                e.currentTarget.style.objectFit = 'contain';
                                e.currentTarget.style.backgroundColor = '#E51B1B';
                              }}
                            />
                          </div>

                          {badgeCorner && (
                            <span className="absolute bottom-1 right-1 sm:bottom-2 sm:right-2 px-1.5 py-0.5 sm:px-2 text-[10px] leading-none sm:text-xs rounded-md bg-[#0D0D0D]/90 text-[#F4EFE6] font-mono-ui">
                              {badgeCorner}
                            </span>
                          )}
                          {qtyEnCarrito > 0 && (
                            <span
                              key={qtyEnCarrito}
                              className="nikkei-qty-pop absolute top-1 left-1 sm:top-2 sm:left-2 px-1.5 py-0.5 sm:px-2 text-[10px] leading-none sm:text-xs rounded-md bg-[#E51B1B] text-white font-mono-ui font-semibold"
                            >
                              {qtyEnCarrito}×
                            </span>
                          )}
                        </div>

                        {/* Título y descripción */}
                        <div className="flex flex-col flex-1 min-w-0 sm:p-4 sm:pb-2">
                          <div className="flex items-start justify-between gap-1.5">
                            <h3 className="title-4 sm:title-3 font-semibold text-[#111111] line-clamp-2 break-words">
                              {producto.nombre}
                            </h3>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onShareProduct(producto);
                              }}
                              aria-label={`Compartir ${producto.nombre}`}
                              className="hidden sm:inline-flex text-[#524E47] hover:text-[#111111] p-1.5 -mr-1 rounded-lg hover:bg-black/5 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer shrink-0"
                            >
                              <ShareNetwork size={16} weight="bold" />
                            </button>
                          </div>

                          {resumenReal.trim().toUpperCase() !== (producto.categoria || '').trim().toUpperCase() && (
                            <p className="caption-5 sm:caption-2 text-[#524E47] mt-1 line-clamp-2">
                              {resumenReal}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Fila inferior solo móvil (< sm): Precio + Compartir + Acción */}
                      <div className="sm:hidden mt-3 pt-2.5 border-t border-black/10 flex items-center justify-between gap-2">
                        <span className="font-mono-ui title-4 font-semibold text-[#111111]">
                          S/ {Number(producto.precio).toFixed(2)}
                        </span>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onShareProduct(producto);
                            }}
                            aria-label={`Compartir ${producto.nombre}`}
                            className="text-[#524E47] hover:text-[#111111] p-1.5 rounded-lg bg-black/[0.04] hover:bg-black/[0.08] border border-black/12 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer shrink-0"
                          >
                            <ShareNetwork size={15} weight="bold" />
                          </button>

                          {requierePersonalizar ? (
                            <button
                              type="button"
                              onClick={() => onProductAction(producto)}
                              className="px-3 py-1.5 rounded-lg bg-[#E51B1B] hover:bg-[#C41414] text-white button-xsm flex items-center gap-1 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(229,27,27,0.28)] active:scale-[0.96] cursor-pointer"
                            >
                              <span>{producto.nombre.toLowerCase().includes('barco') ? 'Armar' : 'Elegir'}</span>
                            </button>
                          ) : qtyEnCarrito > 0 && !isJustAdded ? (
                            <div className="flex items-center bg-[#111111] border border-[#111111] rounded-lg p-0.5">
                              <button
                                type="button"
                                onClick={() => onAdjustDirectProductQty(producto, -1)}
                                aria-label={`Disminuir ${producto.nombre}`}
                                className="w-7 h-7 rounded-md flex items-center justify-center bg-[#272727] text-white hover:bg-[#3A3A3A] active:scale-[0.96] transition-colors duration-300 cursor-pointer"
                              >
                                <Minus size={12} weight="bold" />
                              </button>
                              <span className="w-6 text-center font-mono-ui caption-3 text-[#F4EFE6] font-semibold">
                                {qtyEnCarrito}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  launchCartFlyDot(e.currentTarget);
                                  onAdjustDirectProductQty(producto, 1);
                                }}
                                aria-label={`Aumentar ${producto.nombre}`}
                                className="w-7 h-7 rounded-md flex items-center justify-center bg-[#E51B1B] hover:bg-[#C41414] text-white active:scale-[0.96] transition-colors duration-300 cursor-pointer"
                              >
                                <Plus size={12} weight="bold" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                launchCartFlyDot(e.currentTarget);
                                triggerJustAdded(pid);
                                onProductAction(producto);
                              }}
                              className={`px-3 py-1.5 rounded-lg text-white button-xsm flex items-center gap-1 hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(229,27,27,0.28)] active:scale-[0.96] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                                isJustAdded
                                  ? 'bg-emerald-700 hover:bg-emerald-800'
                                  : 'bg-[#E51B1B] hover:bg-[#C41414]'
                              }`}
                            >
                              {isJustAdded ? (
                                <>
                                  <Check size={12} weight="bold" />
                                  <span>Listo</span>
                                </>
                              ) : (
                                <>
                                  <Plus size={12} weight="bold" />
                                  <span>Agregar</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* En Tablet y Desktop (sm+): Fila Precio + Botón ancho rojo oficial */}
                      <div className="hidden sm:flex flex-col gap-3 px-4 pb-4 pt-2 mt-auto">
                        <div className="flex items-center justify-between gap-2 border-t border-black/10 pt-3">
                          <span className="caption-4 uppercase tracking-wider text-[#524E47]">
                            {producto.categoria}
                          </span>
                          <span className="font-mono-ui title-2 font-semibold text-[#111111]">
                            S/ {Number(producto.precio).toFixed(2)}
                          </span>
                        </div>

                        {requierePersonalizar ? (
                          <button
                            type="button"
                            onClick={() => onProductAction(producto)}
                            className="w-full py-2.5 rounded-lg bg-[#E51B1B] hover:bg-[#C41414] text-white button-sm flex items-center justify-center gap-1.5 hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(229,27,27,0.28)] active:scale-[0.96] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                          >
                            {producto.nombre.toLowerCase().includes('barco') ? (
                              <Sliders size={15} weight="bold" />
                            ) : (
                              <Plus size={15} weight="bold" />
                            )}
                            <span>
                              {producto.nombre.toLowerCase().includes('barco')
                                ? 'Armar barco'
                                : tieneEleccion
                                ? 'Elegir sabores'
                                : 'Elegir'}
                            </span>
                          </button>
                        ) : qtyEnCarrito > 0 && !isJustAdded ? (
                          <div className="flex items-center justify-between bg-[#111111] border border-[#111111] rounded-lg p-1">
                            <button
                              type="button"
                              onClick={() => onAdjustDirectProductQty(producto, -1)}
                              aria-label={`Disminuir ${producto.nombre}`}
                              className="w-8 h-8 rounded-md flex items-center justify-center bg-[#272727] text-white hover:bg-[#3A3A3A] active:scale-[0.96] transition-colors duration-300 cursor-pointer"
                            >
                              <Minus size={14} weight="bold" />
                            </button>
                            <span className="font-mono-ui caption-1 text-[#F4EFE6] font-semibold">
                              {qtyEnCarrito} en tu pedido
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                launchCartFlyDot(e.currentTarget);
                                onAdjustDirectProductQty(producto, 1);
                              }}
                              aria-label={`Aumentar ${producto.nombre}`}
                              className="w-8 h-8 rounded-md flex items-center justify-center bg-[#E51B1B] hover:bg-[#C41414] text-white active:scale-[0.96] transition-colors duration-300 cursor-pointer"
                            >
                              <Plus size={14} weight="bold" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              launchCartFlyDot(e.currentTarget);
                              triggerJustAdded(pid);
                              onProductAction(producto);
                            }}
                            className={`w-full py-2.5 rounded-lg text-white button-sm flex items-center justify-center gap-1.5 hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(229,27,27,0.28)] active:scale-[0.96] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                              isJustAdded
                                ? 'bg-emerald-700 hover:bg-emerald-800'
                                : 'bg-[#E51B1B] hover:bg-[#C41414]'
                            }`}
                          >
                            {isJustAdded ? (
                              <>
                                <Check size={15} weight="bold" />
                                <span>Listo</span>
                              </>
                            ) : (
                              <>
                                <Plus size={15} weight="bold" />
                                <span>Agregar al pedido</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {productosFiltrados.length > visibleCount ? (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                    className="rounded-lg bg-transparent hover:bg-[#111111] border border-black/25 hover:border-[#111111] px-6 py-3 button-sm text-[#111111] hover:text-white active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                  >
                    Ver más platos ({productosFiltrados.length - visibleCount} restantes)
                  </button>
                </div>
              ) : productosFiltrados.length > INITIAL_VISIBLE_COUNT ? (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount(INITIAL_VISIBLE_COUNT)}
                    className="rounded-lg bg-transparent hover:bg-black/[0.05] border border-black/15 px-5 py-2.5 caption-1 text-[#524E47] hover:text-[#111111] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                  >
                    Mostrar menos
                  </button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
