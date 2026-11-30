import React, { useState } from 'react';
import type {
  DeliveryLatLng,
  DeliveryQuoteResult,
  DeliveryZonasConfig,
} from '../types/landing';
import { buildGoogleMapsUrl } from '../utils/deliveryZones';

export interface CustomerLocationMapPickerProps {
  deliveryConfig: DeliveryZonasConfig;
  coords: DeliveryLatLng | null;
  onChangeCoords: (coords: DeliveryLatLng | null) => void;
  quote: DeliveryQuoteResult | null;
  error?: string;
}

export const CustomerLocationMapPicker: React.FC<CustomerLocationMapPickerProps> = ({
  deliveryConfig: _deliveryConfig,
  coords,
  onChangeCoords,
  quote,
  error,
}) => {
  const [isLocating, setIsLocating] = useState(false);
  const [geoError, setGeoError] = useState('');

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

  if (!coords) {
    return (
      <div
        className={`rounded-xl bg-[#09090B] border p-3.5 flex flex-col gap-3 transition-colors ${
          error
            ? 'border-[#D91A2A] shadow-[0_0_0_1px_rgba(217,26,42,0.35)]'
            : 'border-white/[0.08]'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#D91A2A]/15 border border-[#D91A2A]/35 flex items-center justify-center shrink-0 mt-0.5">
            <span className="material-symbols-outlined text-[18px] text-[#D91A2A]">
              my_location
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <h4 className="text-[13px] font-semibold text-[#F5F2EB] leading-snug">
              Permiso de ubicación obligatorio
            </h4>
            <p className="text-[11.5px] text-zinc-400 leading-relaxed">
              Necesitamos acceso a tu ubicación para calcular el monto exacto de delivery. Sin este dato tu pedido no podrá procesarse.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRequestGps}
          disabled={isLocating}
          className="w-full py-3 px-4 rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white text-[12px] sm:text-[13px] font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99] shadow-[0_4px_16px_rgba(217,26,42,0.35)] cursor-pointer disabled:opacity-60 disabled:cursor-wait"
        >
          <span
            className={`material-symbols-outlined text-[17px] shrink-0 ${
              isLocating ? 'animate-spin' : ''
            }`}
          >
            {isLocating ? 'progress_activity' : 'my_location'}
          </span>
          <span>
            {isLocating
              ? 'Obteniendo tu ubicación...'
              : 'Permitir acceso a mi ubicación y calcular delivery'}
          </span>
        </button>

        {error && (
          <div
            role="alert"
            className="px-3 py-2 rounded-lg bg-[#D91A2A]/15 border border-[#D91A2A]/50 text-red-200 text-[11px] font-medium flex items-start gap-2"
          >
            <span className="material-symbols-outlined text-[15px] text-[#D91A2A] shrink-0 mt-0.5">
              error
            </span>
            <span>{error}</span>
          </div>
        )}

        {geoError && (
          <div
            role="alert"
            className="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px] leading-relaxed flex items-start gap-2"
          >
            <span className="material-symbols-outlined text-[15px] text-amber-400 shrink-0 mt-0.5">
              location_off
            </span>
            <span>{geoError}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {quote ? (
        <div
          className={`px-3.5 py-3 rounded-xl border flex flex-col gap-2 ${
            quote.modalidad === 'LOCAL'
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : 'bg-amber-500/10 border-amber-500/30'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`material-symbols-outlined text-[18px] shrink-0 ${
                  quote.modalidad === 'LOCAL' ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {quote.modalidad === 'LOCAL' ? 'two_wheeler' : 'local_taxi'}
              </span>
              <span
                className={`text-[12px] font-bold leading-snug ${
                  quote.modalidad === 'LOCAL' ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {quote.modalidad === 'LOCAL'
                  ? 'Ubicación verificada · Repartidor Umashi'
                  : 'Ubicación verificada · Envío vía InDrive'}
              </span>
            </div>

            {quote.modalidad === 'LOCAL' ? (
              <span className="tabular-nums text-[12px] font-bold text-emerald-200 bg-emerald-500/20 border border-emerald-500/35 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                S/ {(quote.costoEnvio ?? 0).toFixed(2)}
              </span>
            ) : (
              <span className="tabular-nums text-[11px] font-semibold text-amber-200 bg-amber-500/20 border border-amber-500/35 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                {quote.distanciaKm} km
              </span>
            )}
          </div>

          <p
            className={`text-[11.5px] leading-relaxed ${
              quote.modalidad === 'LOCAL' ? 'text-emerald-200/85' : 'text-amber-200/85'
            }`}
          >
            {quote.modalidad === 'LOCAL'
              ? `${quote.zonaNombre} · ${quote.distanciaKm} km desde el local`
              : quote.mensaje}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
            <a
              href={buildGoogleMapsUrl(coords)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-medium text-[#E2C285] hover:underline whitespace-nowrap"
            >
              Ver ubicación en Google Maps ↗
            </a>

            <button
              type="button"
              onClick={handleRequestGps}
              disabled={isLocating}
              className="px-2.5 py-1 rounded-lg bg-[#14161D] hover:bg-[#1a1d27] border border-white/[0.1] text-zinc-200 text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <span
                className={`material-symbols-outlined text-[14px] text-[#E2C285] ${
                  isLocating ? 'animate-spin' : ''
                }`}
              >
                {isLocating ? 'progress_activity' : 'refresh'}
              </span>
              <span>{isLocating ? 'Actualizando...' : 'Actualizar ubicación'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="px-3.5 py-3 rounded-xl bg-[#09090B] border border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <a
            href={buildGoogleMapsUrl(coords)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-medium text-[#E2C285] hover:underline whitespace-nowrap"
          >
            Ver ubicación en Google Maps ↗
          </a>
          <button
            type="button"
            onClick={handleRequestGps}
            disabled={isLocating}
            className="px-2.5 py-1 rounded-lg bg-[#14161D] hover:bg-[#1a1d27] border border-white/[0.1] text-zinc-200 text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
          >
            <span
              className={`material-symbols-outlined text-[14px] text-[#E2C285] ${
                isLocating ? 'animate-spin' : ''
              }`}
            >
              {isLocating ? 'progress_activity' : 'refresh'}
            </span>
            <span>{isLocating ? 'Actualizando...' : 'Actualizar ubicación'}</span>
          </button>
        </div>
      )}

      {geoError && (
        <div
          role="alert"
          className="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px] leading-relaxed flex items-start gap-2"
        >
          <span className="material-symbols-outlined text-[15px] text-amber-400 shrink-0 mt-0.5">
            location_off
          </span>
          <span>{geoError}</span>
        </div>
      )}
    </div>
  );
};
