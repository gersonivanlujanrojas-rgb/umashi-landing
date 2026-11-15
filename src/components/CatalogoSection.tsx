import React from 'react';
import type { Producto } from '../types/landing';
import { getProductoImagen } from '../data/umashiImagenes';
import { RevealBox } from '../hooks/useScrollReveal';
import { getChoiceGroups, formatProductoDescripcion } from './cartaUtils';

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
  return (
    <section id="catalogo-carta" className="py-12 sm:py-16 px-5 sm:px-8 max-w-7xl mx-auto">
      {/* Header del Catálogo con Buscador */}
      <RevealBox className="pb-6 mb-8 border-b border-white/[0.07] flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div>
          <span className="text-[11px] text-[#E2C285] uppercase tracking-[0.2em] font-semibold">
            Carta Artesanal
          </span>
          <h2 className="font-['Cormorant_Garamond',Georgia,serif] text-[34px] sm:text-[42px] leading-tight font-semibold text-[#F5F2EB] mt-1">
            Nuestra Carta
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Explora cada categoría y personaliza tus sabores favoritos
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Buscador de Platos */}
          <div className="relative w-full sm:min-w-[280px]">
            <span className="material-symbols-outlined text-lg text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar maki, alitas, barcos..."
              className="w-full pl-10 pr-9 py-2 rounded-full bg-[#14161D] border border-white/[0.08] focus:border-white/[0.25] text-zinc-200 placeholder:text-zinc-500 text-[13px] outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            )}
          </div>
        </div>
      </RevealBox>

      {/* Layout Principal Catálogo: Sidebar Vertical (Desktop) + Grid */}
      <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-10 items-start">
        {/* Sidebar Izquierdo Sticky en Desktop (AKARI) */}
        <aside className="hidden lg:flex flex-col sticky top-24 gap-1 pr-2">
          <span className="font-['Cormorant_Garamond',Georgia,serif] text-[20px] font-semibold text-[#F5F2EB] px-3 mb-2">
            Categorías
          </span>
          {filterPills.map((pill) => {
            const isSelected = activeCategory === pill.id;
            const count =
              pill.id === 'TODOS'
                ? productosCarta.length
                : productosCarta.filter((p) =>
                    pill.matchCategorias.includes((p.categoria || '').toUpperCase())
                  ).length;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onSelectCategory(pill.id)}
                className={`flex items-center justify-between py-2 text-[13px] font-medium transition-all cursor-pointer rounded-r-lg ${
                  isSelected
                    ? 'bg-[#161822] text-white border-l-2 border-[#D91A2A] pl-3.5 pr-2 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200 pl-4 pr-2'
                }`}
              >
                <span>{pill.label}</span>
                <span className={`text-[11px] ${isSelected ? 'text-[#E2C285]' : 'text-zinc-500'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Barra Horizontal Sticky en Móvil y Tablet */}
        <div className="lg:hidden sticky top-[62px] z-30 bg-[#09090B]/95 backdrop-blur-md py-3 -mx-5 px-5 mb-5 border-b border-white/[0.05] overflow-x-auto hide-scrollbar flex gap-2">
          {filterPills.map((pill) => {
            const isSelected = activeCategory === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onSelectCategory(pill.id)}
                className={`shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#F5F2EB] text-[#090A0D] font-semibold shadow-sm'
                    : 'bg-[#14161D] text-zinc-300 border border-white/[0.08] hover:border-white/20'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Grid de Productos */}
        <div>
          {productosFiltrados.length === 0 ? (
            <div className="nikkei-soft-reveal rounded-2xl bg-[#111217] border border-white/[0.06] p-12 text-center">
              <span className="material-symbols-outlined text-4xl text-zinc-500 mb-2">
                restaurant_menu
              </span>
              <p className="text-base font-bold text-white">
                No encontramos platos con ese nombre
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Prueba buscando otro término o selecciona &ldquo;Todos&rdquo; en las categorías.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {productosFiltrados.map((producto, idx) => {
                const pid = Number(producto.id);
                const choiceGroups = getChoiceGroups(producto);
                const tieneEleccion = choiceGroups.length > 0;
                const qtyEnCarrito = cantidadesPorProducto.get(pid) || 0;
                const resumenReal = formatProductoDescripcion(producto);
                const imgSrc = getProductoImagen(producto);
                const esMaki = (producto.categoria || '').toUpperCase() === 'MAKIS';
                const badgeCorner = esMaki
                  ? '10 pcs'
                  : producto.nombre.match(/(\d+\s*Cortes|\d+\s*Alitas)/i)?.[0] || null;
                const isHighlighted = highlightedProductId === pid;

                return (
                  <article
                    key={producto.id}
                    data-product-id={producto.id}
                    style={{ '--card-delay': `${Math.min(idx * 35, 175)}ms` } as React.CSSProperties}
                    className={`nikkei-card-enter rounded-2xl transition-all duration-300 sm:hover:-translate-y-0.5 sm:hover:shadow-[0_12px_28px_rgba(0,0,0,0.45)] border ${
                      isHighlighted
                        ? 'bg-[#1E1B18] border-[#E2C285] ring-2 ring-[#E2C285]/50 shadow-[0_0_24px_rgba(226,194,133,0.3)]'
                        : qtyEnCarrito > 0
                        ? 'bg-[#14161D] border-[#D91A2A]/40 ring-1 ring-[#D91A2A]/20'
                        : 'bg-[#111217] border-white/[0.05] hover:border-white/[0.14]'
                    } p-3.5 sm:p-4 flex flex-col justify-between`}
                  >
                    {/* Móvil (< sm): Horizontal Compacto / Tablet y Desktop (sm+): Vertical AKARI */}
                    <div className="flex sm:flex-col gap-3.5 sm:gap-4">
                      {/* Miniatura del plato */}
                      <div
                        onClick={() => onProductAction(producto)}
                        className="w-24 h-24 sm:w-full sm:aspect-[4/3] shrink-0 rounded-xl overflow-hidden bg-[#09090B] relative cursor-pointer group"
                      >
                        <img
                          className="w-full h-full object-cover scale-[1.07] group-hover:scale-110 transition-transform duration-300"
                          src={imgSrc}
                          alt={producto.nombre}
                          loading="lazy"
                        />
                        <div className="absolute inset-0 ring-1 ring-inset ring-black/20 rounded-xl pointer-events-none" />

                        {badgeCorner && (
                          <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-[#09090B]/90 border border-white/10 text-[#E2C285] text-[10px] font-semibold">
                            {badgeCorner}
                          </span>
                        )}
                        {qtyEnCarrito > 0 && (
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#D91A2A] text-white text-[10px] font-bold shadow">
                            {qtyEnCarrito}×
                          </span>
                        )}
                      </div>

                      {/* Título de ancho completo sin recortes */}
                      <div className="flex flex-col flex-1 min-w-0 justify-between sm:justify-start">
                        <div>
                          <div className="flex items-start justify-between gap-1.5">
                            <h3 className="text-[15px] sm:text-[17px] leading-snug font-semibold text-[#F5F2EB] line-clamp-2">
                              {producto.nombre}
                            </h3>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onShareProduct(producto);
                              }}
                              aria-label={`Compartir ${producto.nombre}`}
                              className="text-zinc-500 hover:text-[#E2C285] p-1 -mr-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                            >
                              <span className="material-symbols-outlined text-[17px]">share</span>
                            </button>
                          </div>

                          {resumenReal.trim().toUpperCase() !== (producto.categoria || '').trim().toUpperCase() && (
                            <p className="text-[11px] sm:text-[12px] text-zinc-400 mt-1 leading-snug line-clamp-2 font-normal">
                              {resumenReal}
                            </p>
                          )}
                        </div>

                        {/* En Móvil (< sm): Precio inline con botón */}
                        <div className="sm:hidden mt-2 flex items-center justify-between gap-2 pt-2 border-t border-white/[0.04]">
                          <span className="tabular-nums font-semibold text-[15px] text-[#E2C285]">
                            S/ {Number(producto.precio).toFixed(2)}
                          </span>

                          {tieneEleccion ? (
                            <button
                              type="button"
                              onClick={() => onProductAction(producto)}
                              className="px-3 py-1.5 rounded-lg bg-[#14161D] hover:bg-[#1E202B] border border-[#D91A2A]/50 text-[#F5F2EB] text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                            >
                              <span>{producto.nombre.toLowerCase().includes('barco') ? 'Armar' : 'Elegir'}</span>
                            </button>
                          ) : qtyEnCarrito > 0 ? (
                            <div className="flex items-center bg-[#09090B] border border-white/[0.08] rounded-lg p-0.5 shadow-inner">
                              <button
                                type="button"
                                onClick={() => onAdjustDirectProductQty(producto, -1)}
                                aria-label={`Disminuir ${producto.nombre}`}
                                className="w-7 h-7 rounded-md flex items-center justify-center bg-[#14161D] text-zinc-300 active:scale-95 cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-xs">remove</span>
                              </button>
                              <span className="w-6 text-center tabular-nums text-[12px] font-semibold text-[#E2C285]">
                                {qtyEnCarrito}
                              </span>
                              <button
                                type="button"
                                onClick={() => onAdjustDirectProductQty(producto, 1)}
                                aria-label={`Aumentar ${producto.nombre}`}
                                className="w-7 h-7 rounded-md flex items-center justify-center bg-[#D91A2A] text-white active:scale-95 cursor-pointer shadow-sm"
                              >
                                <span className="material-symbols-outlined text-xs">add</span>
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onProductAction(producto)}
                              className="px-3 py-1.5 rounded-lg bg-[#D91A2A] hover:bg-[#B91C1C] text-white text-[11px] font-semibold flex items-center gap-1 shadow-sm active:scale-95 transition-all cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-xs">add</span>
                              <span>Agregar</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* En Tablet y Desktop (sm+): Fila Precio + Botón ancho carmesí */}
                    <div className="hidden sm:flex flex-col gap-3 mt-4 pt-3 border-t border-white/[0.05]">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-zinc-400 font-medium">
                          {producto.categoria}
                        </span>
                        <span className="tabular-nums font-semibold text-[17px] text-[#E2C285]">
                          S/ {Number(producto.precio).toFixed(2)}
                        </span>
                      </div>

                      {tieneEleccion ? (
                        <button
                          type="button"
                          onClick={() => onProductAction(producto)}
                          className="w-full py-2.5 rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">
                            {producto.nombre.toLowerCase().includes('barco') ? 'tune' : 'add'}
                          </span>
                          <span>
                            {producto.nombre.toLowerCase().includes('barco')
                              ? 'Armar Barco'
                              : 'Elegir Sabores'}
                          </span>
                        </button>
                      ) : qtyEnCarrito > 0 ? (
                        <div className="flex items-center justify-between bg-[#09090B] border border-white/[0.08] rounded-xl p-1 shadow-inner">
                          <button
                            type="button"
                            onClick={() => onAdjustDirectProductQty(producto, -1)}
                            aria-label={`Disminuir ${producto.nombre}`}
                            className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#14161D] text-zinc-300 hover:text-white cursor-pointer active:scale-95"
                          >
                            <span className="material-symbols-outlined text-sm">remove</span>
                          </button>
                          <span className="tabular-nums text-[13px] font-semibold text-[#E2C285]">
                            {qtyEnCarrito} en tu pedido
                          </span>
                          <button
                            type="button"
                            onClick={() => onAdjustDirectProductQty(producto, 1)}
                            aria-label={`Aumentar ${producto.nombre}`}
                            className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#D91A2A] text-white hover:bg-[#B91C1C] cursor-pointer active:scale-95 shadow-sm"
                          >
                            <span className="material-symbols-outlined text-sm">add</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onProductAction(producto)}
                          className="w-full py-2.5 rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">add</span>
                          <span>Agregar al Pedido</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
