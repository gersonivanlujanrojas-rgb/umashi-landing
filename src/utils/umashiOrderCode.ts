import type { Producto, TipoServicio } from '../types/landing';

export interface UmashiOrderMeta {
  tipoServicio?: TipoServicio; // 'DELIVERY' | 'TAKEAWAY' | 'LOCAL'
  detalleServicio?: string; // Dirección (Delivery), Quién recoge (Takeaway), Mesa N° / ref (Local)
  costoEnvio?: number | null;
  repartidorTipo?: 'LOCAL' | 'INDRIVE';
}

export interface UmashiCartItemInput {
  producto_id: number;
  cantidad: number;
  /** Mapa de producto_id del sabor -> cantidad elegida (por 1 unidad del plato) */
  sabores_counts?: Record<number, number>;
  /** Lista opcional de nombres de sabores si no se tiene el ID */
  sabores_nombres?: string[];
  observacion?: string;
}

export interface DecodedUmashiOrderItem {
  producto: Producto;
  cantidad: number;
  sabores: string[];
  observacion?: string;
}

export interface DecodedUmashiOrder {
  code: string;
  items: DecodedUmashiOrderItem[];
  notasCocina?: string;
  warnings: string[];
  tipoServicio?: TipoServicio;
  detalleServicio?: string;
  costoEnvio?: number | null;
  repartidorTipo?: 'LOCAL' | 'INDRIVE';
}

