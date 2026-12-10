import React, { useEffect } from 'react';
import {
  CheckCircle,
  ForkKnife,
  Info,
  Minus,
  NotePencil,
  Plus,
  ShareNetwork,
  ShoppingCartSimple,
  Snowflake,
  ThermometerSimple,
  X,
} from '@phosphor-icons/react';
import type { Producto, OpcionProducto } from '../types/landing';
import {
  getProductoImagen,
  isDefaultProductImage,
  UMASHI_IMAGES,
} from '../data/umashiImagenes';
import {
  getChoiceGroups,
  getFixedOptions,
  cleanFlavorDisplayName,
  cleanOptionGroupLabel,
  type BeverageTemp,
  type BeverageTempRequirement,
} from './cartaUtils';

export interface ProductCustomizerModalProps {
  customizingProduct: Producto | null;
  editingCartItemId: string | null;
  activeGroupIdx: number;
  setActiveGroupIdx: (idx: number) => void;
  groupSelections: Record<number, Record<number, number>>;
  itemModalNote: string;
  setItemModalNote: (note: string) => void;
  beverageTempReq: BeverageTempRequirement;
  beverageTemp: BeverageTemp | null;
  setBeverageTemp: (temp: BeverageTemp) => void;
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
  beverageTempReq,
  beverageTemp,
  setBeverageTemp,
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
  const missingFlavors = Math.max(
    0,
    modalValidation.totalRequired - modalValidation.totalSelected
  );
  const missingBeverageTemp = beverageTempReq.required && !beverageTemp;

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#000000]/85 backdrop-blur-md z-50 nikkei-backdrop-enter"
      />
      <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 pointer-events-none">
        <section
          role="dialog"
          aria-modal="true"
          aria-label={`Personalizar ${customizingProduct.nombre}`}
          className="pointer-events-auto nikkei-modal-enter w-full max-w-2xl md:max-w-xl flex flex-col max-h-[85dvh] bg-[#181818] rounded-t-3xl md:rounded-3xl shadow-[0_-8px_32px_rgba(0,0,0,0.85)] overflow-hidden border border-white/10"
        >
          {/* Drag Handle (móvil) */}
          <div className="w-full flex items-center justify-center pt-3 pb-1 md:hidden shrink-0">
            <div className="w-12 h-1.5 rounded-full bg-white/20" />
          </div>

