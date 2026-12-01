import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Check,
  LinkSimple,
  Moped,
  Storefront,
  Taxi,
  X,
} from '@phosphor-icons/react';
import type { DeliveryLatLng, DeliveryZonasConfig } from '../types/landing';
import {
  evaluateDeliveryLocation,
  haversineDistanceKm,
  normalizeDeliveryZonasConfig,
  parseGoogleMapsCoords,
} from '../utils/deliveryZones';

export interface DeliveryLocationMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  deliveryConfig: DeliveryZonasConfig;
  initialCoords: DeliveryLatLng | null;
  onConfirmCoords: (coords: DeliveryLatLng) => void;
}

const SALAVERRY_RADIUS_THRESHOLD_KM = 15;
const DEFAULT_MAP_ZOOM = 16;

function roundCoord(value: number): number {
  return Number(value.toFixed(6));
}

function resolveStartCoords(
  initialCoords: DeliveryLatLng | null,
  safeConfig: DeliveryZonasConfig
): DeliveryLatLng {
  if (
    initialCoords &&
    haversineDistanceKm(safeConfig.local_coords, initialCoords) <=
      SALAVERRY_RADIUS_THRESHOLD_KM
  ) {
    return {
      lat: roundCoord(initialCoords.lat),
      lng: roundCoord(initialCoords.lng),
    };
  }

  return {
    lat: roundCoord(safeConfig.local_coords.lat),
    lng: roundCoord(safeConfig.local_coords.lng),
  };
}

function createLocalStoreIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    iconSize: [96, 44],
    iconAnchor: [48, 16],
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;pointer-events:none;user-select:none;">
        <div style="width:28px;height:28px;border-radius:9999px;background:#181818;border:2px solid #E2C285;box-shadow:0 3px 10px rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;">
          <span style="width:8px;height:8px;border-radius:9999px;background:#E2C285;display:block;"></span>
        </div>
        <span style="margin-top:3px;padding:1px 6px;border-radius:9999px;background:rgba(0,0,0,0.82);border:1px solid rgba(226,194,133,0.45);color:#F5F2EB;font-size:10px;font-weight:600;line-height:1.2;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.4);">
          Umashi Makibar
        </span>
      </div>
    `,
  });
}

function createDeliveryPinIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    iconSize: [40, 48],
    iconAnchor: [20, 44],
    html: `
      <div style="width:40px;height:48px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.55));cursor:grab;">
        <svg width="40" height="48" viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="20" cy="44" rx="9" ry="3.5" fill="rgba(217,26,42,0.34)" />
          <path
            d="M20 5C12.82 5 7 10.82 7 18C7 27.75 20 44 20 44C20 44 33 27.75 33 18C33 10.82 27.18 5 20 5Z"
            fill="#D91A2A"
            stroke="#FFFFFF"
            stroke-width="2"
          />
          <circle cx="20" cy="18" r="5" fill="#FFFFFF" />
        </svg>
      </div>
    `,
  });
}

const DeliveryLocationMapModal: React.FC<DeliveryLocationMapModalProps> = ({
  isOpen,
  onClose,
  deliveryConfig,
  initialCoords,
  onConfirmCoords,
}) => {
  const safeConfig = useMemo(
    () => normalizeDeliveryZonasConfig(deliveryConfig),
    [deliveryConfig]
  );

  const initialCoordsRef = useRef<DeliveryLatLng | null>(initialCoords);
  initialCoordsRef.current = initialCoords;

  const [draftCoords, setDraftCoords] = useState<DeliveryLatLng>(() =>
    resolveStartCoords(initialCoords, safeConfig)
  );
  const [mapsLinkInput, setMapsLinkInput] = useState('');
  const [linkMatched, setLinkMatched] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const pinMarkerRef = useRef<L.Marker | null>(null);

  const draftQuote = useMemo(
    () => evaluateDeliveryLocation(draftCoords, safeConfig),
    [draftCoords, safeConfig]
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const startCoords = resolveStartCoords(initialCoordsRef.current, safeConfig);
    setDraftCoords(startCoords);
    setMapsLinkInput('');
    setLinkMatched(false);

    const container = mapContainerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: [startCoords.lat, startCoords.lng],
      zoom: DEFAULT_MAP_ZOOM,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    safeConfig.zonas
      .filter((z) => z.activo && z.poligono.length >= 3)
      .forEach((z) => {
        L.polygon(
          z.poligono.map((p) => [p.lat, p.lng] as L.LatLngExpression),
          {
            color: z.color,
            weight: 1.5,
            fillColor: z.color,
            fillOpacity: 0.12,
            interactive: false,
          }
        ).addTo(map);
      });

    L.marker([safeConfig.local_coords.lat, safeConfig.local_coords.lng], {
      icon: createLocalStoreIcon(),
      interactive: false,
      keyboard: false,
    }).addTo(map);

    const deliveryPin = L.marker([startCoords.lat, startCoords.lng], {
      icon: createDeliveryPinIcon(),
      draggable: true,
      autoPan: true,
    }).addTo(map);

    map.on('click', (event: L.LeafletMouseEvent) => {
      const next: DeliveryLatLng = {
        lat: roundCoord(event.latlng.lat),
        lng: roundCoord(event.latlng.lng),
      };
      deliveryPin.setLatLng([next.lat, next.lng]);
      setDraftCoords(next);
    });

    deliveryPin.on('dragend', () => {
      const pos = deliveryPin.getLatLng();
      setDraftCoords({
        lat: roundCoord(pos.lat),
        lng: roundCoord(pos.lng),
      });
    });

    mapRef.current = map;
    pinMarkerRef.current = deliveryPin;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      mapRef.current = null;
      pinMarkerRef.current = null;
      map.remove();
    };
  }, [isOpen, safeConfig]);

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  const handleCenterSalaverry = () => {
    const target: DeliveryLatLng = {
      lat: roundCoord(safeConfig.local_coords.lat),
      lng: roundCoord(safeConfig.local_coords.lng),
    };
    setDraftCoords(target);
    pinMarkerRef.current?.setLatLng([target.lat, target.lng]);
    mapRef.current?.flyTo([target.lat, target.lng], DEFAULT_MAP_ZOOM, {
      duration: 0.45,
    });
  };

  const handleMapsLinkChange = (value: string) => {
    setMapsLinkInput(value);
    const parsed = parseGoogleMapsCoords(value);
    if (parsed) {
      setDraftCoords(parsed);
      setLinkMatched(true);
      pinMarkerRef.current?.setLatLng([parsed.lat, parsed.lng]);
      mapRef.current?.flyTo([parsed.lat, parsed.lng], DEFAULT_MAP_ZOOM, {
        duration: 0.45,
      });
    } else {
      setLinkMatched(false);
    }
  };

  const handleConfirm = () => {
    onConfirmCoords(draftCoords);
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4 nikkei-backdrop-enter"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delivery-map-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full sm:max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl bg-[#181818] border border-white/15 shadow-2xl nikkei-modal-enter"
      >
        {/* Cabecera fija */}
        <div className="shrink-0 px-4 sm:px-5 py-3.5 bg-[#000000] border-b border-white/10 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3
              id="delivery-map-modal-title"
              className="text-base font-bold text-[#F5F2EB] leading-snug"
            >
              Elige el punto de entrega
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
              Toca el mapa o arrastra el pin rojo hasta la dirección exacta
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar mapa"
            className="w-10 h-10 rounded-xl bg-[#181818] hover:bg-[#1F1F1F] border border-white/10 text-zinc-300 hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X size={18} weight="bold" />
          </button>
        </div>

        {/* Cuerpo scrollable en pantallas muy pequeñas */}
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col">
          {/* Barra compacta de acciones rápidas */}
          <div className="shrink-0 px-4 sm:px-5 py-2.5 bg-[#181818] border-b border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <button
              type="button"
              onClick={handleCenterSalaverry}
              className="px-3 py-2 rounded-xl bg-[#1F1F1F] hover:bg-[#272727] border border-white/15 text-[#F5F2EB] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
            >
              <Storefront size={15} weight="regular" className="text-[#E2C285] shrink-0" />
              <span>Centrar en Salaverry</span>
            </button>

            <div className="relative flex-1 min-w-0">
              <LinkSimple
                size={15}
                weight="regular"
                className="text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="text"
                value={mapsLinkInput}
                onChange={(event) => handleMapsLinkChange(event.target.value)}
                placeholder="Pegar link de Google Maps (opcional)"
                aria-label="Pegar link de Google Maps (opcional)"
                className="w-full pl-8 pr-8 py-2 rounded-xl bg-[#000000] border border-white/15 text-xs text-[#F5F2EB] placeholder:text-zinc-500"
              />
              {linkMatched && (
                <span
                  title="Coordenadas detectadas"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center"
                >
                  <Check size={12} weight="bold" />
                </span>
              )}
            </div>
          </div>

          {/* Contenedor Leaflet */}
          <div className="relative isolate z-0 w-full bg-[#000000]">
            <div ref={mapContainerRef} className="h-[320px] sm:h-[400px] w-full" />
          </div>
        </div>

        {/* Footer fijo con cotización en vivo */}
        <div className="shrink-0 px-4 sm:px-5 py-3.5 bg-[#000000] border-t border-white/10 flex flex-col gap-3">
          {draftQuote.modalidad === 'LOCAL' ? (
            <div className="px-3 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <Moped size={18} weight="regular" className="text-emerald-400 shrink-0" />
                <span className="text-xs font-semibold text-emerald-300 truncate">
                  Repartidor Umashi · {draftQuote.zonaNombre} ({draftQuote.distanciaKm} km)
                </span>
              </div>
              <span className="font-mono-ui tabular-nums text-xs font-bold text-emerald-200 bg-emerald-500/20 border border-emerald-500/35 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                S/ {(draftQuote.costoEnvio ?? 0).toFixed(2)}
              </span>
            </div>
          ) : (
            <div className="px-3 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col gap-1">
              <div className="flex items-center gap-2 min-w-0">
                <Taxi size={18} weight="regular" className="text-amber-400 shrink-0" />
                <span className="text-xs font-semibold text-amber-300">
                  Envío vía InDrive · {draftQuote.distanciaKm} km
                </span>
              </div>
              <p className="text-xs text-amber-200/85 leading-snug">
                {draftQuote.mensaje}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full py-3 rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] shadow-[0_4px_16px_rgba(217,26,42,0.35)] cursor-pointer"
          >
            <span>Confirmar ubicación de entrega</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default DeliveryLocationMapModal;
