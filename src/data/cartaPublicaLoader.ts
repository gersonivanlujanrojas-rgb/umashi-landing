import cartaPublicaRaw from './cartaPublica.json';
import {
  getProductoImagen,
  isValidProductImageUrl,
  DEFAULT_CONFIG_WEB,
} from './umashiImagenes';
import type { Categoria, ConfiguracionWeb, Producto } from '../types/landing';
import { normalizeDeliveryZonasConfig } from '../utils/deliveryZones';

export interface CartaPublicaPayload {
  schemaVersion: number;
  generatedAt: string;
  config: ConfiguracionWeb;
  categorias: Categoria[];
  productos: Producto[];
}

export function isInternalCourtesyItem(text?: string | null): boolean {
  if (!text) return false;
  const normalized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return normalized.includes('cortesia') || normalized.includes('cumpleano');
}

export function parseCartaPublicaPayload(
  rawInput: Partial<CartaPublicaPayload> | null | undefined,
  fallbackGeneratedAt?: string
): CartaPublicaPayload {
  const input = rawInput || {};
  const rawConfig = (input.config || {}) as Partial<ConfiguracionWeb> & {
    imgbb_api_key?: unknown;
  };
  const { imgbb_api_key: _omittedSecret, ...safeConfig } = rawConfig;

  const mergedConfig: ConfiguracionWeb = {
    ...DEFAULT_CONFIG_WEB,
    ...safeConfig,
    hero_imagen_url: safeConfig.hero_imagen_url || DEFAULT_CONFIG_WEB.hero_imagen_url,
    delivery_zonas_config: normalizeDeliveryZonasConfig(
      safeConfig.delivery_zonas_config ?? DEFAULT_CONFIG_WEB.delivery_zonas_config
    ),
  };

  const categoriasParsed: Categoria[] = (
    Array.isArray(input.categorias) ? input.categorias : []
  )
    .filter((c: any) => c && !isInternalCourtesyItem(c.nombre))
    .map((c: any) => ({
      id: String(c.id),
      nombre: c.nombre || '',
      descripcion: c.descripcion || null,
      activo: Boolean(c.activo),
    }));

  const productosParsed: Producto[] = (
    Array.isArray(input.productos) ? input.productos : []
  )
    .filter(
      (p: any) =>
        p &&
        Boolean(p.activo) &&
        !isInternalCourtesyItem(p.nombre) &&
        !isInternalCourtesyItem(p.categoria)
    )
    .map((p: any) => {
      const precioNum =
        typeof p.precio === 'number'
          ? p.precio
          : typeof p.precio === 'string'
          ? parseFloat(p.precio) || 0
          : 0;

      const prod: Producto = {
        id: String(p.id),
        nombre: p.nombre,
        descripcion: p.descripcion || '',
        precio: precioNum,
        categoria: p.categoria || '',
        categoria_id: String(p.categoria_id || ''),
        es_combo: Boolean(p.es_combo),
        activo: Boolean(p.activo),
        es_solo_opcion: Boolean(p.es_solo_opcion),
        destacado_web: Boolean(p.destacado_web),
        etiqueta_web: p.etiqueta_web || null,
        imagen_url:
          p.imagen_url &&
          typeof p.imagen_url === 'string' &&
          isValidProductImageUrl(p.imagen_url)
            ? p.imagen_url.trim()
            : null,
        creado_por_nombre: p.creado_por_nombre || null,
        actualizado_por_nombre: p.actualizado_por_nombre || null,
        creado_en: p.creado_en || null,
        actualizado_en: p.actualizado_en || null,
        combo_items: p.combo_items || [],
        opciones: (p.opciones || []).map((op: any) => ({
          id: Number(op.id),
          nombre_grupo: op.nombre_grupo,
          cantidad_max: Number(op.cantidad_max) || 1,
          es_fijo: Boolean(op.es_fijo),
          fuente_categoria_id:
            op.fuente_categoria_id != null ? Number(op.fuente_categoria_id) : null,
          fuente_producto_id:
            op.fuente_producto_id != null ? Number(op.fuente_producto_id) : null,
          productos_permitidos_ids: Array.isArray(op.productos_permitidos_ids)
            ? op.productos_permitidos_ids.map(Number)
            : undefined,
          categoria_nombre: op.categoria_nombre || null,
          producto_nombre: op.producto_nombre || null,
          productos_permitidos_nombres: op.productos_permitidos_nombres || undefined,
        })),
      };

      if (!prod.imagen_url) {
        prod.imagen_url = getProductoImagen(prod);
      }

      return prod;
    });

  return {
    schemaVersion: Number(input.schemaVersion) || 1,
    generatedAt: input.generatedAt || fallbackGeneratedAt || new Date().toISOString(),
    config: mergedConfig,
    categorias: categoriasParsed,
    productos: productosParsed,
  };
}

const raw = cartaPublicaRaw as unknown as Partial<CartaPublicaPayload>;

export const CARTA_PUBLICA: CartaPublicaPayload = parseCartaPublicaPayload(raw);

export default CARTA_PUBLICA;
