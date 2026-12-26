import React, { useEffect, useState } from 'react';
import {
  CheckCircle,
  MagnifyingGlass,
  Minus,
  Plus,
  X,
} from '@phosphor-icons/react';
import type { Producto } from '../types/landing';
import {
  getProductoImagen,
  isDefaultProductImage,
} from '../data/umashiImagenes';

export interface PersonalAlitasModalProps {
  isOpen: boolean;
  onClose: () => void;
  alitasPersonales: Producto[];
  cantidadesPorProducto: Map<number, number>;
  onAdjustDirectProductQty: (prod: Producto, delta: number) => void;
}

function formatPersonalFlavorName(nombre: string): string {
  const clean = nombre.replace(/^Alitas\s+/i, '').trim();
  if (!clean) return nombre;
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export const PersonalAlitasModal: React.FC<PersonalAlitasModalProps> = ({
  isOpen,
  onClose,
  alitasPersonales,
  cantidadesPorProducto,
  onAdjustDirectProductQty,
}) => {
  const [flavorQuery, setFlavorQuery] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setFlavorQuery('');
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const prices = alitasPersonales.map((p) => Number(p.precio));
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
  const personalPriceLabel =
    prices.length === 0
      ? ''
      : minPrice === maxPrice
      ? `S/ ${minPrice.toFixed(2)} c/u`
      : `Desde S/ ${minPrice.toFixed(2)}`;

  const trimmedQuery = flavorQuery.trim().toLowerCase();
  const visibleAlitas = trimmedQuery
    ? alitasPersonales.filter((alita) => {
        const displayName = formatPersonalFlavorName(alita.nombre).toLowerCase();
        const rawName = alita.nombre.toLowerCase();
        const descMatch = (alita.descripcion || '').toLowerCase().includes(trimmedQuery);
        return (
          displayName.includes(trimmedQuery) ||
          rawName.includes(trimmedQuery) ||
          descMatch
        );
      })
    : alitasPersonales;

  const totalQty = alitasPersonales.reduce(
    (acc, p) => acc + (cantidadesPorProducto.get(Number(p.id)) || 0),
    0
  );
  const totalSubtotal = alitasPersonales.reduce(
    (acc, p) => acc + (cantidadesPorProducto.get(Number(p.id)) || 0) * Number(p.precio),
    0
  );

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#0D0D0D]/85 backdrop-blur-md z-[60] nikkei-backdrop-enter"
      />
      <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center md:p-4 pointer-events-none">
        <section
          role="dialog"
          aria-modal="true"
          aria-label="Elegir sabor de Alitas Personales"
          className="pointer-events-auto nikkei-modal-enter w-full max-w-2xl flex flex-col max-h-[88dvh] bg-[#0D0D0D] text-[#F4EFE6] rounded-t-2xl md:rounded-2xl shadow-[0_24px_70px_rgba(0,0,0,0.9)] overflow-hidden border border-white/12"
        >
          {/* Drag Handle (móvil) */}
          <div className="w-full flex items-center justify-center pt-3 pb-1 md:hidden bg-[#111111] shrink-0">
            <div className="w-12 h-1.5 rounded-full bg-white/20" />
          </div>

          {/* Cabecera Editorial */}
          <header className="relative bg-[#111111] border-b border-white/10 shrink-0 px-5 pt-3.5 pb-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-xl sm:text-2xl leading-tight font-bold text-white">
                  Alitas Personales
                </h2>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1">
                  {personalPriceLabel && (
                    <span className="font-mono-ui tabular-nums text-sm font-semibold text-[#F4EFE6]">
                      {personalPriceLabel}
                    </span>
                  )}
                  <span className="text-xs text-emerald-400 font-medium inline-flex items-center gap-1">
                    <CheckCircle size={13} weight="regular" className="shrink-0" />
                    <span>Incluye papas fritas</span>
                  </span>
                </div>

                <p className="text-xs text-[#A8A29E] mt-1">
                  5 alitas por porción · elige 1 o más sabores
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar Alitas Personales"
                className="w-9 h-9 shrink-0 rounded-full bg-white/[0.06] hover:bg-white/12 text-zinc-300 hover:text-white flex items-center justify-center transition-colors active:scale-[0.98] cursor-pointer border border-white/10"
              >
                <X size={18} weight="regular" />
              </button>
            </div>
          </header>

          {/* Cuerpo Scrollable (flujo en bloque space-y-3.5) */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 space-y-3.5 custom-scrollbar nikkei-soft-reveal">
            {alitasPersonales.length > 6 && (
              <div className="relative">
                <MagnifyingGlass
                  size={15}
                  weight="bold"
                  className="text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="text"
                  value={flavorQuery}
                  onChange={(e) => setFlavorQuery(e.target.value)}
                  placeholder="Buscar sabor..."
                  aria-label="Buscar sabor"
                  className="w-full bg-[#1C1C1F] border border-white/12 focus:border-[#E51B1B] rounded-lg pl-9 pr-8 py-2 text-xs text-[#F4EFE6] placeholder:text-zinc-500 outline-none transition-colors"
                />
                {flavorQuery && (
                  <button
                    type="button"
                    onClick={() => setFlavorQuery('')}
                    aria-label="Limpiar búsqueda de sabor"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-0.5 cursor-pointer"
                  >
                    <X size={14} weight="bold" />
                  </button>
                )}
              </div>
            )}

            {visibleAlitas.length === 0 ? (
              <div className="rounded-xl bg-[#141414] border border-white/10 p-6 text-center">
                <p className="text-xs text-[#A8A29E]">
                  No encontramos sabores que coincidan con &ldquo;{flavorQuery}&rdquo;.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {visibleAlitas.map((alita) => {
                  const pid = Number(alita.id);
                  const qty = cantidadesPorProducto.get(pid) || 0;
                  const displayName = formatPersonalFlavorName(alita.nombre);
                  const imgSrc = getProductoImagen(alita);
                  const isDefaultImg = isDefaultProductImage(imgSrc);
                  const showPhoto = !isDefaultImg && !brokenImages[pid];
                  const canQuickAdd = qty === 0;

                  return (
                    <article
                      key={alita.id}
                      className={`group flex flex-col rounded-xl border overflow-hidden transition-all duration-150 ${
                        qty > 0
                          ? 'bg-[#1B1212] border-[#E51B1B] ring-1 ring-[#E51B1B]/40'
                          : 'bg-[#141414] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <button
                        type="button"
                        disabled={!canQuickAdd}
                        onClick={() => {
                          if (canQuickAdd) {
                            onAdjustDirectProductQty(alita, 1);
                          }
                        }}
                        aria-label={canQuickAdd ? `Agregar ${alita.nombre}` : displayName}
                        className={`flex-1 flex flex-col text-left ${
                          canQuickAdd ? 'cursor-pointer' : 'cursor-default'
                        }`}
                      >
                        <div
                          className={`relative w-full aspect-[4/3] overflow-hidden shrink-0 ${
                            showPhoto ? 'bg-[#0D0D0D]' : 'bg-[#19191C]'
                          }`}
                        >
                          {showPhoto ? (
                            <img
                              src={imgSrc}
                              alt={alita.nombre}
                              loading="lazy"
                              onError={() =>
                                setBrokenImages((prev) =>
                                  prev[pid] ? prev : { ...prev, [pid]: true }
                                )
                              }
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <div className="w-11 h-11 rounded-lg bg-[#E51B1B]/12 border border-[#E51B1B]/25 flex items-center justify-center">
                                <span className="font-display text-[10px] font-extrabold tracking-tight text-[#E51B1B]/80">
                                  UMĀSHI
                                </span>
                              </div>
                            </div>
                          )}

                          {qty > 0 && (
                            <span className="absolute top-1.5 right-1.5 bg-[#E51B1B] text-white font-mono-ui tabular-nums text-[11px] font-bold px-2 py-0.5 rounded-full shadow-md">
                              ×{qty}
                            </span>
                          )}
                        </div>

                        <div className="p-2.5 pb-0 flex-1 flex flex-col">
                          <h3 className="text-xs sm:text-[13px] font-semibold text-white leading-snug line-clamp-1">
                            {displayName}
                          </h3>
                          {alita.descripcion && (
                            <p className="text-[11px] text-[#A8A29E] leading-snug line-clamp-2 mt-0.5">
                              {alita.descripcion}
                            </p>
                          )}
                        </div>
                      </button>

                      <div className="p-2.5 pt-2">
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => onAdjustDirectProductQty(alita, 1)}
                            aria-label={`Agregar ${alita.nombre}`}
                            className="w-full bg-white/[0.08] hover:bg-[#E51B1B] text-[#F4EFE6] hover:text-white py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                          >
                            <Plus size={12} weight="bold" />
                            <span>Agregar</span>
                          </button>
                        ) : (
                          <div className="w-full flex items-center justify-between bg-[#0D0D0D] border border-white/15 rounded-lg p-0.5">
                            <button
                              type="button"
                              onClick={() => onAdjustDirectProductQty(alita, -1)}
                              aria-label={`Disminuir ${alita.nombre}`}
                              className="w-7 h-7 rounded-md flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 active:scale-[0.96] transition-colors cursor-pointer"
                            >
                              <Minus size={12} weight="bold" />
                            </button>
                            <span className="font-mono-ui tabular-nums text-xs font-bold text-white">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onAdjustDirectProductQty(alita, 1)}
                              aria-label={`Aumentar ${alita.nombre}`}
                              className="w-7 h-7 rounded-md flex items-center justify-center bg-[#E51B1B] hover:bg-[#C41414] text-white active:scale-[0.96] transition-colors cursor-pointer"
                            >
                              <Plus size={12} weight="bold" />
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pie Fijo */}
          <footer className="bg-[#111111] border-t border-white/10 px-5 py-3.5 flex flex-col gap-2.5 shrink-0">
            <div className="flex items-center justify-between gap-2 text-xs">
              {totalQty > 0 ? (
                <>
                  <span className="text-emerald-400 font-medium flex items-center gap-1.5">
                    <CheckCircle size={15} weight="regular" className="shrink-0" />
                    <span>
                      {totalQty} {totalQty === 1 ? 'porción' : 'porciones'} en tu pedido
                    </span>
                  </span>
                  <span className="font-mono-ui tabular-nums text-sm font-semibold text-[#F4EFE6] shrink-0">
                    S/ {totalSubtotal.toFixed(2)}
                  </span>
                </>
              ) : (
                <span className="text-[#A8A29E]">
                  Toca un sabor para agregarlo a tu pedido
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className={`w-full py-3 px-5 rounded-full text-sm font-semibold flex items-center justify-center transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                totalQty > 0
                  ? 'bg-[#E51B1B] hover:bg-[#C41414] text-white shadow-[0_6px_20px_rgba(229,27,27,0.3)]'
                  : 'bg-[#1C1C1F] hover:bg-[#272727] border border-white/15 text-[#F4EFE6]'
              }`}
            >
              {totalQty > 0 ? 'Listo · Continuar' : 'Cerrar'}
            </button>
          </footer>
        </section>
      </div>
    </>
  );
};
