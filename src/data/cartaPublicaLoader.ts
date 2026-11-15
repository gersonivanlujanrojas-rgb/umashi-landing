import cartaPublicaRaw from './cartaPublica.json';
import { getProductoImagen, DEFAULT_CONFIG_WEB } from './umashiImagenes';
import type { Categoria, ConfiguracionWeb, Producto } from '../types/landing';

export interface CartaPublicaPayload {
  schemaVersion: number;
  generatedAt: string;
  config: ConfiguracionWeb;
  categorias: Categoria[];
  productos: Producto[];
}

const raw = cartaPublicaRaw as unknown as Partial<CartaPublicaPayload>;

const mergedConfig: ConfiguracionWeb = {
  ...DEFAULT_CONFIG_WEB,
  ...(raw.config || {}),
  hero_imagen_url: raw.config?.hero_imagen_url || DEFAULT_CONFIG_WEB.hero_imagen_url,
};

const categoriasParsed: Categoria[] = (raw.categorias || []).map((c) => ({
  id: String(c.id),
  nombre: c.nombre,
  descripcion: c.descripcion || null,
  activo: Boolean(c.activo),
}));

const productosParsed: Producto[] = (raw.productos || []).map((p: any) => {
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
    imagen_url: p.imagen_url && typeof p.imagen_url === 'string' && p.imagen_url.trim() ? p.imagen_url.trim() : null,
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
      fuente_categoria_id: op.fuente_categoria_id != null ? Number(op.fuente_categoria_id) : null,
      fuente_producto_id: op.fuente_producto_id != null ? Number(op.fuente_producto_id) : null,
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

export const CARTA_PUBLICA: CartaPublicaPayload = {
  schemaVersion: Number(raw.schemaVersion) || 1,
  generatedAt: raw.generatedAt || new Date().toISOString(),
  config: mergedConfig,
  categorias: categoriasParsed,
  productos: productosParsed,
};

export default CARTA_PUBLICA;