function toBase64UrlUtf8(str: string): string {
  try {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

function fromBase64UrlUtf8(b64url: string): string {
  try {
    const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const binary = atob(b64 + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
}

/**
 * Genera el código compacto de pedido Umashi:
 * Formato: UMA-<prodId>.<qty>.<saborId>x<cant>_<saborId2>x<cant2>-<prodId2>.<qty>~N<base64>
 * Ejemplo: UMA-570.1.544x2_547x1-565.1.586x1_588x1-623.1
 */
export function encodeUmashiOrderCode(
  items: UmashiCartItemInput[],
  notasCocina?: string,
  meta?: UmashiOrderMeta
): string {
  if (!items || items.length === 0) return 'UMA-VACIO';

  const blocks: string[] = [];
  const itemNotes: Record<number, string> = {};

  items.forEach((item, index) => {
    const pid = Math.max(0, Math.floor(Number(item.producto_id) || 0));
    const qty = Math.max(1, Math.floor(Number(item.cantidad) || 1));

    const flavorParts: string[] = [];
    if (item.sabores_counts) {
      const entries = Object.entries(item.sabores_counts)
        .map(([sid, count]) => [Number(sid), Math.floor(Number(count))] as const)
        .filter(([sid, count]) => sid > 0 && count > 0);

      for (const [sid, count] of entries) {
        flavorParts.push(`${sid}x${count}`);
      }
    }

    if (flavorParts.length > 0) {
      blocks.push(`${pid}.${qty}.${flavorParts.join('_')}`);
    } else {
      blocks.push(`${pid}.${qty}`);
    }

    if (item.observacion && item.observacion.trim()) {
      itemNotes[index] = item.observacion.trim();
    }
  });

  let code = `UMA-${blocks.join('-')}`;

  const cleanGeneralNote = notasCocina?.trim() || '';
  const hasItemNotes = Object.keys(itemNotes).length > 0;

  let sCode: 'D' | 'R' | 'M' | undefined;
  if (meta?.tipoServicio === 'DELIVERY') sCode = 'D';
  else if (meta?.tipoServicio === 'TAKEAWAY') sCode = 'R';
  else if (meta?.tipoServicio === 'LOCAL') sCode = 'M';

  const cleanDetalle = meta?.detalleServicio ? meta.detalleServicio.trim().slice(0, 140) : undefined;
  const rCode: 'L' | 'I' | undefined =
    meta?.repartidorTipo === 'LOCAL'
      ? 'L'
      : meta?.repartidorTipo === 'INDRIVE'
      ? 'I'
      : undefined;
  const eVal =
    typeof meta?.costoEnvio === 'number' && Number.isFinite(meta.costoEnvio) && meta.costoEnvio >= 0
      ? Math.round(meta.costoEnvio * 100) / 100
      : undefined;

  const hasMeta = Boolean(sCode || cleanDetalle || rCode || eVal !== undefined);

  if (cleanGeneralNote || hasItemNotes || hasMeta) {
    const payload: {
      g?: string;
      i?: Record<number, string>;
      s?: 'D' | 'R' | 'M';
      d?: string;
      e?: number;
      r?: 'L' | 'I';
    } = {};
    if (cleanGeneralNote) payload.g = cleanGeneralNote;
    if (hasItemNotes) payload.i = itemNotes;
    if (sCode) payload.s = sCode;
    if (cleanDetalle) payload.d = cleanDetalle;
    if (eVal !== undefined) payload.e = eVal;
    if (rCode) payload.r = rCode;

    const encodedPayload = toBase64UrlUtf8(JSON.stringify(payload));
    if (encodedPayload) {
      code += `~N${encodedPayload}`;
    }
  }

  return code;
}

/**
 * Extrae el código UMA-... desde cualquier texto (incluso si pegan todo el mensaje de WhatsApp)
 */
export function extractUmashiCode(rawText: string): string | null {
  if (!rawText) return null;
  const match = rawText.match(/UMA-[A-Za-z0-9._~-]+/i);
  if (!match) return null;
  const candidate = match[0].replace(/[.,;:!?)]+$/, '');
  if (candidate.toUpperCase() === 'UMA-VACIO') return null;
  if (!/^UMA-\d+\.\d+/i.test(candidate)) return null;
  return candidate;
}

/**
 * Decodifica un código UMA-... contra el catálogo de productos
 */
export function decodeUmashiOrderCode(
  rawInput: string,
  catalogo: Producto[]
): DecodedUmashiOrder | null {
  const code = extractUmashiCode(rawInput);
  if (!code) return null;

  const productMap = new Map<number, Producto>();
  for (const p of catalogo) {
    productMap.set(Number(p.id), p);
  }

  const withoutPrefix = code.replace(/^UMA-/i, '');
  const [itemsSegment, notesSegment] = withoutPrefix.split('~N');

  let notasCocina: string | undefined;
  let itemNotesMap: Record<number, string> = {};
  let tipoServicio: TipoServicio | undefined;
  let detalleServicio: string | undefined;
  let costoEnvio: number | null | undefined;
  let repartidorTipo: 'LOCAL' | 'INDRIVE' | undefined;

  if (notesSegment) {
    const jsonStr = fromBase64UrlUtf8(notesSegment);
    if (jsonStr) {
      try {
        const parsed = JSON.parse(jsonStr);
        if (parsed?.g && typeof parsed.g === 'string') {
          notasCocina = parsed.g;
        }
        if (parsed?.i && typeof parsed.i === 'object') {
          itemNotesMap = parsed.i;
        }
        if (parsed?.s === 'D') {
          tipoServicio = 'DELIVERY';
        } else if (parsed?.s === 'R') {
          tipoServicio = 'TAKEAWAY';
        } else if (parsed?.s === 'M') {
          tipoServicio = 'LOCAL';
        }
        if (typeof parsed?.d === 'string' && parsed.d.trim()) {
          detalleServicio = parsed.d.trim();
        }
        if (typeof parsed?.e === 'number' && Number.isFinite(parsed.e) && parsed.e >= 0) {
          costoEnvio = Math.round(parsed.e * 100) / 100;
        }
        if (parsed?.r === 'L') {
          repartidorTipo = 'LOCAL';
        } else if (parsed?.r === 'I') {
          repartidorTipo = 'INDRIVE';
        }
      } catch {
        // Ignorar si la nota no pudo decodificarse
      }
    }
  }

  const rawBlocks = itemsSegment.split('-').filter(Boolean);
  const decodedItems: DecodedUmashiOrderItem[] = [];
  const warnings: string[] = [];

  rawBlocks.forEach((block, index) => {
    const parts = block.split('.');
    if (parts.length < 2) return;

    const prodId = Number(parts[0]);
    const cantidad = Math.max(1, Math.min(99, Math.floor(Number(parts[1]) || 1)));
    const flavorsPart = parts[2] || '';

    const producto = productMap.get(prodId);
    if (!producto) {
      warnings.push(`Producto #${prodId} no encontrado en catálogo`);
      return;
    }

    const sabores: string[] = [];

    // 1. Incluir primero los productos fijos si el combo los tiene
    if (Array.isArray(producto.opciones)) {
      for (const op of producto.opciones) {
        if (op.es_fijo && op.producto_nombre) {
          const fixedCount = Math.max(1, Number(op.cantidad_max) || 1);
          for (let k = 0; k < fixedCount; k++) {
            sabores.push(op.producto_nombre);
          }
        }
      }
    }

    // 2. Decodificar los sabores elegidos por el cliente
    if (flavorsPart) {
      const flavorTokens = flavorsPart.split('_').filter(Boolean);
      for (const token of flavorTokens) {
        const [sidStr, countStr] = token.split(/x/i);
        const sid = Number(sidStr);
        const count = Math.max(1, Math.min(50, Math.floor(Number(countStr) || 1)));
        const flavorProd = productMap.get(sid);
        if (flavorProd) {
          for (let c = 0; c < count; c++) {
            sabores.push(flavorProd.nombre);
          }
        } else {
          warnings.push(`Sabor #${sid} no encontrado`);
        }
      }
    }

    const observacion = itemNotesMap[index];

    decodedItems.push({
      producto,
      cantidad,
      sabores,
      observacion,
    });
  });

  if (decodedItems.length === 0) return null;

  return {
    code,
    items: decodedItems,
    notasCocina,
    warnings,
    tipoServicio,
    detalleServicio,
    ...(costoEnvio !== undefined ? { costoEnvio } : {}),
    ...(repartidorTipo !== undefined ? { repartidorTipo } : {}),
  };
}
