import type {
  DeliveryLatLng,
  DeliveryQuoteResult,
  DeliveryZona,
  DeliveryZonasConfig,
} from '../types/landing';

export const UMASHI_LOCAL_COORDS: DeliveryLatLng = {
  lat: -8.222884,
  lng: -78.976367,
};

export const DEFAULT_DELIVERY_ZONAS_CONFIG: DeliveryZonasConfig = {
  activo: true,
  requerir_ubicacion_mapa: true,
  local_coords: { ...UMASHI_LOCAL_COORDS },
  distancia_indrive_km: null,
  nota_indrive: 'Envío vía InDrive (costo según app al confirmar)',
  zonas: [],
};

function isValidLatLng(val: unknown): val is DeliveryLatLng {
  if (!val || typeof val !== 'object') return false;
  const candidate = val as Record<string, unknown>;
  return (
    typeof candidate.lat === 'number' &&
    Number.isFinite(candidate.lat) &&
    candidate.lat >= -90 &&
    candidate.lat <= 90 &&
    typeof candidate.lng === 'number' &&
    Number.isFinite(candidate.lng) &&
    candidate.lng >= -180 &&
    candidate.lng <= 180
  );
}

export function normalizeDeliveryZonasConfig(
  raw?: DeliveryZonasConfig | null
): DeliveryZonasConfig {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_DELIVERY_ZONAS_CONFIG,
      local_coords: { ...UMASHI_LOCAL_COORDS },
      zonas: [],
    };
  }

  const localCoords = isValidLatLng(raw.local_coords)
    ? { lat: raw.local_coords.lat, lng: raw.local_coords.lng }
    : { ...UMASHI_LOCAL_COORDS };

  const distanciaIndrive =
    typeof raw.distancia_indrive_km === 'number' &&
    Number.isFinite(raw.distancia_indrive_km) &&
    raw.distancia_indrive_km > 0
      ? raw.distancia_indrive_km
      : null;

  const notaIndrive =
    typeof raw.nota_indrive === 'string' && raw.nota_indrive.trim()
      ? raw.nota_indrive.trim()
      : DEFAULT_DELIVERY_ZONAS_CONFIG.nota_indrive;

  const zonas: DeliveryZona[] = Array.isArray(raw.zonas)
    ? raw.zonas
        .filter((z): z is DeliveryZona => Boolean(z && typeof z === 'object'))
        .map((z, idx) => ({
          id: typeof z.id === 'string' && z.id.trim() ? z.id.trim() : `zona-${idx + 1}`,
          nombre:
            typeof z.nombre === 'string' && z.nombre.trim()
              ? z.nombre.trim()
              : `Zona ${idx + 1}`,
          tipo: z.tipo === 'INDRIVE' ? 'INDRIVE' : 'LOCAL',
          precio:
            typeof z.precio === 'number' && Number.isFinite(z.precio) && z.precio >= 0
              ? Math.round(z.precio * 100) / 100
              : 0,
          color: typeof z.color === 'string' && z.color.trim() ? z.color.trim() : '#10b981',
          activo: z.activo !== false,
          poligono: Array.isArray(z.poligono)
            ? z.poligono
                .filter(isValidLatLng)
                .map((p) => ({ lat: p.lat, lng: p.lng }))
            : [],
        }))
    : [];

  return {
    activo: true,
    requerir_ubicacion_mapa: raw.requerir_ubicacion_mapa !== false,
    local_coords: localCoords,
    distancia_indrive_km: distanciaIndrive,
    nota_indrive: notaIndrive,
    zonas,
  };
}

/**
 * Distancia Haversine en kilómetros entre dos puntos, redondeada a 2 decimales.
 */
export function haversineDistanceKm(a: DeliveryLatLng, b: DeliveryLatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);

  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  const km = R * c;
  return Math.round((km + Number.EPSILON) * 100) / 100;
}

/**
 * Algoritmo Ray Casting para determinar si un punto cae dentro de un polígono.
 */
export function isPointInPolygon(
  point: DeliveryLatLng,
  polygon: DeliveryLatLng[]
): boolean {
  if (!Array.isArray(polygon) || polygon.length < 3) return false;

  let inside = false;
  const x = point.lng;
  const y = point.lat;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng;
    const yi = polygon[i].lat;
    const xj = polygon[j].lng;
    const yj = polygon[j].lat;

    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }

  return inside;
}

/**
 * Área aproximada usando fórmula de Shoelace con proyección coseno de latitud.
 * Permite priorizar la zona más pequeña si hay polígonos concéntricos superpuestos.
 */