          {/* Cabecera del Modal */}
          <header className="px-5 pt-3 pb-3 bg-[#181818] flex flex-col gap-1.5 border-b border-white/10 shrink-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-2xl leading-tight font-semibold text-[#F5F2EB]">
                    {customizingProduct.nombre}
                  </h2>
                  {onShareProduct && (
                    <button
                      type="button"
                      onClick={() => onShareProduct(customizingProduct)}
                      aria-label="Compartir este plato"
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-[#E2C285] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                    >
                      <ShareNetwork size={16} weight="regular" />
                    </button>
                  )}
                </div>
                {getFixedOptions(customizingProduct).length > 0 && (
                  <span className="text-xs text-emerald-400 mt-1 font-medium flex items-center gap-1">
                    <CheckCircle size={14} weight="regular" className="shrink-0" />
                    <span>Incluye: {getFixedOptions(customizingProduct).join(' + ')}</span>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar personalización"
                className="w-9 h-9 rounded-full bg-[#1F1F1F] hover:bg-[#272727] text-zinc-400 hover:text-white flex items-center justify-center transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer border border-white/10"
              >
                <X size={18} weight="regular" />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs text-zinc-400">
                {activeChoiceGroups.length > 0
                  ? 'Elige tus sabores favoritos.'
                  : 'Elige si deseas tu bebida helada o sin helar.'}
              </p>
              <span className="font-mono-ui tabular-nums text-base text-[#E2C285] font-semibold tracking-tight shrink-0 ml-2">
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
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase flex items-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                        isCurrent
                          ? 'bg-[#D91A2A] text-white shadow'
                          : isDone
                          ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
                          : 'bg-[#1F1F1F] text-zinc-400 hover:text-white border border-white/10'
                      }`}
                    >
                      <span>
                        {idx + 1}. {cleanOptionGroupLabel(grp.nombre_grupo, grp.categoria_nombre, grp.cantidad_max)}
                      </span>
                      <span className="font-mono-ui tabular-nums px-1.5 py-0.5 rounded bg-black/30 text-xs">
                        {gSum}/{gMax}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Barra de Progreso y Badge interactivo */}
            {currentOptionGroup && (
              <div className="mt-1 p-2.5 rounded-xl bg-[#1F1F1F] border border-white/10 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <ForkKnife size={16} weight="regular" className="text-[#E2C285]" />
                    <span className="text-xs text-zinc-200 uppercase tracking-wider font-semibold">
                      {cleanOptionGroupLabel(
                        currentOptionGroup.nombre_grupo,
                        currentOptionGroup.categoria_nombre,
                        currentOptionGroup.cantidad_max
                      )}
                    </span>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wider ${
                      currentGroupSelectedCount === currentGroupMax
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    <span className="font-mono-ui tabular-nums">
                      {currentGroupSelectedCount} / {currentGroupMax} seleccionados
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-[#000000] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#D91A2A] rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ width: `${currentGroupProgressPct}%` }}
                  />
                </div>
              </div>
            )}
          </header>

          {/* Lista Desplazable de Sabores Reales */}
          <div
            key={activeGroupIdx}
            className="flex-1 min-h-0 overflow-y-auto px-4 py-3 flex flex-col gap-2.5 custom-scrollbar nikkei-soft-reveal"
          >
            {currentGroupCandidates.map((saborProd) => {
              const sid = Number(saborProd.id);
              const count = currentGroupSelectedMap[sid] || 0;
              const isSelected = count > 0;
              const displayName = cleanFlavorDisplayName(saborProd.nombre);
              const imgSrc = getProductoImagen(saborProd);
              const isDefaultImg = isDefaultProductImage(imgSrc);

              return (
                <article
                  key={saborProd.id}
                  className={`p-2.5 rounded-xl flex items-center justify-between gap-3 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] border ${
                    isSelected
                      ? 'bg-[#1F1F1F] border-[#D91A2A]/50 shadow-[0_0_16px_rgba(217,26,42,0.15)]'
                      : 'bg-[#181818] border-white/10 hover:bg-[#1F1F1F]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <div
                      className={`relative w-14 h-14 rounded-lg overflow-hidden shrink-0 shadow-sm ${
                        isDefaultImg ? 'bg-[#E51B1B]' : 'bg-[#000000]'
                      }`}
                    >
                      <img
                        className={`w-full h-full ${isDefaultImg ? 'object-contain' : 'object-cover'}`}
                        src={imgSrc}
                        alt={displayName}
                        loading="lazy"
                        onError={(e) => {
                          if (e.currentTarget.src.endsWith(UMASHI_IMAGES.productoDefault)) return;
                          e.currentTarget.src = UMASHI_IMAGES.productoDefault;
                          e.currentTarget.style.objectFit = 'contain';
                          e.currentTarget.style.backgroundColor = '#E51B1B';
                        }}
                      />
                      {isSelected && (
                        <span className="font-mono-ui tabular-nums absolute bottom-0 right-0 px-1.5 py-0.5 bg-[#D91A2A] text-white text-xs font-bold rounded-tl-md">
                          x{count}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col min-w-0 pr-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-sm sm:text-base font-semibold text-white line-clamp-2 leading-snug break-words">
                          {displayName}
                        </h3>
                        {saborProd.etiqueta_web && (
                          <span className="px-1.5 py-0.5 rounded bg-white/5 text-[#E2C285] border border-[#E2C285]/20 text-xs uppercase font-semibold">
                            {saborProd.etiqueta_web}
                          </span>
                        )}
                      </div>
                      {saborProd.descripcion && (
                        <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">
                          {saborProd.descripcion}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Selector Numérico - / + */}
                  <div className="flex items-center bg-[#000000] border border-white/10 rounded-lg p-0.5 shrink-0 shadow-inner">
                    <button
                      type="button"
                      disabled={count <= 0}
                      onClick={() =>
                        onAdjustOptionQty(activeGroupIdx, sid, -1, currentGroupMax)
                      }
                      aria-label={`Disminuir ${displayName}`}
                      className={`w-8 h-8 rounded-md flex items-center justify-center transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        count > 0
                          ? 'bg-[#181818] text-zinc-200 hover:bg-[#1F1F1F] active:scale-[0.98] cursor-pointer'
                          : 'bg-[#181818]/30 text-zinc-600 cursor-not-allowed'
                      }`}
                    >
                      <Minus size={14} weight="bold" />
                    </button>

                    <span
                      className={`font-mono-ui tabular-nums w-7 text-center text-sm font-semibold ${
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
                      className={`w-8 h-8 rounded-md flex items-center justify-center transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        currentGroupSelectedCount >= currentGroupMax
                          ? 'bg-[#181818]/30 text-zinc-600 cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#D91A2A] text-white hover:bg-[#B91C1C] active:scale-[0.98] cursor-pointer shadow-sm'
                          : 'bg-[#181818] hover:bg-[#1F1F1F] text-zinc-200 active:scale-[0.98] cursor-pointer'
                      }`}
                    >
                      <Plus size={14} weight="bold" />
                    </button>
                  </div>
                </article>
              );
            })}

            {/* Selector Obligatorio de Temperatura de Bebida (Helada / Sin helar) */}
            {beverageTempReq.required && (
              <div className="mt-1 p-3 rounded-2xl bg-[#1F1F1F] border border-white/10 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-zinc-200 uppercase tracking-wider font-semibold">
                    {beverageTempReq.isCombo
                      ? `¿Cómo deseas la bebida (${beverageTempReq.label})? *`
                      : '¿Cómo deseas tu bebida? *'}
                  </span>
                  {!beverageTemp && (
                    <span className="px-2 py-0.5 rounded bg-white/5 text-[#E2C285] border border-[#E2C285]/20 text-[10px] uppercase font-bold tracking-wider shrink-0">
                      Obligatorio
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setBeverageTemp('Helada')}
                    aria-pressed={beverageTemp === 'Helada'}
                    className={`py-3 px-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer border ${
                      beverageTemp === 'Helada'
                        ? 'bg-[#1F1F1F] border-[#E2C285] text-[#E2C285] shadow-[0_0_16px_rgba(226,194,133,0.18)]'
                        : 'bg-[#181818] border-white/10 text-zinc-300 hover:bg-[#272727] hover:text-white'
                    }`}
                  >
                    <Snowflake
                      size={18}
                      weight={beverageTemp === 'Helada' ? 'fill' : 'regular'}
                    />
                    <span>Helada</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBeverageTemp('Sin helar')}
                    aria-pressed={beverageTemp === 'Sin helar'}
                    className={`py-3 px-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer border ${
                      beverageTemp === 'Sin helar'
                        ? 'bg-[#1F1F1F] border-[#E2C285] text-[#E2C285] shadow-[0_0_16px_rgba(226,194,133,0.18)]'
                        : 'bg-[#181818] border-white/10 text-zinc-300 hover:bg-[#272727] hover:text-white'
                    }`}
                  >
                    <ThermometerSimple
                      size={18}
                      weight={beverageTemp === 'Sin helar' ? 'fill' : 'regular'}
                    />
                    <span>Sin helar</span>
                  </button>
                </div>
              </div>
            )}

            {/* Campo de Nota Especial del Plato */}
            <div className="mt-2 pt-2 flex flex-col gap-1.5 pb-2">
              <label
                htmlFor="item-kitchen-note"
                className="flex items-center gap-1.5 text-xs text-zinc-300 uppercase tracking-wider font-semibold"
              >
                <NotePencil size={16} weight="regular" className="text-[#E2C285]" />
                <span>Nota especial para cocina (opcional)</span>
              </label>
              <div className="w-full rounded-xl bg-[#000000] border border-white/10 p-2.5 focus-within:border-white/25 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-inner">
                <textarea
                  id="item-kitchen-note"
                  value={itemModalNote}
                  onChange={(e) => setItemModalNote(e.target.value)}
                  placeholder={
                    activeChoiceGroups.length > 0
                      ? 'Ej. sin ajonjolí, salsa acevichada aparte...'
                      : 'Ej. con vaso adicional, poco hielo...'
                  }
                  rows={2}
                  className="w-full bg-transparent text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none resize-none"
                />
              </div>
            </div>
          </div>

          {/* Footer Sticky de Confirmación */}
          <footer className="p-4 bg-[#181818] shadow-[0_-4px_20px_rgba(0,0,0,0.5)] flex flex-col gap-2 border-t border-white/10">
            <div className="flex items-center justify-between px-1">
              {modalValidation.isComplete ? (
                <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                  <CheckCircle size={16} weight="regular" />
                  <span>¡Selección completa! Listo para agregar al pedido.</span>
                </span>
              ) : (
                <span className="text-xs text-[#E2C285] flex items-center gap-1.5">
                  <Info size={16} weight="regular" />
                  <span>
                    {missingFlavors > 0
                      ? `Falta elegir ${missingFlavors} ${
                          missingFlavors === 1 ? 'opción' : 'opciones'
                        }`
                      : missingBeverageTemp
                      ? 'Elige si deseas tu bebida Helada o Sin helar'
                      : 'Completa las opciones requeridas'}
                  </span>
                </span>
              )}
              {modalValidation.totalRequired > 0 && (
                <span className="font-mono-ui tabular-nums text-xs text-zinc-400">
                  {modalValidation.totalSelected}/{modalValidation.totalRequired} total
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onConfirmCustomProduct}
              className={`w-full py-3.5 px-4 rounded-full text-sm font-semibold flex items-center justify-between transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                modalValidation.isComplete
                  ? 'bg-[#D91A2A] hover:bg-[#B91C1C] text-white shadow-[0_4px_24px_rgba(217,26,42,0.4)]'
                  : 'bg-[#1F1F1F] text-zinc-500 border border-white/10 cursor-not-allowed'
              }`}
            >
              <span className="flex items-center gap-2">
                <ShoppingCartSimple size={20} weight="regular" />
                <span>
                  {modalValidation.isComplete
                    ? editingCartItemId
                      ? 'Guardar Cambios'
                      : 'Agregar al Pedido'
                    : missingFlavors > 0
                    ? `Elegir ${missingFlavors} más`
                    : 'Elige Helada o Sin helar'}
                </span>
              </span>
              <span className="font-mono-ui tabular-nums text-base font-semibold">
                S/ {Number(customizingProduct.precio).toFixed(2)}
              </span>
            </button>
          </footer>
        </section>
      </div>
    </>
  );
};
