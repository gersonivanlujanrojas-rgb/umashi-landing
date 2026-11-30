import React, { useState } from 'react';
import {
  ArrowSquareOut,
  ArrowsClockwise,
  CircleNotch,
  Crosshair,
  MapPin,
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
        className={`rounded-xl bg-[#000000] border p-3.5 flex flex-col gap-3 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          error
            ? 'border-[#D91A2A] shadow-[0_0_0_1px_rgba(217,26,42,0.35)]'
            : 'border-white/10'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#D91A2A]/15 border border-[#D91A2A]/35 flex items-center justify-center shrink-0 mt-0.5">
            <Crosshair size={18} weight="regular" className="text-[#D91A2A]" />
          </div>
          <div className="flex flex-col gap-1">
            <h4 className="text-sm font-semibold text-[#F5F2EB] leading-snug">
              Permiso de ubicación obligatorio
            </h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Necesitamos acceso a tu ubicación para calcular el monto exacto de delivery. Sin este dato tu pedido no podrá procesarse.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRequestGps}
          disabled={isLocating}
          className="w-full py-3 px-4 rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] shadow-[0_4px_16px_rgba(217,26,42,0.35)] cursor-pointer disabled:opacity-60 disabled:cursor-wait disabled:active:scale-100"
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

        {error && (
          <div
            role="alert"
            className="px-3 py-2 rounded-lg bg-[#D91A2A]/15 border border-[#D91A2A]/50 text-red-200 text-xs font-medium flex items-start gap-2"
          >
            <WarningCircle size={16} weight="regular" className="text-[#D91A2A] shrink-0 mt-0.5" />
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
              {quote.modalidad === 'LOCAL' ? (
                <Moped size={18} weight="regular" className="shrink-0 text-emerald-400" />
              ) : (
                <Taxi size={18} weight="regular" className="shrink-0 text-amber-400" />
              )}
              <span
                className={`text-xs font-bold leading-snug ${
                  quote.modalidad === 'LOCAL' ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {quote.modalidad === 'LOCAL'
                  ? 'Ubicación verificada · Repartidor Umashi'
                  : 'Ubicación verificada · Envío vía InDrive'}
              </span>
            </div>

            {quote.modalidad === 'LOCAL' ? (
              <span className="font-mono-ui tabular-nums text-xs font-bold text-emerald-200 bg-emerald-500/20 border border-emerald-500/35 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                S/ {(quote.costoEnvio ?? 0).toFixed(2)}
              </span>
            ) : (
              <span className="font-mono-ui tabular-nums text-xs font-semibold text-amber-200 bg-amber-500/20 border border-amber-500/35 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                {quote.distanciaKm} km
              </span>
            )}
          </div>

          <p
            className={`text-xs leading-relaxed ${
              quote.modalidad === 'LOCAL' ? 'text-emerald-200/85' : 'text-amber-200/85'
            }`}
          >
            {quote.modalidad === 'LOCAL'
              ? `${quote.zonaNombre} · ${quote.distanciaKm} km desde el local`
              : quote.mensaje}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
            <a
              href={buildGoogleMapsUrl(coords)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-[#E2C285] hover:underline whitespace-nowrap inline-flex items-center gap-1"
            >
              <span>Ver ubicación en Google Maps</span>
              <ArrowSquareOut size={14} weight="regular" />
            </a>

            <button
              type="button"
              onClick={handleRequestGps}
              disabled={isLocating}
              className="px-2.5 py-1 rounded-lg bg-[#181818] hover:bg-[#1F1F1F] border border-white/10 text-zinc-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer disabled:opacity-60 disabled:active:scale-100"
            >
              {isLocating ? (
                <CircleNotch size={14} weight="bold" className="text-[#E2C285] animate-spin" />
              ) : (
                <ArrowsClockwise size={14} weight="regular" className="text-[#E2C285]" />
              )}
              <span>{isLocating ? 'Actualizando...' : 'Actualizar ubicación'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="px-3.5 py-3 rounded-xl bg-[#000000] border border-white/10 flex flex-wrap items-center justify-between gap-2">
          <a
            href={buildGoogleMapsUrl(coords)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-[#E2C285] hover:underline whitespace-nowrap inline-flex items-center gap-1"
          >
            <span>Ver ubicación en Google Maps</span>
            <ArrowSquareOut size={14} weight="regular" />
          </a>
          <button
            type="button"
            onClick={handleRequestGps}
            disabled={isLocating}
            className="px-2.5 py-1 rounded-lg bg-[#181818] hover:bg-[#1F1F1F] border border-white/10 text-zinc-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer disabled:opacity-60 disabled:active:scale-100"
          >
            {isLocating ? (
              <CircleNotch size={14} weight="bold" className="text-[#E2C285] animate-spin" />
            ) : (
              <ArrowsClockwise size={14} weight="regular" className="text-[#E2C285]" />
            )}
            <span>{isLocating ? 'Actualizando...' : 'Actualizar ubicación'}</span>
          </button>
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
  );
};
