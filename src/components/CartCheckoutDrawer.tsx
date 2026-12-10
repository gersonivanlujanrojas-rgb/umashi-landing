import React from 'react';
import {
  ArrowRight,
  BellRinging,
  Check,
  Clock,
  ForkKnife,
  Minus,
  Moped,
  Plus,
  ShoppingBag,
  Storefront,
  Trash,
  UserCircle,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import type {
  ConfiguracionWeb,
  DeliveryLatLng,
  DeliveryQuoteResult,
  DeliveryZonasConfig,
  LegalTopicId,
} from '../types/landing';
import type { WebCartItem, OrderMode, EstadoLocalLima } from './cartaTypes';
import { getChoiceGroups, getBeverageTempRequirement } from './cartaUtils';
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
  serviceError: string;
  setServiceError: (err: string) => void;
  serviceInputRef: React.RefObject<HTMLInputElement | null>;
  notasCocinaGeneral: string;
  setNotasCocinaGeneral: (val: string) => void;
  umashiFastCode?: string;
  codeCopied?: boolean;
  onCopyCode?: () => void;
  onSendWhatsApp: () => void;
  onUpdateCartQty: (cartItemId: string, delta: number) => void;
  onRemoveCartItem: (cartItemId: string) => void;
  onEditCartItem: (item: WebCartItem) => void;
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
  serviceError,
  setServiceError,
  serviceInputRef,
  notasCocinaGeneral,
  setNotasCocinaGeneral,
  onSendWhatsApp,
  onUpdateCartQty,
  onRemoveCartItem,
  onEditCartItem,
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
  onOpenLegal,
}) => {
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

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#000000]/85 backdrop-blur-md z-50 nikkei-backdrop-enter"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Tu Pedido"
        className="nikkei-cart-drawer-enter fixed inset-x-0 bottom-0 top-12 sm:top-16 z-50 max-w-2xl mx-auto bg-[#181818] rounded-t-3xl shadow-[0_-8px_36px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden border border-white/10 md:inset-y-0 md:right-0 md:left-auto md:w-full md:max-w-md md:top-0 md:rounded-none md:rounded-l-3xl"
      >
        {/* Drawer Handle (móvil) */}
        <div className="flex flex-col items-center pt-3 pb-1 shrink-0 md:hidden">
          <div className="w-12 h-1.5 rounded-full bg-white/20" />
        </div>

        {/* Header Tu Pedido */}
        <div className="px-5 pt-3 pb-3 flex items-start justify-between gap-2 border-b border-white/10 shrink-0 bg-[#181818]">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl leading-tight font-semibold text-[#F5F2EB]">
                Tu Pedido
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#D91A2A] text-white text-xs font-bold tracking-wider">
                {totalCartItems} {totalCartItems === 1 ? 'ítem' : 'ítems'}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Modalidad:{' '}
              <strong className="text-white">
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
            className="w-9 h-9 rounded-full bg-[#1F1F1F] hover:bg-[#272727] flex items-center justify-center text-zinc-400 hover:text-white transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer border border-white/10"
          >
            <X size={18} weight="regular" />
          </button>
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
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center gap-3">
              <ShoppingBag size={48} weight="regular" className="text-zinc-600" />
              <p className="text-lg font-semibold text-white">
                Tu bolsa de pedido está vacía
              </p>
              <p className="text-xs text-zinc-400 max-w-xs">
                Explora nuestra carta de makis, alitas y barcos para armar tu orden.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-6 py-2.5 rounded-full bg-[#D91A2A] hover:bg-[#B91C1C] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer shadow-md transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]"
              >
                Ver Carta
              </button>
            </div>
          ) : (
            <>
              {/* Tarjetas de Productos en el Pedido */}
              <div className="flex flex-col gap-3">
                {cart.map((item) => {
                  const lineTotal = Number(item.producto.precio) * item.cantidad;
                  const tieneOpciones = getChoiceGroups(item.producto).length > 0;
                  const requiereTempBebida = getBeverageTempRequirement(item.producto).required;

                  return (
                    <div
                      key={item.cartItemId}
                      className="bg-[#181818] border border-white/10 p-4 rounded-xl shadow-md flex flex-col gap-2 relative overflow-hidden"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-mono-ui tabular-nums text-sm text-[#E2C285] font-semibold">
                            {item.cantidad}×
                          </span>
                          <h3 className="text-base font-semibold text-white truncate">
                            {item.producto.nombre}
                          </h3>
                        </div>
                        <span className="font-mono-ui tabular-nums text-sm text-white font-semibold whitespace-nowrap">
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
                              className="px-2 py-0.5 rounded bg-[#1F1F1F] border border-white/10 text-zinc-300 text-xs leading-normal"
                            >
                              {s.count}× {s.nombre}
                            </span>
                          ))}
                          {item.incluidosFijos.map((f, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs leading-normal"
                            >
                              Incluye: {f}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.observacion && (
                        <p className="text-xs text-[#E2C285]">
                          Nota: &ldquo;{item.observacion}&rdquo;
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                        {/* Control de cantidad */}
                        <div className="flex items-center gap-2 bg-[#000000] border border-white/10 rounded-lg px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(item.cartItemId, -1)}
                            className="w-6 h-6 rounded flex items-center justify-center text-zinc-400 hover:text-white transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                            aria-label="Disminuir cantidad"
                          >
                            <Minus size={14} weight="bold" />
                          </button>
                          <span className="font-mono-ui tabular-nums text-xs font-semibold text-[#E2C285] px-1">
                            {item.cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(item.cartItemId, 1)}
                            className="w-6 h-6 rounded flex items-center justify-center text-zinc-300 hover:text-white transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                            aria-label="Aumentar cantidad"
                          >
                            <Plus size={14} weight="bold" />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          {(tieneOpciones || requiereTempBebida) && (
                            <button
                              type="button"
                              onClick={() => onEditCartItem(item)}
                              className="text-xs font-semibold text-[#E2C285] hover:underline transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                            >
                              {tieneOpciones ? 'Editar sabores' : 'Editar bebida'}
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

              {/* MODALIDAD DE PEDIDO INTERACTIVA */}
              <div className="bg-[#181818] border border-white/10 p-4 rounded-xl shadow-md flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-zinc-200">
                    <BellRinging size={16} weight="regular" className="text-[#E2C285]" />
                    <span className="text-xs font-semibold uppercase tracking-wide">
                      Modalidad de Pedido
                    </span>
                  </div>
                  <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/5 text-[#E2C285] border border-[#E2C285]/20">
                    Obligatorio
                  </span>
                </div>

                {/* 3 Botones Táctiles */}
                <div className="grid grid-cols-3 gap-1.5 bg-[#000000] p-1 rounded-xl border border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setOrderMode('DELIVERY');
                      if (serviceError) setServiceError('');
                    }}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                      orderMode === 'DELIVERY'
                        ? 'bg-[#D91A2A] text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white'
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
                    className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                      orderMode === 'RECOJO'
                        ? 'bg-[#D91A2A] text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white'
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
                    className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                      orderMode === 'MESA'
                        ? 'bg-[#D91A2A] text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <ForkKnife size={16} weight="regular" />
                    <span>Mesa</span>
                  </button>
                </div>

                {/* Detalle según modalidad */}
                <div key={orderMode} className="nikkei-soft-reveal">
                  {orderMode === 'DELIVERY' && (
                    <div className="flex flex-col gap-2.5 pt-0.5">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                            1. Dirección y referencia (para cocina){' '}
                            <span className="text-[#D91A2A]">*</span>
                          </label>
                          <span className="text-xs text-[#E2C285] font-medium shrink-0">
                            Tiempo aprox: {tiempoEntrega}
                          </span>
                        </div>
                        <input
                          ref={serviceInputRef}
                          type="text"
                          value={deliveryAddress}
                          onChange={(e) => {
                            setDeliveryAddress(e.target.value);
                            if (serviceError) setServiceError('');
                          }}
                          placeholder="Ej: Calle Gamarra 358 / Frente al parque..."
                          className={`w-full bg-[#000000] border text-zinc-200 text-sm px-3 py-2.5 rounded-lg outline-none placeholder:text-zinc-500 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            serviceError ? 'border-[#D91A2A]' : 'border-white/10 focus:border-white/25'
                          }`}
                        />
                        {serviceError && (
                          <span className="text-red-400 text-xs font-medium flex items-center gap-1">
                            <WarningCircle size={16} weight="regular" className="shrink-0" />
                            <span>{serviceError}</span>
                          </span>
                        )}
                      </div>

                      {deliveryConfig.activo && (
                        <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
                          <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider flex items-center justify-between gap-2">
                            <span>
                              2. Acceso a tu ubicación (obligatorio){' '}
                              <span className="text-[#D91A2A]">*</span>
                            </span>
                            <span className="text-xs text-zinc-500 font-normal lowercase shrink-0">
                              tarifa automática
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
                    <div className="flex flex-col gap-1.5 pt-0.5">
                      <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider flex items-center justify-between gap-2">
                        <span>¿Quién recoge? (Nombre y celular) <span className="text-[#D91A2A]">*</span></span>
                        <span className="text-xs text-zinc-500 font-normal lowercase shrink-0">en local</span>
                      </label>
                      <input
                        ref={serviceInputRef}
                        type="text"
                        value={pickupPerson}
                        onChange={(e) => {
                          setPickupPerson(e.target.value);
                          if (serviceError) setServiceError('');
                        }}
                        placeholder="Ej: Carlos Pérez / 987 654 321"
                        className={`w-full bg-[#000000] border text-zinc-200 text-sm px-3 py-2.5 rounded-lg outline-none placeholder:text-zinc-500 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          serviceError ? 'border-[#D91A2A]' : 'border-white/10 focus:border-white/25'
                        }`}
                      />
                      {serviceError && (
                        <span className="text-red-400 text-xs font-medium flex items-center gap-1">
                          <WarningCircle size={16} weight="regular" className="shrink-0" />
                          <span>{serviceError}</span>
                        </span>
                      )}
                      <p className="text-xs text-zinc-400">
                        Recojo directo en: {config.direccion_texto || 'Calle Gamarra 358, Salaverry'}
                      </p>
                    </div>
                  )}

                  {orderMode === 'MESA' && (
                    <div className="bg-[#000000] border border-white/10 rounded-xl p-3.5 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <ForkKnife size={16} weight="regular" className="text-[#E2C285] shrink-0" />
                          <span className="text-xs font-semibold text-white">
                            Consumo en salón (En mesa)
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold shrink-0">
                          Mesa asignada en local
                        </span>
                      </div>

                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Al confirmar tu pedido en caja, nuestro equipo te asignará tu mesa disponible.
                      </p>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="mesa-nombre-cliente"
                          className="text-xs font-semibold text-zinc-300 uppercase tracking-wider"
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
                          className="w-full bg-[#181818] border border-white/10 focus:border-white/25 text-zinc-200 text-sm px-3 py-2.5 rounded-lg outline-none placeholder:text-zinc-500 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* NOTAS PARA COCINA */}
              <div className="bg-[#181818] border border-white/10 p-4 rounded-xl shadow-md flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-zinc-200">
                  <UserCircle size={16} weight="regular" className="text-[#E2C285]" />
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Notas para cocina
                  </span>
                </div>
                <input
                  type="text"
                  value={notasCocinaGeneral}
                  onChange={(e) => setNotasCocinaGeneral(e.target.value)}
                  placeholder="ej. Sin ajonjolí, salsa acevichada aparte"
                  className="w-full bg-[#000000] border border-white/10 text-zinc-200 text-sm px-3 py-2.5 rounded-lg outline-none placeholder:text-zinc-500 focus:border-white/20 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </div>

              {/* DESGLOSE DE TOTAL */}
              <div className="bg-[#181818] border border-white/10 p-4 rounded-xl shadow-md flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Subtotal Productos</span>
                  <span className="font-mono-ui tabular-nums text-sm text-zinc-200 font-medium">
                    S/ {subtotalCart.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Modalidad</span>
                  <span className="text-xs text-[#E2C285] font-semibold uppercase tracking-wider text-right">
                    {orderMode === 'DELIVERY'
                      ? 'Delivery a domicilio'
                      : orderMode === 'RECOJO'
                      ? 'Recojo en local'
                      : 'Consumo en mesa'}
                    {activeDetailDisplay ? ` (${activeDetailDisplay})` : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Costo de Envío</span>
                  {orderMode !== 'DELIVERY' ? (
                    <span className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">
                      GRATIS
                    </span>
                  ) : !deliveryConfig.activo ? (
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
                <div className="w-full h-px bg-white/10 my-1" />
                <div className="flex items-end justify-between">
                  <span className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                    Total Estimado
                  </span>
                  <div className="flex flex-col items-end">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono-ui text-base text-zinc-400 font-medium">
                        S/
                      </span>
                      <span className="font-mono-ui tabular-nums text-3xl text-[#E2C285] font-bold leading-none">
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
              <div className="pb-6 flex flex-col gap-2.5">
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
                    className={`min-h-11 rounded-xl p-3 border flex items-start gap-3 cursor-pointer select-none transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      termsError
                        ? 'border-[#D91A2A]/70 bg-[#D91A2A]/5'
                        : 'bg-[#1F1F1F]/60 border-white/10 hover:border-white/20'
                    }`}
                  >
                    <input
                      id="checkout-accept-terms"
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => onToggleAcceptedTerms(e.target.checked)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors duration-200 ${
                        acceptedTerms
                          ? 'bg-[#D91A2A] border-[#D91A2A]'
                          : 'bg-[#000000] border-white/25'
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
                        className="text-[#E2C285] underline underline-offset-2 hover:text-white cursor-pointer font-medium"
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
                        className="text-[#E2C285] underline underline-offset-2 hover:text-white cursor-pointer font-medium"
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

                <button
                  type="button"
                  onClick={onSendWhatsApp}
                  className={`w-full py-4 px-4 rounded-full flex items-center justify-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                    isMissingRequiredLocation || !acceptedTerms
                      ? 'bg-[#272727] text-zinc-400 border border-white/10'
                      : 'bg-[#D91A2A] hover:bg-[#B91C1C] text-white shadow-[0_6px_24px_rgba(217,26,42,0.4)]'
                  }`}
                >
                  <svg aria-hidden="true" className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24">
                    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.23 8.23 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.42 0-2.82-.37-4.06-1.07l-.29-.17-3.12.82.83-3.04-.19-.3a8.21 8.21 0 0 1-1.26-4.48c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43s-.56-1.35-.77-1.85c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.12.17 1.78 2.72 4.31 3.81.6.26 1.07.41 1.44.53.61.19 1.16.17 1.6.1.49-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.11-.23-.17-.48-.29z" />
                  </svg>
                  <span className="text-sm font-semibold tracking-wide uppercase whitespace-nowrap">
                    Enviar Pedido por WhatsApp
                  </span>
                  <ArrowRight size={18} weight="bold" className="shrink-0" />
                </button>
                <p className="text-center text-xs text-zinc-400">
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
