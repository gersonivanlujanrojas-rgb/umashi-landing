import React from 'react';
import type {
  ConfiguracionWeb,
  DeliveryLatLng,
  DeliveryQuoteResult,
  DeliveryZonasConfig,
} from '../types/landing';
import type { WebCartItem, OrderMode, EstadoLocalLima } from './cartaTypes';
import { getChoiceGroups } from './cartaUtils';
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
  umashiFastCode: string;
  codeCopied: boolean;
  onCopyCode: () => void;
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
  umashiFastCode,
  codeCopied,
  onCopyCode,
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

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#09090B]/85 backdrop-blur-md z-50 nikkei-backdrop-enter"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Tu Pedido"
        className="nikkei-cart-drawer-enter fixed inset-x-0 bottom-0 top-12 sm:top-16 z-50 max-w-2xl mx-auto bg-[#111217] rounded-t-3xl shadow-[0_-8px_36px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden border-t border-white/[0.08] md:inset-y-0 md:right-0 md:left-auto md:w-full md:max-w-md md:top-0 md:rounded-none md:rounded-l-3xl md:border-t-0 md:border-l md:border-white/[0.1]"
      >
        {/* Drawer Handle (móvil) */}
        <div className="flex flex-col items-center pt-3 pb-1 shrink-0 md:hidden">
          <div className="w-12 h-1.5 rounded-full bg-white/20" />
        </div>

        {/* Header Tu Pedido */}
        <div className="px-5 pt-3 pb-3 flex items-start justify-between gap-2 border-b border-white/[0.08] shrink-0 bg-[#111217]">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h2 className="font-['Cormorant_Garamond',Georgia,serif] text-[26px] leading-tight font-semibold text-[#F5F2EB]">
                Tu Pedido
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#D91A2A] text-white text-[10px] font-bold tracking-wider">
                {totalCartItems} {totalCartItems === 1 ? 'ítem' : 'ítems'}
              </span>
            </div>
            <p className="text-[12px] text-zinc-400 mt-0.5">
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
            className="w-9 h-9 rounded-full bg-[#14161D] hover:bg-[#181A24] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer border border-white/[0.08]"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Banner Informativo si el local está cerrado ahora */}
        {!estadoLocal.isOpen && (
          <div className="bg-amber-500/10 border-b border-amber-500/20 px-5 py-2.5 flex items-center gap-2.5 text-amber-300 text-xs shrink-0">
            <span className="material-symbols-outlined text-base text-amber-400 shrink-0">schedule</span>
            <span>
              <strong>Horario:</strong> {estadoLocal.horarioVentana}. Puedes enviar tu pedido programado por WhatsApp.
            </span>
          </div>
        )}

        {/* Contenido Scrollable */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-5xl text-zinc-600">
                shopping_bag
              </span>
              <p className="text-lg font-semibold text-white">
                Tu bolsa de pedido está vacía
              </p>
              <p className="text-xs text-zinc-400 max-w-xs">
                Explora nuestra carta de makis, alitas y barcos para armar tu orden.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-6 py-2.5 rounded-full bg-[#D91A2A] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer shadow-md"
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

                  return (
                    <div
                      key={item.cartItemId}
                      className="bg-[#14161D] border border-white/[0.08] p-4 rounded-xl shadow-md flex flex-col gap-2 relative overflow-hidden"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[13px] text-[#E2C285] font-semibold">
                            {item.cantidad}×
                          </span>
                          <h3 className="text-[15px] font-semibold text-white truncate">
                            {item.producto.nombre}
                          </h3>
                        </div>
                        <span className="tabular-nums text-[14px] text-white font-semibold whitespace-nowrap">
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
                              className="px-2 py-0.5 rounded bg-[#111217] border border-white/[0.06] text-zinc-300 text-[11px] leading-normal"
                            >
                              {s.count}× {s.nombre}
                            </span>
                          ))}
                          {item.incluidosFijos.map((f, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] leading-normal"
                            >
                              Incluye: {f}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.observacion && (
                        <p className="text-[11px] text-[#E2C285] italic">
                          Nota: &ldquo;{item.observacion}&rdquo;
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                        {/* Control de cantidad */}
                        <div className="flex items-center gap-2 bg-[#09090B] border border-white/[0.08] rounded-lg px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(item.cartItemId, -1)}
                            className="w-6 h-6 rounded flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                            aria-label="Disminuir cantidad"
                          >
                            <span className="material-symbols-outlined text-sm">remove</span>
                          </button>
                          <span className="text-xs font-semibold text-[#E2C285] px-1 tabular-nums">
                            {item.cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(item.cartItemId, 1)}
                            className="w-6 h-6 rounded flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                            aria-label="Aumentar cantidad"
                          >
                            <span className="material-symbols-outlined text-sm">add</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          {tieneOpciones && (
                            <button
                              type="button"
                              onClick={() => onEditCartItem(item)}
                              className="text-[12px] font-semibold text-[#E2C285] hover:underline cursor-pointer"
                            >
                              Editar sabores
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onRemoveCartItem(item.cartItemId)}
                            aria-label="Eliminar producto"
                            className="text-zinc-400 hover:text-rose-400 flex items-center cursor-pointer transition-colors"
                          >
                            <span className="material-symbols-outlined text-lg">delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* MODALIDAD DE PEDIDO INTERACTIVA */}
              <div className="bg-[#14161D] border border-white/[0.08] p-4 rounded-xl shadow-md flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-zinc-200">
                    <span className="material-symbols-outlined text-[#E2C285] text-sm">
                      room_service
                    </span>
                    <span className="text-[12px] font-semibold uppercase tracking-wide">
                      Modalidad de Pedido
                    </span>
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/5 text-[#E2C285] border border-[#E2C285]/20">
                    Obligatorio
                  </span>
                </div>

                {/* 3 Botones Táctiles */}
                <div className="grid grid-cols-3 gap-1.5 bg-[#09090B] p-1 rounded-xl border border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => {
                      setOrderMode('DELIVERY');
                      if (serviceError) setServiceError('');
                    }}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      orderMode === 'DELIVERY'
                        ? 'bg-[#D91A2A] text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">delivery_dining</span>
                    <span>Delivery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderMode('RECOJO');
                      if (serviceError) setServiceError('');
                    }}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      orderMode === 'RECOJO'
                        ? 'bg-[#D91A2A] text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">storefront</span>
                    <span>Recojo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderMode('MESA');
                      if (serviceError) setServiceError('');
                    }}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      orderMode === 'MESA'
                        ? 'bg-[#D91A2A] text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">restaurant</span>
                    <span>Mesa</span>
                  </button>
                </div>

                {/* Detalle según modalidad */}
                <div key={orderMode} className="nikkei-soft-reveal">
                  {orderMode === 'DELIVERY' && (
                    <div className="flex flex-col gap-2.5 pt-0.5">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider">
                            1. Dirección y referencia (para cocina){' '}
                            <span className="text-[#D91A2A]">*</span>
                          </label>
                          <span className="text-[10px] text-[#E2C285] font-medium">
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
                          className={`w-full bg-[#09090B] border text-zinc-200 text-[13px] px-3 py-2.5 rounded-lg outline-none placeholder:text-zinc-500 transition-colors ${
                            serviceError ? 'border-[#D91A2A]' : 'border-white/[0.08] focus:border-white/[0.25]'
                          }`}
                        />
                        {serviceError && (
                          <span className="text-red-400 text-[11px] font-medium flex items-center gap-1">
                            <span className="material-symbols-outlined text-[13px]">error</span>
                            <span>{serviceError}</span>
                          </span>
                        )}
                      </div>

                      {deliveryConfig.activo && (
                        <div className="flex flex-col gap-1.5 pt-2 border-t border-white/[0.06]">
                          <label className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider flex items-center justify-between">
                            <span>
                              2. Acceso a tu ubicación (obligatorio){' '}
                              <span className="text-[#D91A2A]">*</span>
                            </span>
                            <span className="text-[10px] text-zinc-500 font-normal lowercase">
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
                      <label className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider flex items-center justify-between">
                        <span>¿Quién recoge? (Nombre y celular) <span className="text-[#D91A2A]">*</span></span>
                        <span className="text-[10px] text-zinc-500 font-normal lowercase">en local</span>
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
                        className={`w-full bg-[#09090B] border text-zinc-200 text-[13px] px-3 py-2.5 rounded-lg outline-none placeholder:text-zinc-500 transition-colors ${
                          serviceError ? 'border-[#D91A2A]' : 'border-white/[0.08] focus:border-white/[0.25]'
                        }`}
                      />
                      {serviceError && (
                        <span className="text-red-400 text-[11px] font-medium flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px]">error</span>
                          <span>{serviceError}</span>
                        </span>
                      )}
                      <p className="text-[11px] text-zinc-400">
                        Recojo directo en: {config.direccion_texto || 'Calle Gamarra 358, Salaverry'}
                      </p>
                    </div>
                  )}

                  {orderMode === 'MESA' && (
                    <div className="flex flex-col gap-2 pt-0.5">
                      <label className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider flex items-center justify-between">
                        <span>Número de Mesa <span className="text-[#D91A2A]">*</span></span>
                        <span className="text-[10px] text-zinc-500 font-normal lowercase">en salón</span>
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {['Mesa 1', 'Mesa 2', 'Mesa 3', 'Mesa 4', 'Mesa 5', 'Mesa 6', 'Mesa 7'].map((m) => {
                          const isSel = mesaNumeroWeb === m;
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => {
                                setMesaNumeroWeb(m);
                                if (serviceError) setServiceError('');
                              }}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                                isSel
                                  ? 'bg-[#D91A2A] text-white border-[#D91A2A] shadow-sm'
                                  : 'bg-[#09090B] text-zinc-300 border-white/[0.08] hover:border-white/20'
                              }`}
                            >
                              {m}
                            </button>
                          );
                        })}
                      </div>
                      <input
                        ref={serviceInputRef}
                        type="text"
                        value={mesaNumeroWeb}
                        onChange={(e) => {
                          setMesaNumeroWeb(e.target.value);
                          if (serviceError) setServiceError('');
                        }}
                        placeholder="Ej: Mesa 4 / Barra"
                        className={`w-full bg-[#09090B] border text-zinc-200 text-[13px] px-3 py-2 rounded-lg outline-none placeholder:text-zinc-500 transition-colors ${
                          serviceError ? 'border-[#D91A2A]' : 'border-white/[0.08] focus:border-white/[0.25]'
                        }`}
                      />
                      {serviceError && (
                        <span className="text-red-400 text-[11px] font-medium flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px]">error</span>
                          <span>{serviceError}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* TARJETA DISCRETA DEL CÓDIGO RÁPIDO PARA CAJA (UMA-...) */}
              <div className="bg-[#14161D] border border-white/[0.08] p-4 rounded-xl shadow-md flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-zinc-300 text-[12px] font-semibold">
                    <span className="material-symbols-outlined text-[16px] text-[#E2C285]">qr_code_2</span>
                    <span>Código de atención rápida</span>
                  </div>
                  <button
                    type="button"
                    onClick={onCopyCode}
                    className="px-2.5 py-1 rounded-lg bg-[#111217] hover:bg-[#181A24] border border-white/[0.08] text-zinc-200 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm text-[#E2C285]">
                      {codeCopied ? 'check' : 'content_copy'}
                    </span>
                    <span className={codeCopied ? 'text-[#E2C285]' : ''}>
                      {codeCopied ? '¡Copiado!' : 'Copiar'}
                    </span>
                  </button>
                </div>
                {/* Único lugar donde se permite Space Mono */}
                <div className="bg-[#09090B] px-3 py-2 rounded-lg font-['Space_Mono',monospace] text-[12px] text-[#E2C285] font-bold break-all select-all border border-white/[0.06]">
                  {umashiFastCode}
                </div>
                <p className="text-[11px] text-zinc-400">
                  Este código se envía en tu mensaje para cargar tu pedido automáticamente en caja sin esperas.
                </p>
              </div>

              {/* NOTAS PARA COCINA */}
              <div className="bg-[#14161D] border border-white/[0.08] p-4 rounded-xl shadow-md flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-zinc-200">
                  <span className="material-symbols-outlined text-[#E2C285] text-sm">
                    person_pin
                  </span>
                  <span className="text-[12px] font-semibold uppercase tracking-wide">
                    Notas para cocina
                  </span>
                </div>
                <input
                  type="text"
                  value={notasCocinaGeneral}
                  onChange={(e) => setNotasCocinaGeneral(e.target.value)}
                  placeholder="ej. Sin ajonjolí, salsa acevichada aparte"
                  className="w-full bg-[#09090B] border border-white/[0.08] text-zinc-200 text-[13px] px-3 py-2.5 rounded-lg outline-none placeholder:text-zinc-500 focus:border-white/[0.2] transition-colors"
                />
              </div>

              {/* DESGLOSE DE TOTAL */}
              <div className="bg-[#14161D] border border-white/[0.08] p-4 rounded-xl shadow-md flex flex-col gap-2">
                <div className="flex items-center justify-between text-[12px] text-zinc-400">
                  <span>Subtotal Productos</span>
                  <span className="tabular-nums text-[13px] text-zinc-200 font-medium">
                    S/ {subtotalCart.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[12px] text-zinc-400">
                  <span>Modalidad</span>
                  <span className="text-[11px] text-[#E2C285] font-semibold uppercase tracking-wider text-right">
                    {orderMode === 'DELIVERY'
                      ? 'Delivery a domicilio'
                      : orderMode === 'RECOJO'
                      ? 'Recojo en local'
                      : 'Consumo en mesa'}
                    {serviceInputRef.current?.value ? ` (${serviceInputRef.current.value})` : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[12px] text-zinc-400">
                  <span>Costo de Envío</span>
                  {orderMode !== 'DELIVERY' ? (
                    <span className="text-[11px] text-emerald-400 font-semibold uppercase tracking-wider">
                      GRATIS
                    </span>
                  ) : !deliveryConfig.activo ? (
                    <span className="text-[11px] text-emerald-400 font-semibold uppercase tracking-wider">
                      POR CONFIRMAR
                    </span>
                  ) : !deliveryCoords || !deliveryQuote ? (
                    <span className="text-[11px] text-amber-400 font-semibold uppercase tracking-wider">
                      {deliveryConfig.requerir_ubicacion_mapa
                        ? 'REQUIERE UBICACIÓN'
                        : 'POR CONFIRMAR'}
                    </span>
                  ) : deliveryQuote.modalidad === 'LOCAL' ? (
                    <span className="tabular-nums text-[13px] text-emerald-400 font-semibold">
                      S/ {(deliveryQuote.costoEnvio ?? 0).toFixed(2)}
                    </span>
                  ) : (
                    <span className="text-[11px] text-amber-400 font-semibold uppercase tracking-wider text-right">
                      VÍA INDRIVE (Por confirmar)
                    </span>
                  )}
                </div>
                <div className="w-full h-px bg-white/[0.08] my-1" />
                <div className="flex items-end justify-between">
                  <span className="text-[12px] uppercase tracking-wider text-zinc-400 font-semibold">
                    Total Estimado
                  </span>
                  <div className="flex flex-col items-end">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[16px] text-zinc-400 font-medium">
                        S/
                      </span>
                      <span className="tabular-nums text-[28px] text-[#E2C285] font-bold leading-none">
                        {estimatedTotal.toFixed(2)}
                      </span>
                    </div>
                    {isIndriveMode && (
                      <span className="text-[10px] text-amber-300 font-medium mt-1">
                        (+ envío InDrive)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* BOTÓN WHATSAPP */}
              <div className="pb-6 flex flex-col gap-2">
                {isMissingRequiredLocation && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11.5px] leading-relaxed flex items-start gap-2">
                    <span className="material-symbols-outlined text-[16px] text-amber-400 shrink-0 mt-0.5">
                      warning
                    </span>
                    <span>
                      Sin acceso a tu ubicación tu pedido Delivery no puede procesarse. Comparte tu ubicación arriba para calcular el monto de envío.
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={onSendWhatsApp}
                  className={`w-full py-4 px-4 rounded-full flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isMissingRequiredLocation
                      ? 'bg-zinc-800 text-zinc-400 border border-white/10'
                      : 'bg-[#D91A2A] hover:bg-[#B91C1C] text-white shadow-[0_6px_24px_rgba(217,26,42,0.4)] active:scale-[0.99]'
                  }`}
                >
                  <svg aria-hidden="true" className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24">
                    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.23 8.23 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.42 0-2.82-.37-4.06-1.07l-.29-.17-3.12.82.83-3.04-.19-.3a8.21 8.21 0 0 1-1.26-4.48c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43s-.56-1.35-.77-1.85c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.12.17 1.78 2.72 4.31 3.81.6.26 1.07.41 1.44.53.61.19 1.16.17 1.6.1.49-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.11-.23-.17-.48-.29z" />
                  </svg>
                  <span className="text-[13px] sm:text-[14px] font-semibold tracking-wide uppercase whitespace-nowrap">
                    Enviar Pedido por WhatsApp
                  </span>
                  <span className="material-symbols-outlined text-base font-bold shrink-0">
                    arrow_forward
                  </span>
                </button>
                <p className="text-center text-[11px] text-zinc-400">
                  Pagos: Efectivo, Tarjeta o Solo Yape (no aceptamos Plin)
                </p>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
};
