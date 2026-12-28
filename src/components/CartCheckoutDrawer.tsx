import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  ForkKnife,
  Minus,
  Moped,
  NotePencil,
  Phone,
  Plus,
  ShoppingBag,
  Storefront,
  Trash,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import type {
  ConfiguracionWeb,
  DeliveryLatLng,
  DeliveryQuoteResult,
  DeliveryZonasConfig,
  LegalTopicId,
  Producto,
} from '../types/landing';
import {
  getProductoImagen,
  isDefaultProductImage,
  UMASHI_IMAGES,
} from '../data/umashiImagenes';
import type { WebCartItem, OrderMode, EstadoLocalLima } from './cartaTypes';
import {
  getChoiceGroups,
  getBeverageTempRequirement,
  isDineInOnlyProduct,
} from './cartaUtils';
import { CustomerLocationMapPicker } from './CustomerLocationMapPicker';

export interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: WebCartItem[];
  totalCartItems: number;
  subtotalCart: number;
  orderMode: OrderMode;
  setOrderMode: (mode: OrderMode) => void;
  deliveryAddress: string;
  setDeliveryAddress: (val: string) => void;
  pickupPerson: string;
  setPickupPerson: (val: string) => void;
  mesaNumeroWeb: string;
  setMesaNumeroWeb: (val: string) => void;
  contactPhone: string;
  setContactPhone: (val: string) => void;
  phoneError: string;
  setPhoneError: (err: string) => void;
  onBlurContactPhone?: () => void;
  phoneInputRef: React.RefObject<HTMLInputElement | null>;
  serviceError: string;
  setServiceError: (err: string) => void;
  serviceInputRef: React.RefObject<HTMLInputElement | null>;
  notasCocinaGeneral: string;
  setNotasCocinaGeneral: (val: string) => void;
  umashiFastCode?: string;
  codeCopied?: boolean;
  onCopyCode?: () => void;
  onSendWhatsApp: () => void;
  isSendingWhatsApp?: boolean;
  onUpdateCartQty: (cartItemId: string, delta: number) => void;
  onUpdateCartItemNote?: (cartItemId: string, note: string) => void;
  onRemoveCartItem: (cartItemId: string) => void;
  onRemoveDineInOnlyItems?: () => void;
  onEditCartItem: (item: WebCartItem) => void;
  productosCarta?: Producto[];
  onQuickAddSuggested?: (prod: Producto) => void;
  config: ConfiguracionWeb;
  estadoLocal: EstadoLocalLima;
  deliveryConfig: DeliveryZonasConfig;
  deliveryCoords: DeliveryLatLng | null;
  onChangeDeliveryCoords: (coords: DeliveryLatLng | null) => void;
  deliveryQuote: DeliveryQuoteResult | null;
  locationError: string;
  acceptedTerms: boolean;
  onToggleAcceptedTerms: (next: boolean) => void;
  termsError: string;
  acceptedAllergyDeclaration: boolean;
  onToggleAcceptedAllergyDeclaration: (next: boolean) => void;
  allergyError: string;
  onOpenLegal: (topic: LegalTopicId) => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  totalCartItems,
  subtotalCart,
  orderMode,
  setOrderMode,
  deliveryAddress,
  setDeliveryAddress,
  pickupPerson,
  setPickupPerson,
  mesaNumeroWeb,
  setMesaNumeroWeb,
  contactPhone,
  setContactPhone,
  phoneError,
  setPhoneError,
  onBlurContactPhone,
  phoneInputRef,
  serviceError,
  setServiceError,
  serviceInputRef,
  notasCocinaGeneral,
  setNotasCocinaGeneral,
  onSendWhatsApp,
  isSendingWhatsApp = false,
  onUpdateCartQty,
  onUpdateCartItemNote,
  onRemoveCartItem,
  onRemoveDineInOnlyItems,
  onEditCartItem,
  productosCarta = [],
  onQuickAddSuggested,
  config,
  estadoLocal,
  deliveryConfig,
  deliveryCoords,
  onChangeDeliveryCoords,
  deliveryQuote,
  locationError,
  acceptedTerms,
  onToggleAcceptedTerms,
  termsError,
  acceptedAllergyDeclaration,
  onToggleAcceptedAllergyDeclaration,
  allergyError,
  onOpenLegal,
}) => {
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const openNoteEditor = (item: WebCartItem) => {
    setEditingNoteId(item.cartItemId);
    setNoteDraft(item.observacion || '');
  };

  const saveNoteEditor = (cartItemId: string) => {
    onUpdateCartItemNote?.(cartItemId, noteDraft);
    setEditingNoteId(null);
  };

  const sugerenciasCrossSell = useMemo<Producto[]>(() => {
    if (cart.length === 0 || productosCarta.length === 0) return [];

    const cartIds = new Set(cart.map((item) => Number(item.producto.id)));
    const candidates = productosCarta.filter((p) => p.activo && !cartIds.has(Number(p.id)));
    if (candidates.length === 0) return [];

    const cartCats = cart.map((item) => (item.producto.categoria || '').trim().toUpperCase());
    const hasMakis = cartCats.some((c) =>
      ['MAKIS', 'COMBIMAKIS', 'BARCOS DE MAKIS', 'COMBOS'].includes(c)
    );
    const hasAlitas = cartCats.some((c) =>
      ['ALITAS', 'BARCOS DE ALITAS', 'COMBOS'].includes(c)
    );
    const hasBebidas = cartCats.some((c) =>
      ['JUGOS', 'BEBIDAS SIN ALCOHOL', 'GASEOSAS', 'BEBIDAS CON ALCOHOL'].includes(c)
    );
    const hasExtras = cartCats.some((c) =>
      ['EXTRAS', 'SABORES Y SALSAS ADICIONALES'].includes(c)
    );

    const selected: Producto[] = [];
    const addedIds = new Set<number>();
    const pushUnique = (prod?: Producto) => {
      if (!prod) return;
      const pid = Number(prod.id);
      if (addedIds.has(pid)) return;
      addedIds.add(pid);
      selected.push(prod);
    };

    if (hasMakis && !hasAlitas) {
      const alitasList = candidates.filter(
        (p) => (p.categoria || '').trim().toUpperCase() === 'ALITAS'
      );
      const preferredAlita =
        alitasList.find((p) => /alitas\s+bbq/i.test(p.nombre)) ||
        alitasList.find((p) => /alitas\s+acevichad/i.test(p.nombre)) ||
        alitasList.find((p) => Number(p.precio) <= 20) ||
        alitasList[0];
      pushUnique(preferredAlita);
    }

    if (hasAlitas && !hasMakis) {
      const makisList = candidates.filter(
        (p) => (p.categoria || '').trim().toUpperCase() === 'MAKIS'
      );
      const combimakisList = candidates.filter(
        (p) => (p.categoria || '').trim().toUpperCase() === 'COMBIMAKIS'
      );
      const preferredMaki =
        makisList.find((p) => /maki\s+acevichado/i.test(p.nombre)) ||
        combimakisList.find((p) => /acevichado.*furay/i.test(p.nombre)) ||
        makisList[0];
      pushUnique(preferredMaki);
    }

    if (!hasBebidas) {
      const bebidasList = candidates.filter((p) =>
        ['JUGOS', 'BEBIDAS SIN ALCOHOL', 'GASEOSAS'].includes(
          (p.categoria || '').trim().toUpperCase()
        )
      );
      const preferredBebida =
        bebidasList.find((p) => /1l\s+maracuy/i.test(p.nombre)) ||
        bebidasList.find((p) => /1l\s+limonada/i.test(p.nombre)) ||
        bebidasList.find((p) => /500\s*ml\s+coca\s+cola/i.test(p.nombre)) ||
        bebidasList[0];
      pushUnique(preferredBebida);
    }

    if (!hasExtras) {
      const extrasList = candidates.filter((p) =>
        ['EXTRAS', 'SABORES Y SALSAS ADICIONALES'].includes(
          (p.categoria || '').trim().toUpperCase()
        )
      );
      const preferredExtra =
        extrasList.find((p) => /tequeñ|tequen/i.test(p.nombre)) || extrasList[0];
      pushUnique(preferredExtra);
    }

    return selected.slice(0, 3);
  }, [cart, productosCarta]);

  const dineInOnlyCartItems = useMemo(
    () => cart.filter((item) => isDineInOnlyProduct(item.producto)),
    [cart]
  );
  const hasDineInConflict = dineInOnlyCartItems.length > 0 && orderMode !== 'MESA';

  if (!isOpen) return null;

  const tiempoEntrega = config.tiempo_entrega_texto || '25 - 35 min';
  const shippingAmount =
    orderMode === 'DELIVERY' &&
    deliveryConfig.activo &&
    deliveryQuote?.modalidad === 'LOCAL' &&
    deliveryQuote.costoEnvio != null
      ? deliveryQuote.costoEnvio
      : 0;
  const estimatedTotal = subtotalCart + shippingAmount;
  const isIndriveMode =
    orderMode === 'DELIVERY' &&
    deliveryConfig.activo &&
    deliveryQuote?.modalidad === 'INDRIVE';
  const isMissingRequiredLocation =
    orderMode === 'DELIVERY' &&
    deliveryConfig.activo &&
    deliveryConfig.requerir_ubicacion_mapa &&
    !deliveryCoords;
  const activeDetailDisplay = (
    orderMode === 'DELIVERY'
      ? deliveryAddress
      : orderMode === 'RECOJO'
      ? pickupPerson
      : mesaNumeroWeb
  ).trim();

  const contactPhoneField = (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor="checkout-contact-phone"
        className="text-xs font-semibold text-[#F4EFE6] uppercase tracking-wider flex items-center gap-1.5"
      >
        <Phone size={14} weight="regular" className="text-[#E51B1B]" aria-hidden="true" />
        <span>
          Número de contacto <span className="text-[#E51B1B]" aria-hidden="true">*</span>
        </span>
      </label>
      <input
        ref={phoneInputRef}
        id="checkout-contact-phone"
        name="tel"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        enterKeyHint="next"
        required
        maxLength={15}
        value={contactPhone}
        onChange={(e) => {
          const cleaned = e.target.value.replace(/[^\d+\s-]/g, '');
          setContactPhone(cleaned);
          if (phoneError) setPhoneError('');
        }}
        onBlur={() => {
          if (contactPhone.trim()) {
            onBlurContactPhone?.();
          }
        }}
        aria-invalid={phoneError ? 'true' : 'false'}
        aria-describedby={phoneError ? 'checkout-contact-phone-error' : undefined}
        placeholder="Ej: 987 654 321"
        className={`w-full bg-[#1C1C1F] border text-[#F4EFE6] text-base sm:text-sm min-h-[44px] px-3.5 py-2.5 rounded-lg outline-none placeholder:text-zinc-500 transition-colors duration-200 ${
          phoneError
            ? 'border-[#E51B1B]'
            : 'border-white/15 hover:border-white/25 focus:border-[#E51B1B]'
        }`}
      />
      {phoneError && (
        <span
          id="checkout-contact-phone-error"
          className="text-red-400 text-xs font-medium flex items-center gap-1"
        >
          <WarningCircle size={16} weight="regular" className="shrink-0" aria-hidden="true" />
          <span>{phoneError}</span>
        </span>
      )}
    </div>
  );

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#0D0D0D]/85 backdrop-blur-md z-50 nikkei-backdrop-enter"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Tu Pedido"
        className="nikkei-cart-drawer-enter fixed inset-x-0 bottom-0 top-12 sm:top-16 z-50 max-w-2xl mx-auto bg-[#0D0D0D] rounded-t-2xl shadow-[0_-8px_36px_rgba(0,0,0,0.9)] flex flex-col overflow-clip border border-white/12 md:inset-y-0 md:right-0 md:left-auto md:w-full md:max-w-md md:top-0 md:rounded-none md:rounded-l-2xl"
      >
        {/* Cabecera Fija Tu Pedido */}
        <div className="bg-[#111111] border-b border-white/10 shrink-0">
          {/* Drawer Handle (móvil) */}
          <div className="flex flex-col items-center pt-3 pb-0.5 md:hidden">
            <div className="w-12 h-1.5 rounded-full bg-white/20" />
          </div>

          <div className="px-5 py-4 flex items-start justify-between gap-2">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-2xl leading-tight font-bold text-[#F4EFE6]">
                  Tu Pedido
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E51B1B] text-white text-xs font-bold tracking-wider">
                  {totalCartItems} {totalCartItems === 1 ? 'ítem' : 'ítems'}
                </span>
              </div>
              <p className="text-xs text-[#A8A29E] mt-0.5">
                Modalidad:{' '}
                <strong className="text-[#F4EFE6]">
                  {orderMode === 'DELIVERY'
                    ? 'Delivery a domicilio'
                    : orderMode === 'RECOJO'
                    ? 'Recojo en local'
                    : 'Consumo en mesa'}
                </strong>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar pedido"
              className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/12 flex items-center justify-center text-zinc-300 hover:text-white transition-colors active:scale-[0.98] cursor-pointer border border-white/10"
            >
              <X size={18} weight="regular" />
            </button>
          </div>
        </div>

        {/* Banner Informativo si el local está cerrado ahora */}
        {!estadoLocal.isOpen && (
          <div className="bg-amber-500/10 border-b border-amber-500/20 px-5 py-2.5 flex items-center gap-2.5 text-amber-300 text-xs shrink-0">
            <Clock size={16} weight="regular" className="text-amber-400 shrink-0" />
            <span>
              <strong>Horario:</strong> {estadoLocal.horarioVentana}. Puedes enviar tu pedido programado por WhatsApp.
            </span>
          </div>
        )}

        {/* Contenido Scrollable */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center gap-3">
              <ShoppingBag size={48} weight="regular" className="text-zinc-600" />
              <p className="text-lg font-semibold text-white">
                Tu bolsa de pedido está vacía
              </p>
              <p className="text-xs text-[#A8A29E] max-w-xs">
                Explora nuestra carta de makis, alitas y barcos para armar tu orden.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-6 py-2.5 rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer shadow-md transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]"
              >
                Ver Carta
              </button>
            </div>
          ) : (
            <>
              {/* Lista Editorial Continua de Productos */}
              <div className="rounded-xl bg-[#141414] border border-white/10 divide-y divide-white/10 overflow-hidden">
                {cart.map((item) => {
                  const lineTotal = Number(item.producto.precio) * item.cantidad;
                  const tieneOpciones = getChoiceGroups(item.producto).length > 0;
                  const requiereTempBebida = getBeverageTempRequirement(item.producto).required;

                  return (
                    <div
                      key={item.cartItemId}
                      className="p-4 flex flex-col gap-2.5 relative"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-mono-ui tabular-nums text-sm text-[#E51B1B] font-semibold">
                            {item.cantidad}×
                          </span>
                          <h3 className="text-base font-semibold text-white truncate">
                            {item.producto.nombre}
                          </h3>
                          {isDineInOnlyProduct(item.producto) && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10px] font-semibold uppercase tracking-wider shrink-0">
                              Solo salón
                            </span>
                          )}
                        </div>
                        <span className="font-mono-ui tabular-nums text-sm text-[#F4EFE6] font-semibold whitespace-nowrap">
                          S/ {lineTotal.toFixed(2)}
                        </span>
                      </div>

                      {/* Chips de Sabores y Fijos */}
                      {(item.saboresDetalle.length > 0 ||
                        item.incluidosFijos.length > 0) && (
                        <div className="flex flex-wrap gap-1.5 my-0.5">
                          {item.saboresDetalle.map((s) => (
                            <span
                              key={s.id}
                              className="px-2 py-0.5 rounded-md bg-[#1C1C1F] border border-white/10 text-zinc-300 text-xs leading-normal"
                            >
                              {s.count}× {s.nombre}
                            </span>
                          ))}
                          {item.incluidosFijos.map((f, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs leading-normal"
                            >
                              Incluye: {f}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.observacion && editingNoteId !== item.cartItemId && (
                        <div className="rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-1.5 text-xs text-[#D4CEC4]">
                          <span className="text-[#E51B1B] font-semibold">Nota:</span> {item.observacion}
                        </div>
                      )}

                      {editingNoteId === item.cartItemId && (
                        <div className="flex flex-col gap-2 pt-1">
                          <input
                            type="text"
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            maxLength={120}
                            autoFocus
                            placeholder="Ej: Salsa aparte, sin ajonjolí, poco picante..."
                            onKeyDown={(e) => {
                              if (
                                e.key === 'Enter' &&
                                !e.nativeEvent.isComposing &&
                                e.nativeEvent.keyCode !== 229
                              ) {
                                e.preventDefault();
                                saveNoteEditor(item.cartItemId);
                              }
                              if (e.key === 'Escape') setEditingNoteId(null);
                            }}
                            className="w-full bg-[#1C1C1F] border border-white/15 focus:border-[#E51B1B] rounded-lg px-3 py-2 text-xs text-[#F4EFE6] placeholder:text-zinc-500 outline-none"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => saveNoteEditor(item.cartItemId)}
                              className="rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white text-xs font-semibold px-3.5 py-1.5 cursor-pointer transition-colors"
                            >
                              Guardar
                            </button>
                            {item.observacion && (
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateCartItemNote?.(item.cartItemId, '');
                                  setEditingNoteId(null);
                                }}
                                className="text-xs text-zinc-400 hover:text-rose-400 px-2 py-1 cursor-pointer transition-colors"
                              >
                                Quitar
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="text-xs text-zinc-400 hover:text-white px-2 py-1 cursor-pointer transition-colors"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                        {/* Control de cantidad */}
                        <div className="flex items-center gap-2 bg-[#1C1C1F] border border-white/12 rounded-lg px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(item.cartItemId, -1)}
                            className="w-6 h-6 rounded-md flex items-center justify-center text-zinc-400 hover:text-white transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                            aria-label="Disminuir cantidad"
                          >
                            <Minus size={14} weight="bold" />
                          </button>
                          <span className="font-mono-ui tabular-nums text-xs font-semibold text-[#F4EFE6] px-1">
                            {item.cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(item.cartItemId, 1)}
                            className="w-6 h-6 rounded-md flex items-center justify-center text-zinc-300 hover:text-white transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                            aria-label="Aumentar cantidad"
                          >
                            <Plus size={14} weight="bold" />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          {(tieneOpciones || requiereTempBebida) ? (
                            <button
                              type="button"
                              onClick={() => onEditCartItem(item)}
                              className="text-xs font-semibold text-[#F4EFE6] hover:text-[#E51B1B] hover:underline transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                            >
                              {tieneOpciones ? 'Editar sabores y nota' : 'Editar bebida y nota'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                editingNoteId === item.cartItemId
                                  ? setEditingNoteId(null)
                                  : openNoteEditor(item)
                              }
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F4EFE6] hover:text-[#E51B1B] hover:underline transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                            >
                              <NotePencil size={14} weight="bold" />
                              <span>{item.observacion ? 'Editar nota' : '+ Nota'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onRemoveCartItem(item.cartItemId)}
                            aria-label="Eliminar producto"
                            className="text-zinc-400 hover:text-rose-400 flex items-center cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]"
                          >
                            <Trash size={18} weight="regular" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* CROSS-SELL CONTEXTUAL */}
              {sugerenciasCrossSell.length > 0 && (
                <div className="flex flex-col gap-2.5 pt-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#A8A29E]">
                    ¿Completas tu pedido?
                  </span>
                  <div className="flex flex-col gap-2">
                    {sugerenciasCrossSell.map((prod) => {
                      const imgSrc = getProductoImagen(prod);
                      const isDefaultImg = isDefaultProductImage(imgSrc);

                      return (
                        <div
                          key={prod.id}
                          className="bg-[#141414] border border-white/10 hover:border-white/20 rounded-xl p-2.5 flex items-center gap-3 transition-colors duration-200"
                        >
                          <div
                            className={`w-11 h-11 rounded-lg overflow-hidden shrink-0 ${
                              isDefaultImg ? 'bg-[#E51B1B]' : 'bg-[#111111]'
                            }`}
                          >
                            <img
                              src={imgSrc}
                              alt={prod.nombre}
                              className={`w-full h-full ${
                                isDefaultImg ? 'object-contain' : 'object-cover'
                              }`}
                              loading="lazy"
                              onError={(e) => {
                                if (e.currentTarget.src.endsWith(UMASHI_IMAGES.productoDefault)) return;
                                e.currentTarget.src = UMASHI_IMAGES.productoDefault;
                                e.currentTarget.style.objectFit = 'contain';
                                e.currentTarget.style.backgroundColor = '#E51B1B';
                              }}
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#F4EFE6] line-clamp-1">
                              {prod.nombre}
                            </p>
                            <p className="font-mono-ui text-xs text-[#A8A29E] mt-0.5">
                              S/ {Number(prod.precio).toFixed(2)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onQuickAddSuggested?.(prod)}
                            className="rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white text-xs font-semibold px-3 py-1.5 shrink-0 active:scale-[0.96] transition-all duration-200 cursor-pointer"
                          >
                            + Sumar
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* MODALIDAD DE PEDIDO EDITORIAL */}
              <div className="pt-5 border-t border-white/10 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[#F4EFE6] uppercase tracking-wider">
                    Modalidad de pedido
                  </span>
                  <span className="text-xs text-[#A8A29E] shrink-0">
                    Tiempo aprox: {tiempoEntrega}
                  </span>
                </div>

                {/* 3 Botones Táctiles en barra segmentada pill */}
                <div className="rounded-full bg-[#161616] border border-white/12 p-1 grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setOrderMode('DELIVERY');
                      if (serviceError) setServiceError('');
                    }}
                    className={`py-2 px-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                      orderMode === 'DELIVERY'
                        ? 'bg-[#E51B1B] text-white shadow-sm'
                        : 'text-[#A8A29E] hover:text-white'
                    }`}
                  >
                    <Moped size={16} weight="regular" />
                    <span>Delivery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderMode('RECOJO');
                      if (serviceError) setServiceError('');
                    }}
                    className={`py-2 px-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                      orderMode === 'RECOJO'
                        ? 'bg-[#E51B1B] text-white shadow-sm'
                        : 'text-[#A8A29E] hover:text-white'
                    }`}
                  >
                    <Storefront size={16} weight="regular" />
                    <span>Recojo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderMode('MESA');
                      if (serviceError) setServiceError('');
                    }}
                    className={`py-2 px-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                      orderMode === 'MESA'
                        ? 'bg-[#E51B1B] text-white shadow-sm'
                        : 'text-[#A8A29E] hover:text-white'
                    }`}
                  >
                    <ForkKnife size={16} weight="regular" />
                    <span>Mesa</span>
                  </button>
                </div>

                {/* Detalle según modalidad */}
                <div key={orderMode} className="nikkei-soft-reveal">
                  {orderMode === 'DELIVERY' && (
                    <div className="flex flex-col gap-3.5 pt-0.5">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="checkout-delivery-address"
                          className="text-xs font-semibold text-[#F4EFE6] uppercase tracking-wider"
                        >
                          Dirección y referencia <span className="text-[#E51B1B]" aria-hidden="true">*</span>
                        </label>
                        <input
                          ref={serviceInputRef}
                          id="checkout-delivery-address"
                          name="street-address"
                          type="text"
                          autoComplete="street-address"
                          enterKeyHint="next"
                          required
                          value={deliveryAddress}
                          onChange={(e) => {
                            setDeliveryAddress(e.target.value);
                            if (serviceError) setServiceError('');
                          }}
                          aria-invalid={serviceError ? 'true' : 'false'}
                          aria-describedby={serviceError ? 'checkout-delivery-address-error' : undefined}
                          placeholder="Ej: Calle Gamarra 358 / Frente al parque..."
                          className={`w-full bg-[#1C1C1F] border text-[#F4EFE6] text-base sm:text-sm min-h-[44px] px-3.5 py-2.5 rounded-lg outline-none placeholder:text-zinc-500 transition-colors duration-200 ${
                            serviceError
                              ? 'border-[#E51B1B]'
                              : 'border-white/15 hover:border-white/25 focus:border-[#E51B1B]'
                          }`}
                        />
                        {serviceError && (
                          <span
                            id="checkout-delivery-address-error"
                            className="text-red-400 text-xs font-medium flex items-center gap-1"
                          >
                            <WarningCircle size={16} weight="regular" className="shrink-0" aria-hidden="true" />
                            <span>{serviceError}</span>
                          </span>
                        )}
                      </div>

                      {contactPhoneField}

                      {deliveryConfig.activo && (
                        <div className="flex flex-col gap-2 pt-3 border-t border-white/10">
                          <label className="text-xs font-semibold text-[#F4EFE6] uppercase tracking-wider flex items-center justify-between gap-2">
                            <span>
                              Ubicación de entrega <span className="text-[#E51B1B]">*</span>
                            </span>
                            <span className="text-xs text-[#A8A29E] font-normal normal-case shrink-0">
                              Tarifa automática
                            </span>
                          </label>
                          <CustomerLocationMapPicker
                            deliveryConfig={deliveryConfig}
                            coords={deliveryCoords}
                            onChangeCoords={onChangeDeliveryCoords}
                            quote={deliveryQuote}
                            error={locationError}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {orderMode === 'RECOJO' && (
                    <div className="flex flex-col gap-3.5 pt-0.5">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="checkout-pickup-person"
                          className="text-xs font-semibold text-[#F4EFE6] uppercase tracking-wider"
                        >
                          <span>¿Quién recoge? (Nombre) <span className="text-[#E51B1B]" aria-hidden="true">*</span></span>
                        </label>
                        <input
                          ref={serviceInputRef}
                          id="checkout-pickup-person"
                          name="name"
                          type="text"
                          autoComplete="name"
                          enterKeyHint="next"
                          required
                          value={pickupPerson}
                          onChange={(e) => {
                            setPickupPerson(e.target.value);
                            if (serviceError) setServiceError('');
                          }}
                          aria-invalid={serviceError ? 'true' : 'false'}
                          aria-describedby={serviceError ? 'checkout-pickup-person-error' : undefined}
                          placeholder="Ej: Carlos Pérez"
                          className={`w-full bg-[#1C1C1F] border text-[#F4EFE6] text-base sm:text-sm min-h-[44px] px-3.5 py-2.5 rounded-lg outline-none placeholder:text-zinc-500 transition-colors duration-200 ${
                            serviceError
                              ? 'border-[#E51B1B]'
                              : 'border-white/15 hover:border-white/25 focus:border-[#E51B1B]'
                          }`}
                        />
                        {serviceError && (
                          <span
                            id="checkout-pickup-person-error"
                            className="text-red-400 text-xs font-medium flex items-center gap-1"
                          >
                            <WarningCircle size={16} weight="regular" className="shrink-0" aria-hidden="true" />
                            <span>{serviceError}</span>
                          </span>
                        )}
                      </div>

                      {contactPhoneField}

                      <p className="text-xs text-[#A8A29E]">
                        Recojo directo en: {config.direccion_texto || 'Calle Gamarra 358, Salaverry'}
                      </p>
                    </div>
                  )}

                  {orderMode === 'MESA' && (
                    <div className="bg-[#141414] border border-white/10 rounded-xl p-4 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <ForkKnife size={16} weight="regular" className="text-[#E51B1B] shrink-0" />
                          <span className="text-xs font-semibold text-white">
                            Consumo en salón (En mesa)
                          </span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold shrink-0">
                          Mesa asignada en local
                        </span>
                      </div>

                      <p className="text-xs text-[#A8A29E] leading-relaxed">
                        Al confirmar tu pedido en caja, nuestro equipo te asignará tu mesa disponible.
                      </p>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="mesa-nombre-cliente"
                          className="text-xs font-semibold text-[#F4EFE6] uppercase tracking-wider"
                        >
                          ¿A nombre de quién? (opcional)
                        </label>
                        <input
                          id="mesa-nombre-cliente"
                          type="text"
                          value={mesaNumeroWeb}
                          onChange={(e) => {
                            setMesaNumeroWeb(e.target.value);
                            if (serviceError) setServiceError('');
                          }}
                          placeholder="Ej: Carlos Pérez"
                          className="w-full bg-[#1C1C1F] border border-white/15 hover:border-white/25 focus:border-[#E51B1B] text-[#F4EFE6] text-base sm:text-sm min-h-[44px] px-3.5 py-2.5 rounded-lg outline-none placeholder:text-zinc-500 transition-colors duration-200"
                        />
                      </div>

                      {contactPhoneField}
                    </div>
                  )}
                </div>
              </div>

              {/* NOTAS GENERALES PARA COCINA */}
              <div className="pt-5 border-t border-white/10 flex flex-col gap-2">
                <label
                  htmlFor="checkout-notas-cocina"
                  className="text-xs font-semibold uppercase tracking-wider text-[#F4EFE6]"
                >
                  Notas para cocina
                </label>
                <input
                  id="checkout-notas-cocina"
                  type="text"
                  value={notasCocinaGeneral}
                  onChange={(e) => setNotasCocinaGeneral(e.target.value)}
                  placeholder="Ej. Sin ajonjolí, salsa acevichada aparte"
                  aria-describedby="checkout-notas-alergias"
                  className="w-full bg-[#1C1C1F] border border-white/15 hover:border-white/25 focus:border-[#E51B1B] text-[#F4EFE6] text-sm px-3.5 py-2.5 rounded-lg outline-none placeholder:text-zinc-500 transition-colors duration-200"
                />
                <p
                  id="checkout-notas-alergias"
                  className="text-xs text-[#A8A29E] leading-relaxed"
                >
                  Si tienes alergias alimentarias (mariscos, pescado, lácteos, gluten, huevo, soya o ajonjolí), indícalo en las notas.
                </p>
              </div>

              {/* DESGLOSE DE TOTAL (TICKET EDITORIAL LIMPIO) */}
              <div className="pt-5 border-t border-white/10 flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-xs text-[#A8A29E]">
                  <span>Subtotal Productos</span>
                  <span className="font-mono-ui tabular-nums text-sm text-[#F4EFE6] font-medium">
                    S/ {subtotalCart.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#A8A29E]">
                  <span>Modalidad</span>
                  <span className="text-xs text-[#F4EFE6] font-semibold uppercase tracking-wider text-right">
                    {orderMode === 'DELIVERY'
                      ? 'Delivery a domicilio'
                      : orderMode === 'RECOJO'
                      ? 'Recojo en local'
                      : 'Consumo en mesa'}
                    {activeDetailDisplay ? ` (${activeDetailDisplay})` : ''}
                  </span>
                </div>
                {orderMode === 'DELIVERY' && (
                  <div className="flex items-center justify-between text-xs text-[#A8A29E]">
                    <span>Costo de Envío</span>
                    {!deliveryConfig.activo ? (
                      <span className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">
                        POR CONFIRMAR
                      </span>
                    ) : !deliveryCoords || !deliveryQuote ? (
                      <span className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
                        {deliveryConfig.requerir_ubicacion_mapa
                          ? 'REQUIERE UBICACIÓN'
                          : 'POR CONFIRMAR'}
                      </span>
                    ) : deliveryQuote.modalidad === 'LOCAL' ? (
                      <span className="font-mono-ui tabular-nums text-sm text-emerald-400 font-semibold">
                        S/ {(deliveryQuote.costoEnvio ?? 0).toFixed(2)}
                      </span>
                    ) : (
                      <span className="text-xs text-amber-400 font-semibold uppercase tracking-wider text-right">
                        VÍA INDRIVE (Por confirmar)
                      </span>
                    )}
                  </div>
                )}
                <div className="border-t border-dashed border-white/15 pt-3 mt-1 flex items-end justify-between">
                  <span className="text-xs uppercase tracking-wider text-[#A8A29E] font-semibold">
                    Total Estimado
                  </span>
                  <div className="flex flex-col items-end">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono-ui text-base text-[#A8A29E] font-medium">
                        S/
                      </span>
                      <span className="font-mono-ui tabular-nums text-3xl text-[#F4EFE6] font-bold leading-none">
                        {estimatedTotal.toFixed(2)}
                      </span>
                    </div>
                    {isIndriveMode && (
                      <span className="text-xs text-amber-300 font-medium mt-1">
                        (+ envío InDrive)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* TÉRMINOS Y CONDICIONES + BOTÓN WHATSAPP */}
              <div className="pb-6 flex flex-col gap-3">
                {isMissingRequiredLocation && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed flex items-start gap-2">
                    <WarningCircle size={16} weight="regular" className="text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      Sin acceso a tu ubicación tu pedido Delivery no puede procesarse. Comparte tu ubicación arriba para calcular el monto de envío.
                    </span>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="checkout-accept-terms"
                    className={`relative min-h-11 rounded-xl p-3 border flex items-start gap-3 cursor-pointer select-none transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      termsError
                        ? 'border-[#E51B1B]/70 bg-[#E51B1B]/5'
                        : 'bg-[#141414] border-white/12 hover:border-white/25'
                    }`}
                  >
                    <input
                      id="checkout-accept-terms"
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => onToggleAcceptedTerms(e.target.checked)}
                      className="peer absolute top-3.5 left-3 w-5 h-5 opacity-0 cursor-pointer m-0"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[#E51B1B] peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-[#0D0D0D] ${
                        acceptedTerms
                          ? 'bg-[#E51B1B] border-[#E51B1B]'
                          : 'bg-[#1C1C1F] border-white/25'
                      }`}
                    >
                      {acceptedTerms && <Check size={13} weight="bold" className="text-white" />}
                    </span>
                    <span className="text-xs text-zinc-300 leading-relaxed">
                      He leído y acepto los{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onOpenLegal('terminos-condiciones');
                        }}
                        className="text-[#F4EFE6] underline underline-offset-2 hover:text-[#E51B1B] cursor-pointer font-medium"
                      >
                        Términos y Condiciones
                      </button>{' '}
                      y la{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onOpenLegal('privacidad-web');
                        }}
                        className="text-[#F4EFE6] underline underline-offset-2 hover:text-[#E51B1B] cursor-pointer font-medium"
                      >
                        Política de Privacidad
                      </button>
                      .
                    </span>
                  </label>

                  {termsError && (
                    <span className="text-red-400 text-xs font-medium flex items-center gap-1.5 px-1">
                      <WarningCircle size={15} weight="regular" className="shrink-0" />
                      <span>{termsError}</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="checkout-accept-allergy"
                    className={`relative min-h-11 rounded-xl p-3 border flex items-start gap-3 cursor-pointer select-none transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      allergyError
                        ? 'border-[#E51B1B]/70 bg-[#E51B1B]/5'
                        : 'bg-[#141414] border-white/12 hover:border-white/25'
                    }`}
                  >
                    <input
                      id="checkout-accept-allergy"
                      type="checkbox"
                      checked={acceptedAllergyDeclaration}
                      onChange={(e) => onToggleAcceptedAllergyDeclaration(e.target.checked)}
                      className="peer absolute top-3.5 left-3 w-5 h-5 opacity-0 cursor-pointer m-0"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[#E51B1B] peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-[#0D0D0D] ${
                        acceptedAllergyDeclaration
                          ? 'bg-[#E51B1B] border-[#E51B1B]'
                          : 'bg-[#1C1C1F] border-white/25'
                      }`}
                    >
                      {acceptedAllergyDeclaration && (
                        <Check size={13} weight="bold" className="text-white" />
                      )}
                    </span>
                    <span className="text-xs text-zinc-300 leading-relaxed">
                      He revisado los ingredientes de mi pedido y declaro no presentar alergias
                      alimentarias (o haberlas especificado en &ldquo;Notas para cocina&rdquo;).
                    </span>
                  </label>

                  {allergyError && (
                    <span className="text-red-400 text-xs font-medium flex items-center gap-1.5 px-1">
                      <WarningCircle size={15} weight="regular" className="shrink-0" />
                      <span>{allergyError}</span>
                    </span>
                  )}
                </div>

                {hasDineInConflict && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-3 flex flex-col gap-2.5">
                    <div className="flex items-start gap-2 text-amber-200 text-xs leading-relaxed">
                      <WarningCircle
                        size={16}
                        weight="regular"
                        className="text-amber-400 shrink-0 mt-0.5"
                      />
                      <span>
                        Los cocteles y shots (
                        {dineInOnlyCartItems.map((i) => i.producto.nombre).join(', ')}) son solo
                        para consumo en salón (Mesa).
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pl-6">
                      <button
                        type="button"
                        onClick={() => {
                          setOrderMode('MESA');
                          if (serviceError) setServiceError('');
                        }}
                        className="bg-[#E51B1B] hover:bg-[#C41414] text-white text-xs font-semibold px-3 py-1.5 rounded-full cursor-pointer transition-colors"
                      >
                        Cambiar a Mesa
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveDineInOnlyItems?.()}
                        className="bg-white/10 hover:bg-white/20 text-[#F4EFE6] text-xs font-semibold px-3 py-1.5 rounded-full cursor-pointer transition-colors"
                      >
                        Quitar del pedido
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={onSendWhatsApp}
                  disabled={isSendingWhatsApp}
                  aria-busy={isSendingWhatsApp || undefined}
                  className={`w-full py-4 px-4 rounded-full flex items-center justify-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer disabled:opacity-75 disabled:cursor-wait ${
                    isMissingRequiredLocation ||
                    !acceptedTerms ||
                    !acceptedAllergyDeclaration ||
                    hasDineInConflict
                      ? 'bg-[#1C1C1F] text-zinc-400 border border-white/12'
                      : 'bg-[#E51B1B] hover:bg-[#C41414] text-white shadow-[0_6px_24px_rgba(229,27,27,0.35)]'
                  }`}
                >
                  <svg aria-hidden="true" className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24">
                    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.23 8.23 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.42 0-2.82-.37-4.06-1.07l-.29-.17-3.12.82.83-3.04-.19-.3a8.21 8.21 0 0 1-1.26-4.48c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43s-.56-1.35-.77-1.85c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.12.17 1.78 2.72 4.31 3.81.6.26 1.07.41 1.44.53.61.19 1.16.17 1.6.1.49-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.11-.23-.17-.48-.29z" />
                  </svg>
                  <span className="text-sm font-semibold tracking-wide uppercase whitespace-nowrap">
                    {isSendingWhatsApp ? 'Abriendo WhatsApp...' : 'Enviar Pedido por WhatsApp'}
                  </span>
                  <ArrowRight size={18} weight="bold" className="shrink-0" />
                </button>
                <p className="text-center text-xs text-[#A8A29E]">
                  Pagos: Yape, tarjeta o efectivo
                </p>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
};