export function polygonAreaApprox(polygon: DeliveryLatLng[]): number {
  if (!Array.isArray(polygon) || polygon.length < 3) return Number.POSITIVE_INFINITY;

  const avgLat =
    polygon.reduce((sum, p) => sum + p.lat, 0) / polygon.length;
  const cosLat = Math.cos((avgLat * Math.PI) / 180) || 1;

  let area = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xj = polygon[j].lng * cosLat;
    const yj = polygon[j].lat;
    const xi = polygon[i].lng * cosLat;
    const yi = polygon[i].lat;
    area += xj * yi - xi * yj;
  }

  return Math.abs(area) / 2;
}

/**
 * Evalúa la ubicación del cliente frente a las zonas configuradas y umbral de distancia.
 */
export function evaluateDeliveryLocation(
  point: DeliveryLatLng,
  config: DeliveryZonasConfig
): DeliveryQuoteResult {
  const safeConfig = normalizeDeliveryZonasConfig(config);
  const distanciaKm = haversineDistanceKm(safeConfig.local_coords, point);

  if (
    safeConfig.distancia_indrive_km !== null &&
    safeConfig.distancia_indrive_km > 0 &&
    distanciaKm >= safeConfig.distancia_indrive_km
  ) {
    return {
      modalidad: 'INDRIVE',
      costoEnvio: null,
      zonaId: null,
      zonaNombre: 'Distancia extendida',
      distanciaKm,
      mensaje: safeConfig.nota_indrive,
      motivoIndrive: 'DISTANCIA',
    };
  }

  const matchingZones = safeConfig.zonas
    .filter((z) => z.activo && z.poligono.length >= 3 && isPointInPolygon(point, z.poligono))
    .sort((a, b) => polygonAreaApprox(a.poligono) - polygonAreaApprox(b.poligono));

  if (matchingZones.length > 0) {
    const chosen = matchingZones[0];
    if (chosen.tipo === 'LOCAL') {
      const costo = Math.max(0, Math.round((Number(chosen.precio) || 0) * 100) / 100);
      return {
        modalidad: 'LOCAL',
        costoEnvio: costo,
        zonaId: chosen.id,
        zonaNombre: chosen.nombre,
        distanciaKm,
        mensaje: `Repartidor Umashi · S/ ${costo.toFixed(2)}`,
      };
    }

    return {
      modalidad: 'INDRIVE',
      costoEnvio: null,
      zonaId: chosen.id,
      zonaNombre: chosen.nombre,
      distanciaKm,
      mensaje: safeConfig.nota_indrive,
      motivoIndrive: 'ZONA_INDRIVE',
    };
  }

  return {
    modalidad: 'INDRIVE',
    costoEnvio: null,
    zonaId: null,
    zonaNombre: 'Fuera de zonas locales',
    distanciaKm,
    mensaje: safeConfig.nota_indrive,
    motivoIndrive: 'FUERA_DE_ZONAS',
  };
}

export function buildGoogleMapsUrl(coords: DeliveryLatLng): string {
  const lat = Number(coords.lat.toFixed(6));
  const lng = Number(coords.lng.toFixed(6));
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

/**
 * Extrae coordenadas desde enlaces de Google Maps (@lat,lng, ?q=lat,lng, ll=lat,lng,
 * destination=lat,lng, !3dlat!4dlng) o texto plano "lat, lng".
 */
export function parseGoogleMapsCoords(raw: string): DeliveryLatLng | null {
  if (!raw || typeof raw !== 'string') return null;
  const text = raw.trim();
  if (!text) return null;

  const toValidCoords = (latStr: string, lngStr: string): DeliveryLatLng | null => {
    const lat = Number.parseFloat(latStr);
    const lng = Number.parseFloat(lngStr);
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    ) {
      return {
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
      };
    }
    return null;
  };

  // 1. Formato !3dLAT!4dLNG (embed/place)
  const pbMatch = text.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/i);
  if (pbMatch) {
    const res = toValidCoords(pbMatch[1], pbMatch[2]);
    if (res) return res;
  }

  // 2. Parámetros URL ?q=lat,lng, ll=lat,lng, destination=lat,lng, query=lat,lng, center=lat,lng
  const queryMatch = text.match(
    /[?&](?:q|query|ll|sll|destination|origin|center)=(-?\d+(?:\.\d+)?)(?:,|%2C|\s+)(-?\d+(?:\.\d+)?)/i
  );
  if (queryMatch) {
    const res = toValidCoords(queryMatch[1], queryMatch[2]);
    if (res) return res;
  }

  // 3. Formato @lat,lng en URL de Google Maps
  const atMatch = text.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (atMatch) {
    const res = toValidCoords(atMatch[1], atMatch[2]);
    if (res) return res;
  }

  // 4. Texto directo "lat, lng" o "lat lng"
  const plainMatch = text.match(
    /^\s*(-?\d{1,2}\.\d+)\s*[,;\s]\s*(-?\d{1,3}\.\d+)\s*$/
  );
  if (plainMatch) {
    const res = toValidCoords(plainMatch[1], plainMatch[2]);
    if (res) return res;
  }

  return null;
}
