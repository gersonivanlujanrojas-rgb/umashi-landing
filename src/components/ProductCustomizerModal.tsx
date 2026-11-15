import React, { useEffect } from 'react';
import type { Producto, OpcionProducto } from '../types/landing';
import { getProductoImagen } from '../data/umashiImagenes';
import { getChoiceGroups, getFixedOptions, cleanFlavorDisplayName } from './cartaUtils';

export interface ProductCustomizerModalProps {
  customizingProduct: Producto | null;
  editingCartItemId: string | null;
  activeGroupIdx: number;
  setActiveGroupIdx: (idx: number) => void;
  groupSelections: Record<number, Record<number, number>>;
  itemModalNote: string;
  setItemModalNote: (note: string) => void;
  onClose: () => void;
  onAdjustOptionQty: (groupIdx: number, optionProdId: number, delta: number, maxAllowed: number) => void;
  onConfirmCustomProduct: () => void;
  modalValidation: {
    isComplete: boolean;
    totalSelected: number;
    totalRequired: number;
    remainingInActive: number;
    firstIncompleteIdx: number;
  };
  getCandidateProductsForOption: (op: OpcionProducto) => Producto[];
  onShareProduct?: (prod: Producto) => void;
}

export const ProductCustomizerModal: React.FC<ProductCustomizerModalProps> = ({
  customizingProduct,
  editingCartItemId,
  activeGroupIdx,
  setActiveGroupIdx,
  groupSelections,
  itemModalNote,
  setItemModalNote,
  onClose,
  onAdjustOptionQty,
  onConfirmCustomProduct,
  modalValidation,
  getCandidateProductsForOption,
  onShareProduct,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (customizingProduct) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [customizingProduct, onClose]);

  if (!customizingProduct) return null;

  const activeChoiceGroups = getChoiceGroups(customizingProduct);
  const currentOptionGroup = activeChoiceGroups[activeGroupIdx] || null;
  const currentGroupCandidates = currentOptionGroup
    ? getCandidateProductsForOption(currentOptionGroup)
    : [];
  const currentGroupMax = currentOptionGroup ? Number(currentOptionGroup.cantidad_max) || 1 : 1;
  const currentGroupSelectedMap = groupSelections[activeGroupIdx] || {};
  const currentGroupSelectedCount = Object.values(currentGroupSelectedMap).reduce((a, b) => a + b, 0);
  const currentGroupProgressPct = Math.min(
    100,
    Math.round((currentGroupSelectedCount / Math.max(1, currentGroupMax)) * 100)
  );

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#09090B]/85 backdrop-blur-md z-50 nikkei-backdrop-enter"
      />
      <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 pointer-events-none">
        <section
          role="dialog"
          aria-modal="true"
          aria-label={`Personalizar ${customizingProduct.nombre}`}
          className="pointer-events-auto nikkei-modal-enter w-full max-w-2xl md:max-w-xl flex flex-col max-h-[88vh] md:max-h-[85vh] bg-[#111217] rounded-t-3xl md:rounded-3xl shadow-[0_-8px_32px_rgba(0,0,0,0.85)] overflow-hidden border border-white/[0.08]"
        >
          {/* Drag Handle (móvil) */}
          <div className="w-full flex items-center justify-center pt-3 pb-1 md:hidden">
            <div className="w-12 h-1.5 rounded-full bg-white/20" />
          </div>

          {/* Cabecera del Modal */}
          <header className="px-5 pt-3 pb-3 bg-[#111217] flex flex-col gap-1.5 border-b border-white/[0.08]">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-['Cormorant_Garamond',Georgia,serif] text-[24px] sm:text-[26px] leading-tight font-semibold text-[#F5F2EB]">
                    {customizingProduct.nombre}
                  </h2>
                  {onShareProduct && (
                    <button
                      type="button"
                      onClick={() => onShareProduct(customizingProduct)}
                      aria-label="Compartir este plato"
                      className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-[#E2C285] transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">share</span>
                    </button>
                  )}
                </div>
                {getFixedOptions(customizingProduct).length > 0 && (
                  <span className="text-[11px] text-emerald-400 mt-1 font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">check_circle</span>
                    <span>Incluye: {getFixedOptions(customizingProduct).join(' + ')}</span>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar personalización"
                className="w-9 h-9 rounded-full bg-[#14161D] hover:bg-[#181A24] text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer border border-white/[0.08]"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-[12px] text-zinc-400">
                Elige tus sabores favoritos (puedes repetir los que más te gusten).
              </p>
              <span className="tabular-nums text-[16px] text-[#E2C285] font-semibold tracking-tight shrink-0 ml-2">
                S/ {Number(customizingProduct.precio).toFixed(2)}
              </span>
            </div>

            {/* Pestañas si el combo tiene más de 1 grupo de opciones */}
            {activeChoiceGroups.length > 1 && (
              <div className="flex gap-2 mt-1.5 overflow-x-auto hide-scrollbar">
                {activeChoiceGroups.map((grp, idx) => {
                  const gSum = Object.values(groupSelections[idx] || {}).reduce(
                    (a, b) => a + b,
                    0
                  );
                  const gMax = Number(grp.cantidad_max) || 1;
                  const isDone = gSum === gMax;
                  const isCurrent = activeGroupIdx === idx;
                  return (
                    <button
                      key={grp.id || idx}
                      type="button"
                      onClick={() => setActiveGroupIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase flex items-center gap-1.5 transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-[#D91A2A] text-white shadow'
                          : isDone
                          ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
                          : 'bg-[#14161D] text-zinc-400 hover:text-white border border-white/[0.06]'
                      }`}
                    >
                      <span>
                        {idx + 1}. {grp.nombre_grupo || 'Opciones'}
                      </span>
                      <span className="px-1.5 py-0.2 rounded bg-black/30 text-[10px]">
                        {gSum}/{gMax}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Barra de Progreso y Badge interactivo */}
            {currentOptionGroup && (
              <div className="mt-1 p-2.5 rounded-xl bg-[#14161D] border border-white/[0.06] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#E2C285] text-base">
                      restaurant
                    </span>
                    <span className="text-[11px] text-zinc-200 uppercase tracking-wider font-semibold">
                      {currentOptionGroup.nombre_grupo || 'Selección de Sabores'}
                    </span>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wider ${
                      currentGroupSelectedCount === currentGroupMax
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    <span>
                      {currentGroupSelectedCount} / {currentGroupMax} seleccionados
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-[#09090B] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#E2C285] to-[#D91A2A] rounded-full transition-all duration-300"
                    style={{ width: `${currentGroupProgressPct}%` }}
                  />
                </div>
              </div>
            )}
          </header>

          {/* Lista Desplazable de Sabores Reales */}
          <div
            key={activeGroupIdx}
            className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2.5 custom-scrollbar nikkei-soft-reveal"
          >
            {currentGroupCandidates.map((saborProd) => {
              const sid = Number(saborProd.id);
              const count = currentGroupSelectedMap[sid] || 0;
              const isSelected = count > 0;
              const displayName = cleanFlavorDisplayName(saborProd.nombre);
              const imgSrc = getProductoImagen(saborProd);

              return (
                <article
                  key={saborProd.id}
                  className={`p-2.5 rounded-xl flex items-center justify-between gap-3 transition-all border ${
                    isSelected
                      ? 'bg-[#14161D] border-[#D91A2A]/40 shadow-[0_0_16px_rgba(217,26,42,0.15)]'
                      : 'bg-[#111217] border-white/[0.06] hover:bg-[#14161D]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 shadow-sm bg-[#09090B]">
                      <img
                        className="w-full h-full object-cover"
                        src={imgSrc}
                        alt={displayName}
                        loading="lazy"
                      />
                      {isSelected && (
                        <span className="absolute bottom-0 right-0 px-1.5 py-0.5 bg-[#D91A2A] text-white text-[11px] font-bold rounded-tl-md">
                          x{count}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col min-w-0 pr-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-[15px] font-semibold text-white truncate">
                          {displayName}
                        </h3>
                        {saborProd.etiqueta_web && (
                          <span className="px-1.5 py-0.5 rounded bg-white/5 text-[#E2C285] border border-[#E2C285]/20 text-[10px] uppercase font-semibold">
                            {saborProd.etiqueta_web}
                          </span>
                        )}
                      </div>
                      {saborProd.descripcion && (
                        <p className="text-[12px] text-zinc-400 line-clamp-1 mt-0.5">
                          {saborProd.descripcion}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Selector Numérico - / + */}
                  <div className="flex items-center bg-[#09090B] border border-white/[0.08] rounded-lg p-0.5 shrink-0 shadow-inner">
                    <button
                      type="button"
                      disabled={count <= 0}
                      onClick={() =>
                        onAdjustOptionQty(activeGroupIdx, sid, -1, currentGroupMax)
                      }
                      aria-label={`Disminuir ${displayName}`}
                      className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                        count > 0
                          ? 'bg-[#14161D] text-zinc-200 hover:bg-[#181A24] active:scale-95 cursor-pointer'
                          : 'bg-[#14161D]/30 text-zinc-600 cursor-not-allowed'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">remove</span>
                    </button>

                    <span
                      className={`w-7 text-center text-[13px] font-semibold tabular-nums ${
                        isSelected ? 'text-[#E2C285]' : 'text-zinc-400'
                      }`}
                    >
                      {count}
                    </span>

                    <button
                      type="button"
                      disabled={currentGroupSelectedCount >= currentGroupMax}
                      onClick={() =>
                        onAdjustOptionQty(activeGroupIdx, sid, 1, currentGroupMax)
                      }
                      aria-label={`Aumentar ${displayName}`}
                      className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                        currentGroupSelectedCount >= currentGroupMax
                          ? 'bg-[#14161D]/30 text-zinc-600 cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#D91A2A] text-white hover:bg-[#B91C1C] active:scale-95 cursor-pointer shadow-sm'
                          : 'bg-[#14161D] hover:bg-[#181A24] text-zinc-200 active:scale-95 cursor-pointer'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">add</span>
                    </button>
                  </div>
                </article>
              );
            })}

            {/* Campo de Nota Especial del Plato */}
            <div className="mt-2 pt-2 flex flex-col gap-1.5 pb-2">
              <label
                htmlFor="item-kitchen-note"
                className="flex items-center gap-1.5 text-[11px] text-zinc-300 uppercase tracking-wider font-semibold"
              >
                <span className="material-symbols-outlined text-sm text-[#E2C285]">
                  edit_note
                </span>
                <span>Nota especial para cocina (opcional)</span>
              </label>
              <div className="w-full rounded-xl bg-[#09090B] border border-white/[0.08] p-2.5 focus-within:border-white/[0.22] transition-colors shadow-inner">
                <textarea
                  id="item-kitchen-note"
                  value={itemModalNote}
                  onChange={(e) => setItemModalNote(e.target.value)}
                  placeholder="Ej. sin ajonjolí, salsa acevichada aparte..."
                  rows={2}
                  className="w-full bg-transparent text-[12px] text-zinc-200 placeholder:text-zinc-500 focus:outline-none resize-none"
                />
              </div>
            </div>
          </div>

          {/* Footer Sticky de Confirmación */}
          <footer className="p-4 bg-[#111217]/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.5)] flex flex-col gap-2 border-t border-white/[0.08]">
            <div className="flex items-center justify-between px-1">
              {modalValidation.isComplete ? (
                <span className="text-[12px] text-emerald-400 font-medium flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">check_circle</span>
                  <span>¡Selección completa! Listo para agregar al pedido.</span>
                </span>
              ) : (
                <span className="text-[12px] text-[#E2C285] flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">info</span>
                  <span>
                    Falta elegir{' '}
                    {modalValidation.totalRequired - modalValidation.totalSelected}{' '}
                    {modalValidation.totalRequired - modalValidation.totalSelected === 1
                      ? 'opción'
                      : 'opciones'}
                  </span>
                </span>
              )}
              <span className="text-[11px] text-zinc-400">
                {modalValidation.totalSelected}/{modalValidation.totalRequired} total
              </span>
            </div>

            <button
              type="button"
              onClick={onConfirmCustomProduct}
              className={`w-full py-3.5 px-4 rounded-full text-[14px] font-semibold flex items-center justify-between transition-all cursor-pointer ${
                modalValidation.isComplete
                  ? 'bg-[#D91A2A] hover:bg-[#B91C1C] text-white shadow-[0_4px_24px_rgba(217,26,42,0.4)] active:scale-[0.99]'
                  : 'bg-[#14161D] text-zinc-500 border border-white/[0.06] cursor-not-allowed'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined text-xl">
                  shopping_cart_checkout
                </span>
                <span>
                  {modalValidation.isComplete
                    ? editingCartItemId
                      ? 'Guardar Cambios'
                      : 'Agregar al Pedido'
                    : `Elegir ${
                        modalValidation.totalRequired - modalValidation.totalSelected
                      } más`}
                </span>
              </span>
              <span className="tabular-nums text-[15px] font-semibold">
                S/ {Number(customizingProduct.precio).toFixed(2)}
              </span>
            </button>
          </footer>
        </section>
      </div>
    </>
  );
};
