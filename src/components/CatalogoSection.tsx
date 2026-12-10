import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MagnifyingGlass,
  X,
  ShareNetwork,
  Plus,
  Minus,
  Sliders,
  ForkKnife,
} from '@phosphor-icons/react';
import type { Producto } from '../types/landing';
import {
  getProductoImagen,
  isDefaultProductImage,
  UMASHI_IMAGES,
} from '../data/umashiImagenes';
import { RevealBox } from '../hooks/useScrollReveal';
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
}

function cleanDescriptionCopy(text: string): string {
  return text.replace(/\s+[—–-]+\s+/g, ', ').trim();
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
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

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

  const handleCategoryClick = (catId: string) => {
    onSelectCategory(catId);
    if (sectionRef.current && typeof window !== 'undefined') {
      const rect = sectionRef.current.getBoundingClientRect();
      if (rect.top < 80) {
        const sectionTop = rect.top + window.scrollY;
        window.scrollTo({
          top: Math.max(0, sectionTop - 96),
          behavior: 'smooth',
        });
      }
    }
  };

  const isSearching = Boolean(searchQuery.trim());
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
      className="w-full scroll-mt-24 py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto"
    >
      {/* Header del Catálogo con Buscador */}
      <RevealBox className="pb-6 mb-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div>
          <span className="caption-3 uppercase tracking-widest text-[#E2C285] block">
            Carta artesanal
          </span>
          <h2 className="heading-4 sm:heading-3 text-white mt-2">
            Nuestra carta
          </h2>
          <p className="body-6 sm:body-3 text-zinc-400 mt-1">
            Explora cada categoría y personaliza tus sabores favoritos.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Buscador de Platos */}
          <div className="relative w-full sm:min-w-[280px]">
            <MagnifyingGlass
              size={18}
              weight="bold"
              className="text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar maki, alitas, barcos..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#181818] border border-white/10 focus:border-white/25 text-zinc-100 placeholder:text-zinc-500 body-6 outline-none transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white flex items-center justify-center active:scale-[0.98] transition-colors duration-300 cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X size={16} weight="bold" />
              </button>
            )}
          </div>
        </div>
      </RevealBox>

      {/* Barra Limpia y Estable de Categorías a Ancho Completo */}
      <div className="w-full mb-6">
        {/* Desktop (md+): Wrap limpio visible de un vistazo */}
        <div className="hidden md:flex flex-wrap gap-2">
          {filterPills.map((pill) => {
            const isSelected = !isSearching && activeCategory === pill.id;
            const count = pillCounts.get(pill.id) ?? 0;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => handleCategoryClick(pill.id)}
                className={`px-4 py-2 rounded-full button-xsm inline-flex items-center gap-2 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer border ${
                  isSelected
                    ? 'bg-white text-[#000000] border-white shadow-sm'
                    : 'bg-[#181818] text-zinc-300 border-white/10 hover:border-white/25 hover:text-white'
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`font-mono-ui caption-3 ${
                    isSelected ? 'text-[#000000]/70' : 'text-[#E2C285]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Móvil (< md): Scroll horizontal limpio con snap suave */}
        <div className="md:hidden w-full overflow-x-auto hide-scrollbar flex gap-2 pb-1 snap-x snap-mandatory">
          {filterPills.map((pill) => {
            const isSelected = !isSearching && activeCategory === pill.id;
            const count = pillCounts.get(pill.id) ?? 0;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => handleCategoryClick(pill.id)}
                className={`shrink-0 snap-start px-3.5 py-2 rounded-full button-xsm inline-flex items-center gap-1.5 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer border ${
                  isSelected
                    ? 'bg-white text-[#000000] border-white'
                    : 'bg-[#181818] text-zinc-300 border-white/10 hover:border-white/20'
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`font-mono-ui caption-3 ${
                    isSelected ? 'text-[#000000]/70' : 'text-[#E2C285]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid de Productos con Estabilidad Visual */}
      <div className="w-full min-w-0 min-h-[340px]">
        <p className="caption-2 text-zinc-400 mb-4 font-mono-ui">
          {isSearching
            ? `Resultados en toda la carta · ${productosFiltrados.length} platos`
            : `${activeLabel} · Mostrando ${productosVisibles.length} de ${productosFiltrados.length} platos`}
        </p>

        {productosFiltrados.length === 0 ? (
          <div className="rounded-3xl bg-[#181818] border border-white/10 p-10 sm:p-12 text-center flex flex-col items-center">
            <div className="w-14 h-14 rounded-2xl bg-[#272727] border border-white/10 flex items-center justify-center text-[#E2C285] mb-4">
              <ForkKnife size={28} weight="duotone" />
            </div>
            <p className="heading-6 text-white">
              No encontramos platos con ese nombre
            </p>
            <p className="body-6 text-zinc-400 mt-2 max-w-md">
              Prueba buscando otro término o regresa a explorar toda nuestra carta nikkei.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                handleCategoryClick('TODOS');
              }}
              className="mt-6 px-6 py-2.5 rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white button-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
            >
              Ver toda la carta
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 w-full min-w-0">
              {productosVisibles.map((producto) => {
                const pid = Number(producto.id);
                const choiceGroups = getChoiceGroups(producto);
                const tieneEleccion = choiceGroups.length > 0;
                const requiereTempBebida = getBeverageTempRequirement(
                  producto,
                  productosCarta
                ).required;
                const requierePersonalizar = tieneEleccion || requiereTempBebida;
                const qtyEnCarrito = cantidadesPorProducto.get(pid) || 0;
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
                    key={producto.id}
                    data-product-id={producto.id}
                    className={`w-full min-w-0 overflow-hidden rounded-3xl p-4 border flex flex-col justify-between transition-[opacity,background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isHighlighted
                        ? 'bg-[#1F1F1F] border-[#E2C285]'
                        : qtyEnCarrito > 0
                        ? 'bg-[#1F1F1F] border-[#D91A2A]/50'
                        : 'bg-[#181818] border-white/10 hover:border-white/20'
                    }`}
                  >
                    {/* Móvil (< sm): Fila superior (miniatura + título/descripción sin botones) / Tablet y Desktop (sm+): Vertical */}
                    <div className="flex sm:flex-col gap-3 sm:gap-4 items-start sm:items-stretch">
                      {/* Miniatura del plato (outer 24px - p-4 16px = 8px rounded-lg) */}
                      <div
                        onClick={() => onProductAction(producto)}
                        className={`w-20 h-20 sm:w-full sm:aspect-[4/3] shrink-0 rounded-lg overflow-hidden relative cursor-pointer group ${
                          isDefaultImg ? 'bg-[#E51B1B]' : 'bg-[#000000]'
                        }`}
                      >
                        <img
                          className={`w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isDefaultImg
                              ? 'object-contain group-hover:scale-[1.03]'
                              : 'object-cover scale-[1.03] group-hover:scale-[1.07]'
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

                        {badgeCorner && (
                          <span className="absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5 px-1.5 py-0.5 sm:px-2 text-[10px] leading-none sm:text-xs rounded bg-[#000000]/90 border border-white/10 text-[#E2C285] font-mono-ui">
                            {badgeCorner}
                          </span>
                        )}
                        {qtyEnCarrito > 0 && (
                          <span className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 px-1.5 py-0.5 sm:px-2 text-[10px] leading-none sm:text-xs rounded bg-[#D91A2A] text-white font-mono-ui">
                            {qtyEnCarrito}×
                          </span>
                        )}
                      </div>

                      {/* Título de ancho completo sin recortes ni botones compitiendo en móvil */}
                      <div className="flex flex-col flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1.5">
                          <h3 className="title-4 sm:title-3 font-semibold text-white line-clamp-2 break-words">
                            {producto.nombre}
                          </h3>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onShareProduct(producto);
                            }}
                            aria-label={`Compartir ${producto.nombre}`}
                            className="hidden sm:inline-flex text-zinc-400 hover:text-[#E2C285] p-1.5 -mr-1 rounded-lg hover:bg-[#272727] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer shrink-0"
                          >
                            <ShareNetwork size={16} weight="bold" />
                          </button>
                        </div>

                        {resumenReal.trim().toUpperCase() !== (producto.categoria || '').trim().toUpperCase() && (
                          <p className="caption-5 sm:caption-2 text-zinc-400 mt-1 line-clamp-2">
                            {resumenReal}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Fila inferior solo móvil (< sm): Precio + Compartir + Acción */}
                    <div className="sm:hidden mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                      <span className="font-mono-ui title-4 font-semibold text-[#E2C285]">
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
                          className="text-zinc-400 hover:text-[#E2C285] p-1.5 rounded-lg bg-[#272727]/60 hover:bg-[#272727] border border-white/10 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer shrink-0"
                        >
                          <ShareNetwork size={15} weight="bold" />
                        </button>

                        {requierePersonalizar ? (
                          <button
                            type="button"
                            onClick={() => onProductAction(producto)}
                            className="px-3 py-1.5 rounded-lg bg-[#272727] hover:bg-[#313131] border border-[#D91A2A]/50 text-white button-xsm flex items-center gap-1 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                          >
                            <span>{producto.nombre.toLowerCase().includes('barco') ? 'Armar' : 'Elegir'}</span>
                          </button>
                        ) : qtyEnCarrito > 0 ? (
                          <div className="flex items-center bg-[#000000] border border-white/10 rounded-lg p-0.5">
                            <button
                              type="button"
                              onClick={() => onAdjustDirectProductQty(producto, -1)}
                              aria-label={`Disminuir ${producto.nombre}`}
                              className="w-7 h-7 rounded-md flex items-center justify-center bg-[#181818] text-zinc-300 hover:text-white active:scale-[0.98] transition-colors duration-300 cursor-pointer"
                            >
                              <Minus size={12} weight="bold" />
                            </button>
                            <span className="w-6 text-center font-mono-ui caption-3 text-[#E2C285]">
                              {qtyEnCarrito}
                            </span>
                            <button
                              type="button"
                              onClick={() => onAdjustDirectProductQty(producto, 1)}
                              aria-label={`Aumentar ${producto.nombre}`}
                              className="w-7 h-7 rounded-md flex items-center justify-center bg-[#D91A2A] hover:bg-[#B91C1C] text-white active:scale-[0.98] transition-colors duration-300 cursor-pointer"
                            >
                              <Plus size={12} weight="bold" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onProductAction(producto)}
                            className="px-3 py-1.5 rounded-lg bg-[#D91A2A] hover:bg-[#B91C1C] text-white button-xsm flex items-center gap-1 active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                          >
                            <Plus size={12} weight="bold" />
                            <span>Agregar</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* En Tablet y Desktop (sm+): Fila Precio + Botón ancho carmesí */}
                    <div className="hidden sm:flex flex-col gap-3 mt-4 pt-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="caption-4 text-zinc-400">
                          {producto.categoria}
                        </span>
                        <span className="font-mono-ui title-2 font-semibold text-[#E2C285]">
                          S/ {Number(producto.precio).toFixed(2)}
                        </span>
                      </div>

                      {requierePersonalizar ? (
                        <button
                          type="button"
                          onClick={() => onProductAction(producto)}
                          className="w-full py-2.5 rounded-lg bg-[#D91A2A] hover:bg-[#B91C1C] text-white button-sm flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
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
                      ) : qtyEnCarrito > 0 ? (
                        <div className="flex items-center justify-between bg-[#000000] border border-white/10 rounded-lg p-1">
                          <button
                            type="button"
                            onClick={() => onAdjustDirectProductQty(producto, -1)}
                            aria-label={`Disminuir ${producto.nombre}`}
                            className="w-8 h-8 rounded flex items-center justify-center bg-[#181818] text-zinc-300 hover:text-white active:scale-[0.98] transition-colors duration-300 cursor-pointer"
                          >
                            <Minus size={14} weight="bold" />
                          </button>
                          <span className="font-mono-ui caption-1 text-[#E2C285]">
                            {qtyEnCarrito} en tu pedido
                          </span>
                          <button
                            type="button"
                            onClick={() => onAdjustDirectProductQty(producto, 1)}
                            aria-label={`Aumentar ${producto.nombre}`}
                            className="w-8 h-8 rounded flex items-center justify-center bg-[#D91A2A] hover:bg-[#B91C1C] text-white active:scale-[0.98] transition-colors duration-300 cursor-pointer"
                          >
                            <Plus size={14} weight="bold" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onProductAction(producto)}
                          className="w-full py-2.5 rounded-lg bg-[#D91A2A] hover:bg-[#B91C1C] text-white button-sm flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                        >
                          <Plus size={15} weight="bold" />
                          <span>Agregar al pedido</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {productosFiltrados.length > visibleCount ? (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                  className="rounded-xl bg-[#181818] hover:bg-[#272727] border border-white/15 px-6 py-3 button-sm text-white active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                >
                  Ver más platos ({productosFiltrados.length - visibleCount} restantes)
                </button>
              </div>
            ) : productosFiltrados.length > INITIAL_VISIBLE_COUNT ? (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount(INITIAL_VISIBLE_COUNT)}
                  className="rounded-xl bg-transparent hover:bg-[#181818] border border-white/10 px-5 py-2.5 caption-1 text-zinc-400 hover:text-white active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                >
                  Mostrar menos
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
};
