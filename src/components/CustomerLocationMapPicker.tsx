import React, { Suspense, useState } from 'react';
import {
  ArrowSquareOut,
  ArrowsClockwise,
  CircleNotch,
  Crosshair,
  MapPin,
  MapTrifold,
  Moped,
  Taxi,
  WarningCircle,
} from '@phosphor-icons/react';
import type {
  DeliveryLatLng,
  DeliveryQuoteResult,
  DeliveryZonasConfig,
} from '../types/landing';
import { buildGoogleMapsUrl } from '../utils/deliveryZones';

const DeliveryLocationMapModal = React.lazy(
  () => import('./DeliveryLocationMapModal')
);

export interface CustomerLocationMapPickerProps {
  deliveryConfig: DeliveryZonasConfig;
  coords: DeliveryLatLng | null;
  onChangeCoords: (coords: DeliveryLatLng | null) => void;
  quote: DeliveryQuoteResult | null;
  error?: string;
}

export const CustomerLocationMapPicker: React.FC<CustomerLocationMapPickerProps> = ({
  deliveryConfig,
  coords,
  onChangeCoords,
  quote,
  error,
}) => {
  const [isLocating, setIsLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  const handleRequestGps = () => {
    setGeoError('');

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoError(
        'Tu navegador no permite acceder a la ubicación GPS. Prueba desde otro navegador o cambia a Recojo en local.'
      );
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        setGeoError('');
        onChangeCoords({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        });
      },
      (err) => {
        setIsLocating(false);
        if (err.code === 1) {
          setGeoError(
            'Permiso de ubicación rechazado. Toca el icono de candado o ajustes junto a la dirección web en tu navegador, activa "Ubicación" y vuelve a intentarlo, o cambia a Recojo en local.'
          );
        } else if (err.code === 3) {
          setGeoError(
            'El GPS tardó demasiado en responder. Verifica que la ubicación de tu dispositivo esté activada e inténtalo nuevamente.'
          );
        } else {
          setGeoError(
            'No pudimos detectar tu ubicación GPS en este momento. Activa la ubicación de tu dispositivo e inténtalo de nuevo.'
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 30000,
      }
    );
  };

  const handleConfirmMapCoords = (newCoords: DeliveryLatLng) => {
    setGeoError('');
    onChangeCoords(newCoords);
  };

  const renderLocationActionsBar = (activeCoords: DeliveryLatLng, withBorderTop: boolean) => (
    <div
      className={`flex flex-wrap items-center justify-between gap-2.5 ${
        withBorderTop ? 'pt-2.5 border-t border-white/10' : ''
      }`}
    >
      <a
        href={buildGoogleMapsUrl(activeCoords)}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs font-medium text-[#F4EFE6] hover:text-[#E51B1B] underline decoration-white/25 underline-offset-4 whitespace-nowrap inline-flex items-center gap-1 transition-colors"
      >
        <span>Ver en Google Maps</span>
        <ArrowSquareOut size={14} weight="regular" />
      </a>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setIsMapModalOpen(true)}
          className="px-3 py-1.5 rounded-full bg-[#1C1C1F] hover:bg-[#26262A] border border-white/12 text-[#F4EFE6] text-xs font-semibold inline-flex items-center gap-1.5 transition-all duration-200 active:scale-[0.98] cursor-pointer"
        >
          <MapTrifold size={14} weight="regular" className="text-[#E51B1B]" />
          <span>Elegir en el mapa</span>
        </button>

        <button
          type="button"
          onClick={handleRequestGps}
          disabled={isLocating}
          className="px-3 py-1.5 rounded-full bg-[#1C1C1F] hover:bg-[#26262A] border border-white/12 text-[#F4EFE6] text-xs font-semibold inline-flex items-center gap-1.5 transition-all duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-60 disabled:active:scale-100"
        >
          {isLocating ? (
            <CircleNotch size={14} weight="bold" className="text-[#F4EFE6] animate-spin" />
          ) : (
            <ArrowsClockwise size={14} weight="regular" className="text-[#F4EFE6]" />
          )}
          <span>{isLocating ? 'Actualizando...' : 'Mi GPS'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {!coords ? (
        <div
          className={`rounded-xl bg-[#141414] border p-4 flex flex-col gap-3 transition-colors duration-200 ${
            error
              ? 'border-[#E51B1B] shadow-[0_0_0_1px_rgba(229,27,27,0.35)]'
              : 'border-white/12'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#E51B1B]/15 border border-[#E51B1B]/35 flex items-center justify-center shrink-0 mt-0.5">
              <Crosshair size={18} weight="regular" className="text-[#E51B1B]" />
            </div>
            <div className="flex flex-col gap-1">
              <h4 className="text-sm font-semibold text-[#F4EFE6] leading-snug">
                Comparte tu ubicación
              </h4>
              <p className="text-xs text-[#A8A29E] leading-relaxed">
                Usa tu GPS o elige la dirección exacta en el mapa de Salaverry para calcular el delivery.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleRequestGps}
              disabled={isLocating}
              className="w-full py-3 px-4 rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] shadow-[0_4px_16px_rgba(229,27,27,0.3)] cursor-pointer disabled:opacity-60 disabled:cursor-wait disabled:active:scale-100"
            >
              {isLocating ? (
                <CircleNotch size={18} weight="bold" className="shrink-0 animate-spin" />
              ) : (
                <Crosshair size={18} weight="regular" className="shrink-0" />
              )}
              <span>
                {isLocating
                  ? 'Obteniendo tu ubicación...'
                  : 'Permitir acceso a mi ubicación y calcular delivery'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsMapModalOpen(true)}
              className="w-full py-2.5 px-4 rounded-full bg-[#1C1C1F] hover:bg-[#26262A] border border-white/15 text-[#F4EFE6] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer"
            >
              <MapTrifold size={18} weight="regular" className="text-[#E51B1B] shrink-0" />
              <span>¿Es para otra dirección? Ubícala en el mapa</span>
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="px-3 py-2 rounded-lg bg-[#E51B1B]/15 border border-[#E51B1B]/50 text-red-200 text-xs font-medium flex items-start gap-2"
            >
              <WarningCircle size={16} weight="regular" className="text-[#E51B1B] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {geoError && (
            <div
              role="alert"
              className="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed flex items-start gap-2"
            >
              <MapPin size={16} weight="regular" className="text-amber-400 shrink-0 mt-0.5" />
              <span>{geoError}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {quote ? (
            <div
              className={`px-4 py-3.5 rounded-xl bg-[#141414] border flex flex-col gap-2.5 ${
                quote.modalidad === 'LOCAL'
                  ? 'border-emerald-500/30'
                  : 'border-amber-500/35'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {quote.modalidad === 'LOCAL' ? (
                    <Moped size={18} weight="regular" className="shrink-0 text-emerald-400" />
                  ) : (
                    <Taxi size={18} weight="regular" className="shrink-0 text-amber-400" />
                  )}
                  <span className="text-xs font-semibold text-[#F4EFE6] leading-snug">
                    {quote.modalidad === 'LOCAL'
                      ? 'Ubicación verificada · Repartidor Umashi'
                      : 'Ubicación verificada · Envío vía InDrive'}
                  </span>
                </div>

                {quote.modalidad === 'LOCAL' ? (
                  <span className="font-mono-ui tabular-nums text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                    S/ {(quote.costoEnvio ?? 0).toFixed(2)}
                  </span>
                ) : (
                  <span className="font-mono-ui tabular-nums text-xs font-semibold text-amber-200 bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                    {quote.distanciaKm} km
                  </span>
                )}
              </div>

              <p className="text-xs leading-relaxed text-[#A8A29E]">
                {quote.modalidad === 'LOCAL'
                  ? `${quote.zonaNombre} · ${quote.distanciaKm} km desde el local`
                  : quote.mensaje}
              </p>

              {quote.distanciaKm > 10 && (
                <div className="px-3 py-2 rounded-lg bg-[#1C1C1F] border border-white/12 text-[#F4EFE6] text-xs leading-relaxed flex items-center gap-2">
                  <MapTrifold size={15} weight="regular" className="text-[#E51B1B] shrink-0" />
                  <span>¿El pedido es para Salaverry? Puedes mover el pin en el mapa.</span>
                </div>
              )}

              {renderLocationActionsBar(coords, true)}
            </div>
          ) : (
            <div className="px-4 py-3 rounded-xl bg-[#141414] border border-white/12">
              {renderLocationActionsBar(coords, false)}
            </div>
          )}

          {geoError && (
            <div
              role="alert"
              className="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed flex items-start gap-2"
            >
              <MapPin size={16} weight="regular" className="text-amber-400 shrink-0 mt-0.5" />
              <span>{geoError}</span>
            </div>
          )}
        </div>
      )}

      <Suspense fallback={null}>
        {isMapModalOpen && (
          <DeliveryLocationMapModal
            isOpen={isMapModalOpen}
            onClose={() => setIsMapModalOpen(false)}
            deliveryConfig={deliveryConfig}
            initialCoords={coords}
            onConfirmCoords={handleConfirmMapCoords}
          />
        )}
      </Suspense>
    </>
  );
};
