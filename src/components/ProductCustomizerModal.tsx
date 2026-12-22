import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle,
  Info,
  MagnifyingGlass,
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
  beverageTemps: (BeverageTemp | null)[];
  onSetBeverageTempAt: (index: number, temp: BeverageTemp) => void;
  onSetAllBeverageTemps: (temp: BeverageTemp) => void;
  onClose: () => void;
  onAdjustOptionQty: (groupIdx: number, optionProdId: number, delta: number, maxAllowed: number) => void;
  onConfirmCustomProduct: () => void;
  modalValidation: {
    isComplete: boolean;
    totalSelected: number;
    totalRequired: number;
    remainingInActive: number;
    firstIncompleteIdx: number;
    selectedBeveragesCount: number;
    requiredBeveragesCount: number;
  };
  getCandidateProductsForOption: (op: OpcionProducto) => Producto[];
  onShareProduct?: (prod: Producto) => void;
}

function getCleanTabLabel(grp: OpcionProducto): string {
  const cleaned = cleanOptionGroupLabel(
    grp.nombre_grupo,
    grp.categoria_nombre,
    grp.cantidad_max
  );
  if (/alitas/i.test(cleaned)) return 'Alitas';
  if (/makis?/i.test(cleaned)) return 'Makis';
  if (/salsas?/i.test(cleaned)) return 'Salsas';
  return cleaned;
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
  beverageTemps,
  onSetBeverageTempAt,
  onSetAllBeverageTemps,
  onClose,
  onAdjustOptionQty,
  onConfirmCustomProduct,
  modalValidation,
  getCandidateProductsForOption,
  onShareProduct,
}) => {
  const [flavorQuery, setFlavorQuery] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setFlavorQuery('');
  }, [activeGroupIdx, customizingProduct?.id]);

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
  const beverageTabIdx = activeChoiceGroups.length;
  const isBeverageTab = beverageTempReq.required && activeGroupIdx === beverageTabIdx;
  const totalTabs = activeChoiceGroups.length + (beverageTempReq.required ? 1 : 0);

  const currentOptionGroup = !isBeverageTab ? activeChoiceGroups[activeGroupIdx] || null : null;
  const currentGroupCandidates = currentOptionGroup
    ? getCandidateProductsForOption(currentOptionGroup)
    : [];
  const trimmedFlavorQuery = flavorQuery.trim().toLowerCase();
  const visibleCandidates = trimmedFlavorQuery
    ? currentGroupCandidates.filter((p) => {
        const nameMatch = cleanFlavorDisplayName(p.nombre)
          .toLowerCase()
          .includes(trimmedFlavorQuery);
        const descMatch = (p.descripcion || '').toLowerCase().includes(trimmedFlavorQuery);
        return nameMatch || descMatch;
      })
    : currentGroupCandidates;

  const currentGroupMax = currentOptionGroup ? Number(currentOptionGroup.cantidad_max) || 1 : 1;
  const currentGroupSelectedMap = !isBeverageTab ? groupSelections[activeGroupIdx] || {} : {};
  const currentGroupSelectedCount = Object.values(currentGroupSelectedMap).reduce(
    (a, b) => a + b,
    0
  );

  const requiredBevCount = beverageTempReq.required ? Math.max(1, beverageTempReq.count) : 0;
  const selectedBeveragesCount = modalValidation.selectedBeveragesCount;
  const missingFlavors = Math.max(0, modalValidation.totalRequired - modalValidation.totalSelected);
  const missingBeverages = Math.max(0, requiredBevCount - selectedBeveragesCount);

  const totalStepsRequired = modalValidation.totalRequired + requiredBevCount;
  const totalStepsCompleted = modalValidation.totalSelected + selectedBeveragesCount;
  const overallProgressPct = Math.min(
    100,
    Math.round((totalStepsCompleted / Math.max(1, totalStepsRequired)) * 100)
  );

  const fixedOptions = getFixedOptions(customizingProduct);

  const kitchenNoteBlock = (
    <div className="pt-2 flex flex-col gap-1.5">
      <label
        htmlFor="item-kitchen-note"
        className="flex items-center gap-1.5 text-xs text-[#A8A29E] uppercase tracking-wider font-semibold"
      >
        <NotePencil size={15} weight="regular" className="text-[#E51B1B]" />
        <span>Nota especial (opcional)</span>
      </label>
      <input
        id="item-kitchen-note"
        type="text"
        value={itemModalNote}
        onChange={(e) => setItemModalNote(e.target.value)}
        maxLength={120}
        placeholder={
          activeChoiceGroups.length > 0
            ? 'Ej. Sin ajonjolí, salsa acevichada aparte...'
            : 'Ej. Con vaso adicional, poco hielo...'
        }
        className="w-full bg-[#1C1C1F] border border-white/12 focus:border-[#E51B1B] rounded-lg px-3.5 py-2.5 text-sm text-[#F4EFE6] placeholder:text-zinc-500 outline-none transition-colors"
      />
    </div>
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
          aria-label={`Personalizar ${customizingProduct.nombre}`}
          className="pointer-events-auto nikkei-modal-enter w-full max-w-2xl md:max-w-2xl flex flex-col max-h-[88dvh] bg-[#0D0D0D] text-[#F4EFE6] rounded-t-2xl md:rounded-2xl shadow-[0_24px_70px_rgba(0,0,0,0.9)] overflow-hidden border border-white/12"
        >
          {/* Drag Handle (móvil) */}
          <div className="w-full flex items-center justify-center pt-3 pb-1 md:hidden bg-[#111111] shrink-0">
            <div className="w-12 h-1.5 rounded-full bg-white/20" />
          </div>

          {/* Cabecera Editorial */}
          <header className="relative bg-[#111111] border-b border-white/10 shrink-0">
            <div className="px-5 pt-3.5 pb-3.5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-display text-xl sm:text-2xl leading-tight font-bold text-white">
                      {customizingProduct.nombre}
                    </h2>
                    {onShareProduct && (
                      <button
                        type="button"
                        onClick={() => onShareProduct(customizingProduct)}
                        aria-label="Compartir este plato"
                        className="p-1.5 rounded-full bg-white/[0.06] hover:bg-white/12 text-[#A8A29E] hover:text-white transition-colors active:scale-[0.98] cursor-pointer"
                      >
                        <ShareNetwork size={15} weight="regular" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1">
                    <span className="font-mono-ui tabular-nums text-sm font-semibold text-[#F4EFE6]">
                      S/ {Number(customizingProduct.precio).toFixed(2)}
                    </span>
                    {fixedOptions.length > 0 && (
                      <span className="text-xs text-emerald-400 font-medium inline-flex items-center gap-1">
                        <CheckCircle size={13} weight="regular" className="shrink-0" />
                        <span>Incluye {fixedOptions.join(' + ')}</span>
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar personalización"
                  className="w-9 h-9 shrink-0 rounded-full bg-white/[0.06] hover:bg-white/12 text-zinc-300 hover:text-white flex items-center justify-center transition-colors active:scale-[0.98] cursor-pointer border border-white/10"
                >
                  <X size={18} weight="regular" />
                </button>
              </div>

              {/* Pestañas de pasos unificadas (Sabores + Bebidas) */}
              {totalTabs > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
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
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors active:scale-[0.98] cursor-pointer ${
                          isCurrent
                            ? 'bg-[#E51B1B] text-white'
                            : isDone
                            ? 'bg-emerald-500/12 border border-emerald-500/30 text-emerald-300'
                            : 'bg-[#1C1C1F] border border-white/12 text-[#C8C2B8] hover:text-white'
                        }`}
                      >
                        {!isCurrent && isDone && <Check size={12} weight="bold" />}
                        <span>{getCleanTabLabel(grp)}</span>
                        <span className="font-mono-ui tabular-nums opacity-85">
                          {gSum}/{gMax}
                        </span>
                      </button>
                    );
                  })}

                  {beverageTempReq.required && (
                    <button
                      type="button"
                      onClick={() => setActiveGroupIdx(beverageTabIdx)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors active:scale-[0.98] cursor-pointer ${
                        isBeverageTab
                          ? 'bg-[#E51B1B] text-white'
                          : missingBeverages === 0
                          ? 'bg-emerald-500/12 border border-emerald-500/30 text-emerald-300'
                          : 'bg-[#1C1C1F] border border-white/12 text-[#C8C2B8] hover:text-white'
                      }`}
                    >
                      {!isBeverageTab && missingBeverages === 0 ? (
                        <Check size={12} weight="bold" />
                      ) : (
                        <Snowflake size={13} weight="regular" />
                      )}
                      <span>{beverageTempReq.count > 1 ? 'Bebidas' : 'Bebida'}</span>
                      <span className="font-mono-ui tabular-nums opacity-85">
                        {selectedBeveragesCount}/{requiredBevCount}
                      </span>
                    </button>
                  )}
                </div>
              )}

              {/* Línea única limpia de instrucción y conteo del paso actual */}
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-[#C8C2B8] font-medium">
                  {isBeverageTab
                    ? beverageTempReq.count > 1
                      ? `Elige la temperatura de tus ${beverageTempReq.count} bebidas`
                      : 'Elige si deseas tu bebida helada o sin helar'
                    : currentOptionGroup
                    ? `Elige ${currentGroupMax} ${
                        currentGroupMax === 1 ? 'sabor' : 'sabores'
                      } de ${getCleanTabLabel(currentOptionGroup).toLowerCase()}`
                    : 'Personaliza tu pedido'}
                </span>
                <span className="font-mono-ui tabular-nums font-semibold text-[#F4EFE6] shrink-0">
                  {isBeverageTab
                    ? `${selectedBeveragesCount} / ${requiredBevCount}`
                    : `${currentGroupSelectedCount} / ${currentGroupMax}`}
                </span>
              </div>
            </div>

            {/* Barra de progreso fina integrada al borde inferior */}
            <div aria-hidden="true" className="h-[3px] w-full bg-white/[0.08]">
              <div
                className="h-full bg-[#E51B1B] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${overallProgressPct}%` }}
              />
            </div>
          </header>

          {/* Cuerpo Scrollable */}
          <div
            key={activeGroupIdx}
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 space-y-3.5 custom-scrollbar nikkei-soft-reveal"
          >
            {isBeverageTab ? (
              <>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Snowflake size={16} weight="duotone" className="text-[#E51B1B]" />
                    <span className="text-sm font-semibold text-white">
                      {beverageTempReq.label}
                    </span>
                  </div>
                  {beverageTempReq.count > 1 && (
                    <span className="text-xs font-mono-ui text-[#A8A29E]">
                      {beverageTempReq.count} unidades incluidas
                    </span>
                  )}
                </div>

                {beverageTempReq.count <= 1 ? (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => onSetBeverageTempAt(0, 'Helada')}
                      aria-pressed={beverageTemps[0] === 'Helada'}
                      className={`px-4 py-3.5 rounded-xl border flex items-center justify-center gap-2.5 transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                        beverageTemps[0] === 'Helada'
                          ? 'bg-[#E51B1B] border-[#E51B1B] text-white shadow-[0_8px_20px_rgba(229,27,27,0.28)]'
                          : 'bg-[#141414] border-white/12 hover:border-white/30 text-[#F4EFE6]'
                      }`}
                    >
                      <Snowflake
                        size={20}
                        weight="duotone"
                        className={beverageTemps[0] === 'Helada' ? 'text-white' : 'text-[#E51B1B]'}
                      />
                      <span className="text-sm font-bold">Helada</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSetBeverageTempAt(0, 'Sin helar')}
                      aria-pressed={beverageTemps[0] === 'Sin helar'}
                      className={`px-4 py-3.5 rounded-xl border flex items-center justify-center gap-2.5 transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                        beverageTemps[0] === 'Sin helar'
                          ? 'bg-[#E51B1B] border-[#E51B1B] text-white shadow-[0_8px_20px_rgba(229,27,27,0.28)]'
                          : 'bg-[#141414] border-white/12 hover:border-white/30 text-[#F4EFE6]'
                      }`}
                    >
                      <ThermometerSimple
                        size={20}
                        weight="duotone"
                        className={
                          beverageTemps[0] === 'Sin helar' ? 'text-white' : 'text-[#E51B1B]'
                        }
                      />
                      <span className="text-sm font-bold">Sin helar</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {/* Atajos rápidos de 1 toque */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs text-[#A8A29E]">Atajo rápido:</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSetAllBeverageTemps('Helada')}
                          className="px-3 py-1 rounded-full bg-[#1C1C1F] hover:bg-[#E51B1B] border border-white/12 hover:border-[#E51B1B] text-xs font-semibold text-[#F4EFE6] hover:text-white transition-colors cursor-pointer"
                        >
                          Todas heladas
                        </button>
                        <button
                          type="button"
                          onClick={() => onSetAllBeverageTemps('Sin helar')}
                          className="px-3 py-1 rounded-full bg-[#1C1C1F] hover:bg-[#E51B1B] border border-white/12 hover:border-[#E51B1B] text-xs font-semibold text-[#F4EFE6] hover:text-white transition-colors cursor-pointer"
                        >
                          Todas sin helar
                        </button>
                      </div>
                    </div>

                    {/* Lista individual por bebida */}
                    <div className="rounded-xl bg-[#141414] border border-white/10 divide-y divide-white/[0.08] overflow-hidden">
                      {Array.from({ length: beverageTempReq.count }, (_, idx) => {
                        const selectedTemp = beverageTemps[idx] ?? null;
                        return (
                          <div
                            key={idx}
                            className="px-4 py-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <span className="block text-sm font-semibold text-[#F4EFE6]">
                                Bebida {idx + 1}
                              </span>
                              <span className="block text-xs text-[#A8A29E] truncate">
                                {beverageTempReq.label}
                              </span>
                            </div>

                            <div className="inline-flex items-center rounded-full bg-[#0D0D0D] border border-white/12 p-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => onSetBeverageTempAt(idx, 'Helada')}
                                aria-pressed={selectedTemp === 'Helada'}
                                className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                  selectedTemp === 'Helada'
                                    ? 'bg-[#E51B1B] text-white'
                                    : 'text-[#A8A29E] hover:text-white'
                                }`}
                              >
                                <Snowflake size={13} weight="regular" />
                                <span>Helada</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onSetBeverageTempAt(idx, 'Sin helar')}
                                aria-pressed={selectedTemp === 'Sin helar'}
                                className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                  selectedTemp === 'Sin helar'
                                    ? 'bg-[#E51B1B] text-white'
                                    : 'text-[#A8A29E] hover:text-white'
                                }`}
                              >
                                <ThermometerSimple size={13} weight="regular" />
                                <span>Sin helar</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {kitchenNoteBlock}
              </>
            ) : (
              <>
                {/* Buscador discreto si el grupo tiene más de 8 sabores */}
                {currentGroupCandidates.length > 8 && (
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

                {/* Grilla editorial de tarjetas de sabores */}
                {visibleCandidates.length === 0 ? (
                  <div className="rounded-xl bg-[#141414] border border-white/10 p-6 text-center">
                    <p className="text-xs text-[#A8A29E]">
                      No encontramos sabores que coincidan con &ldquo;{flavorQuery}&rdquo;.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {visibleCandidates.map((saborProd) => {
                      const sid = Number(saborProd.id);
                      const count = currentGroupSelectedMap[sid] || 0;
                      const isSelected = count > 0;
                      const isMaxReached = currentGroupSelectedCount >= currentGroupMax;
                      const canQuickAdd = count === 0 && !isMaxReached;
                      const displayName = cleanFlavorDisplayName(saborProd.nombre);
                      const imgSrc = getProductoImagen(saborProd);
                      const isDefaultImg = isDefaultProductImage(imgSrc);
                      const showPhoto = !isDefaultImg && !brokenImages[sid];

                      return (
                        <article
                          key={saborProd.id}
                          className={`group flex flex-col rounded-xl border overflow-hidden transition-all duration-150 ${
                            isSelected
                              ? 'bg-[#1B1212] border-[#E51B1B] ring-1 ring-[#E51B1B]/40'
                              : 'bg-[#141414] border-white/10 hover:border-white/25'
                          }`}
                        >
                          <button
                            type="button"
                            disabled={!canQuickAdd}
                            onClick={() => {
                              if (canQuickAdd) {
                                onAdjustOptionQty(activeGroupIdx, sid, 1, currentGroupMax);
                              }
                            }}
                            aria-label={canQuickAdd ? `Elegir ${displayName}` : displayName}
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
                                  alt={displayName}
                                  loading="lazy"
                                  onError={() =>
                                    setBrokenImages((prev) =>
                                      prev[sid] ? prev : { ...prev, [sid]: true }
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

                              {saborProd.etiqueta_web && (
                                <span className="absolute top-1.5 left-1.5 bg-black/70 backdrop-blur-sm text-[#F4EFE6] text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-md">
                                  {saborProd.etiqueta_web}
                                </span>
                              )}

                              {count > 0 && (
                                <span className="absolute top-1.5 right-1.5 bg-[#E51B1B] text-white font-mono-ui tabular-nums text-[11px] font-bold px-2 py-0.5 rounded-full shadow-md">
                                  ×{count}
                                </span>
                              )}
                            </div>

                            <div className="p-2.5 pb-0 flex-1 flex flex-col">
                              <h3 className="text-xs sm:text-[13px] font-semibold text-white leading-snug line-clamp-2">
                                {displayName}
                              </h3>
                              {saborProd.descripcion && (
                                <p className="text-[11px] text-[#A8A29E] line-clamp-1 mt-0.5">
                                  {saborProd.descripcion}
                                </p>
                              )}
                            </div>
                          </button>

                          <div className="p-2.5 pt-2">
                            {count === 0 ? (
                              <button
                                type="button"
                                disabled={isMaxReached}
                                onClick={() =>
                                  onAdjustOptionQty(activeGroupIdx, sid, 1, currentGroupMax)
                                }
                                aria-label={`Elegir ${displayName}`}
                                className={`w-full py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                                  isMaxReached
                                    ? 'bg-white/[0.03] text-zinc-600 cursor-not-allowed'
                                    : 'bg-white/[0.08] hover:bg-[#E51B1B] text-[#F4EFE6] hover:text-white cursor-pointer'
                                }`}
                              >
                                <Plus size={12} weight="bold" />
                                <span>Elegir</span>
                              </button>
                            ) : (
                              <div className="w-full flex items-center justify-between bg-[#0D0D0D] border border-white/15 rounded-lg p-0.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onAdjustOptionQty(activeGroupIdx, sid, -1, currentGroupMax)
                                  }
                                  aria-label={`Disminuir ${displayName}`}
                                  className="w-7 h-7 rounded-md flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 active:scale-[0.96] transition-colors cursor-pointer"
                                >
                                  <Minus size={12} weight="bold" />
                                </button>
                                <span className="font-mono-ui tabular-nums text-xs font-bold text-white">
                                  {count}
                                </span>
                                <button
                                  type="button"
                                  disabled={isMaxReached}
                                  onClick={() =>
                                    onAdjustOptionQty(activeGroupIdx, sid, 1, currentGroupMax)
                                  }
                                  aria-label={`Aumentar ${displayName}`}
                                  className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
                                    isMaxReached
                                      ? 'text-zinc-600 cursor-not-allowed'
                                      : 'bg-[#E51B1B] hover:bg-[#C41414] text-white active:scale-[0.96] cursor-pointer'
                                  }`}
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

                {!beverageTempReq.required && kitchenNoteBlock}
              </>
            )}
          </div>

          {/* Pie Fijo Inteligente */}
          <footer className="bg-[#111111] border-t border-white/10 px-5 py-3.5 flex flex-col gap-2.5 shrink-0">
            <div className="flex items-center justify-between gap-2 text-xs">
              {modalValidation.isComplete ? (
                <span className="text-emerald-400 font-medium flex items-center gap-1.5">
                  <CheckCircle size={15} weight="regular" className="shrink-0" />
                  <span>Todo listo para agregar</span>
                </span>
              ) : (
                <span className="text-[#C8C2B8] flex items-center gap-1.5">
                  <Info size={15} weight="regular" className="text-[#E51B1B] shrink-0" />
                  <span>
                    {missingFlavors > 0 && missingBeverages > 0
                      ? `Faltan ${missingFlavors} ${
                          missingFlavors === 1 ? 'sabor' : 'sabores'
                        } y ${missingBeverages} ${
                          missingBeverages === 1 ? 'bebida' : 'bebidas'
                        }`
                      : missingFlavors > 0
                      ? `Falta elegir ${missingFlavors} ${
                          missingFlavors === 1 ? 'sabor' : 'sabores'
                        }`
                      : missingBeverages === 1
                      ? 'Elige si deseas tu bebida helada o sin helar'
                      : `Falta elegir temperatura de ${missingBeverages} bebidas`}
                  </span>
                </span>
              )}

              {totalStepsRequired > 0 && (
                <span className="font-mono-ui tabular-nums text-[#A8A29E] shrink-0">
                  {totalStepsCompleted}/{totalStepsRequired}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onConfirmCustomProduct}
              className={`w-full py-3.5 px-5 rounded-full text-sm font-semibold flex items-center justify-between transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                modalValidation.isComplete
                  ? 'bg-[#E51B1B] hover:bg-[#C41414] text-white shadow-[0_6px_20px_rgba(229,27,27,0.3)]'
                  : 'bg-[#1C1C1F] hover:bg-[#272727] border border-white/15 text-[#F4EFE6]'
              }`}
            >
              <span className="flex items-center gap-2">
                {modalValidation.isComplete && <ShoppingCartSimple size={18} weight="bold" />}
                <span>
                  {modalValidation.isComplete
                    ? editingCartItemId
                      ? 'Guardar cambios'
                      : 'Agregar al pedido'
                    : missingFlavors > 0
                    ? `Falta elegir ${missingFlavors} ${
                        missingFlavors === 1 ? 'sabor' : 'sabores'
                      }`
                    : missingBeverages === 1
                    ? 'Elegir temperatura de bebida'
                    : `Faltan ${missingBeverages} bebidas`}
                </span>
                {!modalValidation.isComplete && <ArrowRight size={15} weight="bold" />}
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
