import React, {
  useCallback,
  useEffect,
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
  CaretDown,
} from '@phosphor-icons/react';
import type { Producto } from '../types/landing';
import type { LastConfirmedOrder } from './cartaTypes';
import {
  getProductoImagen,
  isDefaultProductImage,
} from '../data/umashiImagenes';
import { RevealBox } from '../hooks/useScrollReveal';
import { launchCartFlyDot } from '../utils/cartFlyAnimation';
import {
  getChoiceGroups,
  formatProductoDescripcion,
  getBeverageTempRequirement,
  isDineInOnlyProduct,
} from './cartaUtils';
import { ProductPlaceholderTile } from './ProductPlaceholderTile';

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
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

function cleanDescriptionCopy(text: string): string {
  return text.replace(/\s+[—–-]+\s+/g, ', ').trim();
}

function formatAlitaPersonalLabel(nombre: string): string {
  const clean = nombre.replace(/^Alitas\s+/i, '').trim();
  if (!clean) return nombre;
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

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
  searchInputRef,
}) => {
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
  const [justAddedId, setJustAddedId] = useState<number | null>(null);
  const justAddedTimerRef = useRef<number | null>(null);
  const [isPersonalAlitasOpen, setIsPersonalAlitasOpen] = useState(false);
  const [brokenIds, setBrokenIds] = useState<Record<number, boolean>>({});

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

  const isSearching = Boolean(searchQuery.trim());

  useEffect(() => {
    if (activeCategory !== 'ALITAS') {
      setIsPersonalAlitasOpen(false);
    }
  }, [activeCategory]);

  const { alitasPersonales, alitasCompartir } = useMemo(() => {
    if (isSearching || activeCategory !== 'ALITAS') {
      return { alitasPersonales: [] as Producto[], alitasCompartir: [] as Producto[] };
    }
    const personales: Producto[] = [];
    const compartir: Producto[] = [];
    for (const p of productosFiltrados) {
      if (getChoiceGroups(p).length === 0) {
        personales.push(p);
      } else {
        compartir.push(p);
      }
    }
    personales.sort((a, b) => {
      const aBbq = /^alitas\s+bbq$/i.test(a.nombre.trim());
      const bBbq = /^alitas\s+bbq$/i.test(b.nombre.trim());
      if (aBbq !== bBbq) return aBbq ? -1 : 1;
      return a.nombre.localeCompare(b.nombre, 'es');
    });
    compartir.sort((a, b) => Number(a.precio) - Number(b.precio));
    return { alitasPersonales: personales, alitasCompartir: compartir };
  }, [isSearching, activeCategory, productosFiltrados]);

  const isAlitasGroupedView =
    !isSearching &&
    activeCategory === 'ALITAS' &&
    alitasPersonales.length > 1 &&
    alitasCompartir.length > 0;

  useEffect(() => {
    if (!highlightedProductId || !isAlitasGroupedView) return;
    if (alitasPersonales.some((p) => Number(p.id) === highlightedProductId)) {
      setIsPersonalAlitasOpen(true);
    }
  }, [highlightedProductId, isAlitasGroupedView, alitasPersonales]);

  const totalPersonalAlitasQty = useMemo(
    () =>
      alitasPersonales.reduce(
        (acc, p) => acc + (cantidadesPorProducto.get(Number(p.id)) || 0),
        0
      ),
    [alitasPersonales, cantidadesPorProducto]
  );

  const personalPriceLabel = useMemo(() => {
    if (alitasPersonales.length === 0) return '';
    const prices = alitasPersonales.map((p) => Number(p.precio));
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    return minPrice === maxPrice
      ? `S/ ${minPrice.toFixed(2)}`
      : `Desde S/ ${minPrice.toFixed(2)}`;
  }, [alitasPersonales]);

  const personalHeaderImg = useMemo(() => {
    for (const p of alitasPersonales) {
      const pid = Number(p.id);
      if (brokenIds[pid]) continue;
      const src = getProductoImagen(p);
      if (!isDefaultProductImage(src)) {
        return { src, pid };
      }
    }
    return null;
  }, [alitasPersonales, brokenIds]);

  const activeLabel =
    filterPills.find((p) => p.id === activeCategory)?.label || 'Nuestra carta';
  const productosParaMostrar = isAlitasGroupedView ? alitasCompartir : productosFiltrados;
  const productosVisibles = useMemo(
    () => productosParaMostrar.slice(0, visibleCount),
    [productosParaMostrar, visibleCount]
  );

  return (
    <section
      id="catalogo-carta"
      className="nikkei-paper-surface w-full scroll-mt-[116px] sm:scroll-mt-[128px] text-[#111111]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-12 sm:pt-7 sm:pb-16">
        {/* Cabecera tipo carta impresa */}
        <RevealBox className="pb-3.5 mb-3.5 border-b border-black/12 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display heading-4 sm:heading-3 text-[#111111]">
              Nuestra carta
            </h2>
            <p className="body-6 sm:body-4 text-[#524E47] mt-0.5">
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
                ref={searchInputRef}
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

        {/* Grid / Lista rápida de Productos con Estabilidad Visual */}
        <div className="w-full min-w-0 min-h-[340px]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
            <p className="caption-2 text-[#524E47] font-mono-ui">
              {isSearching
                ? `Resultados en toda la carta · ${productosFiltrados.length} platos`
                : isAlitasGroupedView
                ? `Alitas · ${alitasPersonales.length} sabores personales + ${alitasCompartir.length} presentaciones para compartir`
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
                Prueba buscando otro término o regresa a explorar toda nuestra carta.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  onSelectCategory('TODOS');
                }}
                className="mt-6 px-6 py-2.5 rounded-lg bg-[#E51B1B] hover:bg-[#C41414] text-white button-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
              >
                Ver toda la carta
              </button>
            </div>
          ) : (
            <>
              {isAlitasGroupedView && (
                <>
                  {/* Grupo desplegable de Alitas Personales (1 sabor) */}
                  <div
                    className={`mb-7 rounded-xl bg-[#FAF7F2] border overflow-hidden shadow-[0_8px_24px_rgba(17,17,17,0.05)] transition-colors ${
                      totalPersonalAlitasQty > 0
                        ? 'border-[#E51B1B] ring-1 ring-[#E51B1B]/20'
                        : 'border-black/12'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isPersonalAlitasOpen}
                      aria-controls="alitas-personales-panel"
                      onClick={() => setIsPersonalAlitasOpen((prev) => !prev)}
                      className="w-full p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left cursor-pointer hover:bg-black/[0.02] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                        <div
                          className={`relative w-16 h-16 sm:w-24 sm:h-[72px] rounded-lg overflow-hidden shrink-0 ${
                            personalHeaderImg ? 'bg-[#111111]' : 'bg-[#161619]'
                          }`}
                        >
                          {personalHeaderImg ? (
                            <img
                              src={personalHeaderImg.src}
                              alt="Alitas Personales"
                              className="w-full h-full object-cover"
                              loading="lazy"
                              onError={() =>
                                setBrokenIds((prev) => ({
                                  ...prev,
                                  [personalHeaderImg.pid]: true,
                                }))
                              }
                            />
                          ) : (
                            <ProductPlaceholderTile compact />
                          )}
                          {totalPersonalAlitasQty > 0 && (
                            <span
                              key={totalPersonalAlitasQty}
                              className="nikkei-qty-pop absolute top-1 left-1 px-1.5 py-0.5 text-[11px] leading-none rounded-md bg-[#E51B1B] text-white font-mono-ui font-semibold"
                            >
                              {totalPersonalAlitasQty}×
                            </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <span className="font-mono-ui text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E51B1B] block">
                            1 SABOR · PORCIÓN PERSONAL
                          </span>
                          <div className="flex flex-wrap items-center gap-2 mt-0.5">
                            <h3 className="font-display text-lg sm:text-xl font-bold text-[#111111]">
                              Alitas Personales
                            </h3>
                            {totalPersonalAlitasQty > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-[#E51B1B] text-white text-[11px] font-mono-ui font-semibold">
                                {totalPersonalAlitasQty} en tu pedido
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-[#524E47] mt-0.5 line-clamp-2">
                            {alitasPersonales.length} sabores disponibles: BBQ, Acevichadas, Mango Habanero, Maracuyá y más.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0 border-t sm:border-t-0 border-black/10 pt-3 sm:pt-0">
                        <span className="font-mono-ui text-lg sm:text-xl font-bold text-[#111111] whitespace-nowrap">
                          {personalPriceLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#111111] text-white text-xs font-semibold whitespace-nowrap">
                          <span>
                            {isPersonalAlitasOpen
                              ? 'Ocultar sabores'
                              : `Ver ${alitasPersonales.length} sabores`}
                          </span>
                          <CaretDown
                            size={14}
                            weight="bold"
                            className={`transition-transform duration-300 ${
                              isPersonalAlitasOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </span>
                      </div>
                    </button>

                    <div
                      id="alitas-personales-panel"
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isPersonalAlitasOpen
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="p-4 pt-3 bg-[#F2ECE0]/70 border-t border-black/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {alitasPersonales.map((alita) => {
                            const pid = Number(alita.id);
                            const qty = cantidadesPorProducto.get(pid) || 0;
                            const isJustAdded = justAddedId === pid && qty > 0;
                            const isHighlighted = highlightedProductId === pid;

                            return (
                              <div
                                key={alita.id}
                                data-product-id={alita.id}
                                className={`rounded-lg bg-[#FAF7F2] border px-3.5 py-2.5 flex items-center justify-between gap-2.5 transition-colors ${
                                  isHighlighted
                                    ? 'border-[#111111] ring-2 ring-[#E51B1B]'
                                    : qty > 0
                                    ? 'border-[#E51B1B] ring-1 ring-[#E51B1B]/15'
                                    : 'border-black/10 hover:border-black/25'
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#111111] truncate">
                                    {formatAlitaPersonalLabel(alita.nombre)}
                                  </p>
                                  <span className="font-mono-ui text-xs text-[#524E47]">
                                    S/ {Number(alita.precio).toFixed(2)}
                                  </span>
                                </div>

                                <div className="shrink-0">
                                  {qty > 0 && !isJustAdded ? (
                                    <div className="flex items-center bg-[#111111] border border-[#111111] rounded-lg p-0.5">
                                      <button
                                        type="button"
                                        tabIndex={isPersonalAlitasOpen ? undefined : -1}
                                        onClick={() => onAdjustDirectProductQty(alita, -1)}
                                        aria-label={`Disminuir ${alita.nombre}`}
                                        className="w-7 h-7 rounded-md flex items-center justify-center bg-[#272727] text-white hover:bg-[#3A3A3A] active:scale-[0.96] transition-colors cursor-pointer"
                                      >
                                        <Minus size={12} weight="bold" />
                                      </button>
                                      <span className="w-6 text-center font-mono-ui text-xs text-[#F4EFE6] font-semibold">
                                        {qty}
                                      </span>
                                      <button
                                        type="button"
                                        tabIndex={isPersonalAlitasOpen ? undefined : -1}
                                        onClick={(e) => {
                                          launchCartFlyDot(e.currentTarget);
                                          onAdjustDirectProductQty(alita, 1);
                                        }}
                                        aria-label={`Aumentar ${alita.nombre}`}
                                        className="w-7 h-7 rounded-md flex items-center justify-center bg-[#E51B1B] hover:bg-[#C41414] text-white active:scale-[0.96] transition-colors cursor-pointer"
                                      >
                                        <Plus size={12} weight="bold" />
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      tabIndex={isPersonalAlitasOpen ? undefined : -1}
                                      onClick={(e) => {
                                        launchCartFlyDot(e.currentTarget);
                                        triggerJustAdded(pid);
                                        onProductAction(alita);
                                      }}
                                      className={`px-3 py-1.5 rounded-lg text-white text-xs font-semibold inline-flex items-center gap-1 active:scale-[0.96] transition-all duration-200 cursor-pointer ${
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
                      </div>
                    </div>
                  </div>

                  {/* Subtítulo de presentaciones multi-sabor */}
                  <div className="mb-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <span className="font-mono-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#E51B1B]">
                      PARA COMPARTIR · VARIOS SABORES
                    </span>
                    <span className="text-xs sm:text-sm text-[#524E47]">
                      Combina de 2 hasta 6 sabores en una sola orden
                    </span>
                  </div>
                </>
              )}

              {viewMode === 'list' ? (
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
                  const isDineInOnly = isDineInOnlyProduct(producto);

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
                          {isDineInOnly && (
                            <span className="self-center inline-flex items-center bg-amber-500/15 text-amber-900 border border-amber-600/30 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0">
                              Solo salón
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

              {productosParaMostrar.length > visibleCount ? (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                    className="rounded-lg bg-transparent hover:bg-[#111111] border border-black/25 hover:border-[#111111] px-6 py-3 button-sm text-[#111111] hover:text-white active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                  >
                    Ver más platos ({productosParaMostrar.length - visibleCount} restantes)
                  </button>
                </div>
              ) : productosParaMostrar.length > INITIAL_VISIBLE_COUNT ? (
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5 sm:gap-y-8 w-full min-w-0">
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
                  const showPhoto = !isDefaultImg && !brokenIds[pid];
                  const catUpper = (producto.categoria || '').toUpperCase();
                  const badgeCorner =
                    catUpper === 'MAKIS'
                      ? '10 pcs'
                      : catUpper === 'COMBIMAKIS'
                      ? '5+5 cortes'
                      : producto.nombre.match(/(\d+\s*Cortes|\d+\s*Alitas)/i)?.[0] || null;
                  const isHighlighted = highlightedProductId === pid;
                  const isDineInOnly = isDineInOnlyProduct(producto);

                  return (
                    <article
                      key={`${activeCategory}-${isSearching ? 'search' : 'cat'}-${producto.id}`}
                      data-product-id={producto.id}
                      style={{ '--card-delay': `${Math.min(idx * 45, 270)}ms` } as React.CSSProperties}
                      className={`nikkei-card-cascade w-full min-w-0 overflow-hidden rounded-xl bg-[#FAF7F2] border flex flex-col justify-between p-0 transition-[transform,translate,opacity,background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-black/30 hover:shadow-[0_12px_28px_rgba(17,17,17,0.08)] ${
                        isHighlighted
                          ? 'border-[#111111] ring-2 ring-[#E51B1B]'
                          : qtyEnCarrito > 0
                          ? 'border-[#E51B1B] ring-1 ring-[#E51B1B]/20'
                          : 'border-black/12'
                      }`}
                    >
                      {/* Foto a sangre arriba + título y descripción */}
                      <div className="flex flex-col flex-1">
                        {/* Foto del plato */}
                        <div
                          onClick={() => onProductAction(producto)}
                          className={`w-full aspect-[4/3] shrink-0 overflow-hidden relative cursor-pointer group ${
                            showPhoto ? 'bg-[#111111]' : 'bg-[#161619]'
                          }`}
                        >
                          <div className="w-full h-full nikkei-scroll-img-reveal">
                            {showPhoto ? (
                              <img
                                className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                                src={imgSrc}
                                alt={producto.nombre}
                                loading="lazy"
                                onError={() =>
                                  setBrokenIds((prev) => ({ ...prev, [pid]: true }))
                                }
                              />
                            ) : (
                              <ProductPlaceholderTile />
                            )}
                          </div>

                          {badgeCorner && (
                            <span className="absolute bottom-2 right-2 px-2 py-0.5 text-xs leading-none rounded-md bg-[#0D0D0D]/90 text-[#F4EFE6] font-mono-ui">
                              {badgeCorner}
                            </span>
                          )}
                          {(qtyEnCarrito > 0 || isDineInOnly) && (
                            <div className="absolute top-2 left-2 flex items-center gap-1.5">
                              {qtyEnCarrito > 0 && (
                                <span
                                  key={qtyEnCarrito}
                                  className="nikkei-qty-pop px-2 py-0.5 text-xs leading-none rounded-md bg-[#E51B1B] text-white font-mono-ui font-semibold"
                                >
                                  {qtyEnCarrito}×
                                </span>
                              )}
                              {isDineInOnly && (
                                <span className="bg-black/75 backdrop-blur-sm text-amber-300 border border-amber-400/30 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full">
                                  Solo salón
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Título y descripción */}
                        <div className="flex flex-col flex-1 min-w-0 p-4 pb-2">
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
                              className="inline-flex text-[#524E47] hover:text-[#111111] p-1.5 -mr-1 rounded-lg hover:bg-black/5 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer shrink-0"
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

                      {/* Fila inferior solo móvil (< sm): Precio + Acción */}
                      <div className="sm:hidden px-4 pb-4 pt-2 mt-1">
                        <div className="border-t border-black/10 pt-3 flex items-center justify-between gap-3">
                          <span className="font-mono-ui text-lg font-bold text-[#111111]">
                            S/ {Number(producto.precio).toFixed(2)}
                          </span>

                          <div className="flex items-center shrink-0">
                            {requierePersonalizar ? (
                              <button
                                type="button"
                                onClick={() => onProductAction(producto)}
                                className="px-4 py-2 rounded-lg bg-[#E51B1B] hover:bg-[#C41414] text-white text-sm font-semibold flex items-center gap-1.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(229,27,27,0.28)] active:scale-[0.96] cursor-pointer"
                              >
                                <span>
                                  {producto.nombre.toLowerCase().includes('barco')
                                    ? 'Armar barco'
                                    : tieneEleccion
                                    ? 'Elegir sabores'
                                    : 'Elegir'}
                                </span>
                              </button>
                            ) : qtyEnCarrito > 0 && !isJustAdded ? (
                              <div className="flex items-center bg-[#111111] border border-[#111111] rounded-lg p-0.5">
                                <button
                                  type="button"
                                  onClick={() => onAdjustDirectProductQty(producto, -1)}
                                  aria-label={`Disminuir ${producto.nombre}`}
                                  className="w-8 h-8 rounded-md flex items-center justify-center bg-[#272727] text-white hover:bg-[#3A3A3A] active:scale-[0.96] transition-colors duration-300 cursor-pointer"
                                >
                                  <Minus size={14} weight="bold" />
                                </button>
                                <span className="w-7 text-center font-mono-ui text-sm text-[#F4EFE6] font-semibold">
                                  {qtyEnCarrito}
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
                                className={`px-4 py-2 rounded-lg text-white text-sm font-semibold flex items-center gap-1.5 hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(229,27,27,0.28)] active:scale-[0.96] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                                  isJustAdded
                                    ? 'bg-emerald-700 hover:bg-emerald-800'
                                    : 'bg-[#E51B1B] hover:bg-[#C41414]'
                                }`}
                              >
                                {isJustAdded ? (
                                  <>
                                    <Check size={14} weight="bold" />
                                    <span>Listo</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus size={14} weight="bold" />
                                    <span>Agregar</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* En Tablet y Desktop (sm+): Fila Precio + Botón ancho rojo oficial */}
                      <div className="hidden sm:flex flex-col gap-2.5 px-4 pb-3.5 pt-1.5 mt-auto">
                        <div className="flex items-center justify-between gap-2 border-t border-black/10 pt-2.5">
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

              {productosParaMostrar.length > visibleCount ? (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                    className="rounded-lg bg-transparent hover:bg-[#111111] border border-black/25 hover:border-[#111111] px-6 py-3 button-sm text-[#111111] hover:text-white active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                  >
                    Ver más platos ({productosParaMostrar.length - visibleCount} restantes)
                  </button>
                </div>
              ) : productosParaMostrar.length > INITIAL_VISIBLE_COUNT ? (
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
            </>
          )}
        </div>
      </div>
    </section>
  );
};
