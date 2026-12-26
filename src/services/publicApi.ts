import { parseCartaPublicaPayload, type CartaPublicaPayload } from '../data/cartaPublicaLoader';
import type { FestividadPublica, LegalRecord } from '../types/landing';

const RAW_API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ||
  'https://sistema.umashimakibar.com';

export const PUBLIC_POS_API_BASE = RAW_API_BASE.replace(/\/+$/, '');

export interface LivePublicCatalogoResult {
  payload: CartaPublicaPayload;
  festividadActual: FestividadPublica | null;
  syncedAt: string;
}

export async function fetchLivePublicCatalogo(
  timeoutMs = 2800
): Promise<LivePublicCatalogoResult | null> {
  try {
    const res = await fetch(`${PUBLIC_POS_API_BASE}/api/public/catalogo`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      return null;
    }

    const json = await res.json().catch(() => null);
    if (
      !json ||
      json.success !== true ||
      !json.data ||
      !Array.isArray(json.data.categorias) ||
      !Array.isArray(json.data.productos) ||
      json.data.productos.length === 0
    ) {
      return null;
    }

    const syncedAt = new Date().toISOString();
    const payload = parseCartaPublicaPayload({
      schemaVersion: 1,
      generatedAt: syncedAt,
      config: json.data.config,
      categorias: json.data.categorias,
      productos: json.data.productos,
    });

    if (payload.productos.length === 0 || payload.categorias.length === 0) {
      return null;
    }

    return {
      payload,
      festividadActual: (json.data.festividad_actual as FestividadPublica | null) || null,
      syncedAt,
    };
  } catch {
    return null;
  }
}

export async function postLiveLegalRecord(
  endpoint: '/api/public/libro-reclamaciones' | '/api/public/derechos-arco',
  body: Record<string, unknown>,
  timeoutMs = 4000
): Promise<
  | { status: 'ok'; record: LegalRecord }
  | { status: 'validation_error'; message: string }
  | { status: 'offline' }
> {
  try {
    const res = await fetch(`${PUBLIC_POS_API_BASE}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (res.status === 400) {
      const errJson = await res.json().catch(() => null);
      const firstErrorMsg =
        Array.isArray(errJson?.errors) && errJson.errors.length > 0
          ? errJson.errors[0]?.msg
          : null;
      const message =
        (typeof firstErrorMsg === 'string' && firstErrorMsg.trim()) ||
        (typeof errJson?.message === 'string' && errJson.message.trim()) ||
        'Por favor verifica los datos ingresados.';
      return { status: 'validation_error', message };
    }

    if (res.status >= 500 || res.status === 429 || !res.ok) {
      return { status: 'offline' };
    }

    const json = await res.json().catch(() => null);
    if (json?.success === true && json?.data?.codigo) {
      return { status: 'ok', record: json.data as LegalRecord };
    }

    return { status: 'offline' };
  } catch {
    return { status: 'offline' };
  }
}

export interface RegisterShortWebOrderInput {
  codigo_largo: string;
  tipo_servicio?: 'DELIVERY' | 'TAKEAWAY' | 'LOCAL';
  detalle_servicio?: string;
  repartidor_tipo?: 'LOCAL' | 'INDRIVE';
  costo_envio?: number;
  total_estimado?: number;
  cantidad_items?: number;
  resumen_items?: string;
}

export async function registerShortWebOrder(
  payload: RegisterShortWebOrderInput,
  timeoutMs = 1500
): Promise<{ codigo: string } | null> {
  try {
    const res = await fetch(`${PUBLIC_POS_API_BASE}/api/public/pedidos-web`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      return null;
    }

    const json = await res.json().catch(() => null);
    if (json?.success === true && typeof json?.data?.codigo === 'string' && json.data.codigo.trim()) {
      return { codigo: json.data.codigo.trim() };
    }

    return null;
  } catch {
    return null;
  }
}
