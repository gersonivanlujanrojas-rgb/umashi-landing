import type { Producto, TipoServicio } from '../types/landing';

const MAX_CODE_LEN = 4096;
const MAX_BLOCKS = 40;
const MAX_FLAVORS_PER_ITEM = 50;
const MAX_TEXT_B64_LEN = 2000;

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

function sanitizeControlSeparators(str: string): string {
  return str.replace(/[\u001e\u001f]/g, ' ');
}

function compressNoteText(note: string): string {
  return note
    .replace(/Bebidas:\s*/g, '~B:')
    .replace(/Bebida:\s*/g, '~b:')
    .replace(/\bHeladas\b/g, '~H')
    .replace(/\bHelada\b/g, '~h')
    .replace(/\b[Ss]in helar\b/g, '~s');
}

function expandNoteText(note: string): string {
  return note
    .replace(/~B:/g, 'Bebidas: ')
    .replace(/~b:/g, 'Bebida: ')
    .replace(/~H/g, 'Heladas')
    .replace(/~h/g, 'Helada')
    .replace(/~s/g, 'Sin helar');
}

function appendFixedSabores(producto: Producto, sabores: string[]): void {
  if (!Array.isArray(producto.opciones)) return;
  for (const op of producto.opciones) {
    if (op.es_fijo && op.producto_nombre) {
      const fixedCount = Math.max(1, Number(op.cantidad_max) || 1);
      for (let k = 0; k < fixedCount; k++) {
        sabores.push(op.producto_nombre);
      }
    }
  }
}

/**
 * Genera el código ultracompacto de pedido Umashi (formato UMA2-):
 * Formato: UMA2-<pid_b36>[:<qty_b36>][.<sid1_b36>[:<cnt1_b36>],<sid2_b36>...]-...[/<flags>][/<textB64>]
 * Si no hay flags de servicio pero sí texto, usa //<textB64>.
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

    const pidB36 = pid.toString(36);
    const header = qty === 1 ? pidB36 : `${pidB36}:${qty.toString(36)}`;

    const flavorParts: string[] = [];
    if (item.sabores_counts) {
      const entries = Object.entries(item.sabores_counts)
        .map(([sid, count]) => [Number(sid), Math.floor(Number(count))] as const)
        .filter(([sid, count]) => sid > 0 && count > 0);

      for (const [sid, count] of entries) {
        const sidB36 = sid.toString(36);
        flavorParts.push(count === 1 ? sidB36 : `${sidB36}:${count.toString(36)}`);
      }
    }

    blocks.push(flavorParts.length > 0 ? `${header}.${flavorParts.join(',')}` : header);

    if (item.observacion && item.observacion.trim()) {
      itemNotes[index] = compressNoteText(sanitizeControlSeparators(item.observacion.trim()));
    }
  });

  let code = `UMA2-${blocks.join('-')}`;

  let sCode: 'D' | 'R' | 'M' | undefined;
  if (meta?.tipoServicio === 'DELIVERY') sCode = 'D';
  else if (meta?.tipoServicio === 'TAKEAWAY') sCode = 'R';
  else if (meta?.tipoServicio === 'LOCAL') sCode = 'M';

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

  const flagsSegment = `${sCode || ''}${rCode || ''}${eVal !== undefined ? String(eVal) : ''}`;

  const cleanDetalle = meta?.detalleServicio
    ? sanitizeControlSeparators(meta.detalleServicio.trim().slice(0, 140))
    : '';
  const cleanGeneralNote = notasCocina?.trim()
    ? compressNoteText(sanitizeControlSeparators(notasCocina.trim()))
    : '';
  const itemNoteEntries = Object.entries(itemNotes);
  const hasItemNotes = itemNoteEntries.length > 0;
  const itemNotesStr = hasItemNotes
    ? itemNoteEntries.map(([idx, note]) => `${idx}=${note}`).join('\u001e')
    : '';

  let textB64 = '';
  if (cleanDetalle || cleanGeneralNote || hasItemNotes) {
    const rawText = [cleanDetalle, cleanGeneralNote, itemNotesStr]
      .join('\u001f')
      .replace(/\u001f+$/, '');
    textB64 = toBase64UrlUtf8(rawText);
  }

  if (flagsSegment && textB64) {
    code += `/${flagsSegment}/${textB64}`;
  } else if (flagsSegment) {
    code += `/${flagsSegment}`;
  } else if (textB64) {
    code += `//${textB64}`;
  }

  return code;
}

/**
 * Extrae un código corto de pedido web (formato UM-XXXX) desde cualquier texto
 */
export function extractShortUmashiCode(rawText: string): string | null {
  if (!rawText) return null;
  const match = rawText.match(/\bUM-(\d{4,6})\b/i);
  return match ? `UM-${match[1]}` : null;
}

/**
 * Extrae el código UMA2-... o UMA-... desde cualquier texto (incluso si pegan todo el mensaje de WhatsApp)
 */
export function extractUmashiCode(rawText: string): string | null {
  if (!rawText) return null;

  const normalizedText = rawText.replace(
    /(?=(?:Modalidad|Direcci[oó]n|Qui[eé]n recoge|Tel[eé]fono de contacto|Ubicaci[oó]n Google Maps|A nombre de)\s*:)/gi,
    '\n'
  );

  const v2Match = normalizedText.match(/UMA2-[0-9a-zA-Z.:,/_\-]+/i);
  if (v2Match) {
    const candidate = v2Match[0].replace(/[.,;:!?)\`]+$/, '');
    if (candidate.length <= MAX_CODE_LEN && /^UMA2-[0-9a-z]+/i.test(candidate)) {
      return candidate;
    }
  }

  const v1Match = normalizedText.match(/UMA-[A-Za-z0-9._~-]+/i);
  if (!v1Match) return null;
  const candidate = v1Match[0].replace(/[.,;:!?)\`]+$/, '');
  if (candidate.length > MAX_CODE_LEN) return null;
  if (candidate.toUpperCase() === 'UMA-VACIO') return null;
  if (!/^UMA-\d+\.\d+/i.test(candidate)) return null;
  return candidate;
}

function decodeUmashiV2(
  code: string,
  productMap: Map<number, Producto>
): DecodedUmashiOrder | null {
  if (code.length > MAX_CODE_LEN) return null;
  const withoutPrefix = code.replace(/^UMA2-/i, '');
  const [itemsSegment = '', flagsSegment = '', textB64Segment = ''] = withoutPrefix.split('/');

  let notasCocina: string | undefined;
  let itemNotesMap: Record<number, string> = {};
  let tipoServicio: TipoServicio | undefined;
  let detalleServicio: string | undefined;
  let costoEnvio: number | null | undefined;
  let repartidorTipo: 'LOCAL' | 'INDRIVE' | undefined;

  if (flagsSegment) {
    const flagMatch = flagsSegment.match(/^([DRM])?([LI])?(\d+(?:\.\d+)?)?$/i);
    if (flagMatch) {
      const sChar = flagMatch[1]?.toUpperCase();
      const rChar = flagMatch[2]?.toUpperCase();
      const eStr = flagMatch[3];

      if (sChar === 'D') tipoServicio = 'DELIVERY';
      else if (sChar === 'R') tipoServicio = 'TAKEAWAY';
      else if (sChar === 'M') tipoServicio = 'LOCAL';

      if (rChar === 'L') repartidorTipo = 'LOCAL';
      else if (rChar === 'I') repartidorTipo = 'INDRIVE';

      if (eStr !== undefined) {
        const parsedE = Number(eStr);
        if (Number.isFinite(parsedE) && parsedE >= 0) {
          costoEnvio = Math.round(parsedE * 100) / 100;
        }
      }
    }
  }

  if (textB64Segment && textB64Segment.length <= MAX_TEXT_B64_LEN) {
    const rawText = fromBase64UrlUtf8(textB64Segment);
    if (rawText) {
      const [detallePart = '', generalNotePart = '', itemNotesPart = ''] = rawText.split('\u001f');
      if (detallePart.trim()) {
        detalleServicio = detallePart.trim();
      }
      if (generalNotePart.trim()) {
        notasCocina = expandNoteText(generalNotePart.trim());
      }
      if (itemNotesPart) {
        for (const entry of itemNotesPart.split('\u001e')) {
          const eqIdx = entry.indexOf('=');
          if (eqIdx > 0) {
            const idx = Number(entry.slice(0, eqIdx));
            const note = expandNoteText(entry.slice(eqIdx + 1));
            if (Number.isInteger(idx) && idx >= 0 && idx < MAX_BLOCKS && note) {
              itemNotesMap[idx] = note;
            }
          }
        }
      }
    }
  }

  const rawBlocks = itemsSegment.split('-').filter(Boolean).slice(0, MAX_BLOCKS);
  const decodedItems: DecodedUmashiOrderItem[] = [];
  const warnings: string[] = [];

  rawBlocks.forEach((block, index) => {
    const dotIdx = block.indexOf('.');
    const headerPart = dotIdx >= 0 ? block.slice(0, dotIdx) : block;
    const flavorsPart = dotIdx >= 0 ? block.slice(dotIdx + 1) : '';

    const [pidStr, qtyStr] = headerPart.split(':');
    if (!pidStr || !/^[0-9a-z]+$/i.test(pidStr)) return;
    const prodId = parseInt(pidStr, 36);
    if (!Number.isFinite(prodId) || prodId < 0) return;

    const rawQty = qtyStr ? parseInt(qtyStr, 36) : 1;
    const cantidad = Math.max(1, Math.min(99, Number.isFinite(rawQty) ? rawQty : 1));

    const producto = productMap.get(prodId);
    if (!producto) {
      warnings.push(`Producto #${prodId} no encontrado en catálogo`);
      return;
    }

    const sabores: string[] = [];
    appendFixedSabores(producto, sabores);

    if (flavorsPart) {
      const flavorTokens = flavorsPart.split(',').filter(Boolean).slice(0, MAX_FLAVORS_PER_ITEM);
      for (const token of flavorTokens) {
        if (sabores.length >= MAX_FLAVORS_PER_ITEM) break;
        const [sidStr, cntStr] = token.split(':');
        if (!sidStr || !/^[0-9a-z]+$/i.test(sidStr)) continue;
        const sid = parseInt(sidStr, 36);
        const rawCnt = cntStr ? parseInt(cntStr, 36) : 1;
        const count = Math.max(1, Math.min(MAX_FLAVORS_PER_ITEM, Number.isFinite(rawCnt) ? rawCnt : 1));
        const flavorProd = productMap.get(sid);
        if (flavorProd) {
          const remaining = Math.max(0, MAX_FLAVORS_PER_ITEM - sabores.length);
          const toPush = Math.min(count, remaining);
          for (let c = 0; c < toPush; c++) {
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

/**
 * Decodifica un código UMA2-... o UMA-... (legado v1) contra el catálogo de productos
 */
export function decodeUmashiOrderCode(
  rawInput: string,
  catalogo: Producto[]
): DecodedUmashiOrder | null {
  const code = extractUmashiCode(rawInput);
  if (!code || code.length > MAX_CODE_LEN) return null;

  const productMap = new Map<number, Producto>();
  for (const p of catalogo) {
    productMap.set(Number(p.id), p);
  }

  if (/^UMA2-/i.test(code)) {
    return decodeUmashiV2(code, productMap);
  }

  const withoutPrefix = code.replace(/^UMA-/i, '');
  const [itemsSegment, notesSegment] = withoutPrefix.split('~N');

  let notasCocina: string | undefined;
  let itemNotesMap: Record<number, string> = {};
  let tipoServicio: TipoServicio | undefined;
  let detalleServicio: string | undefined;
  let costoEnvio: number | null | undefined;
  let repartidorTipo: 'LOCAL' | 'INDRIVE' | undefined;

  if (notesSegment && notesSegment.length <= MAX_TEXT_B64_LEN) {
    const jsonStr = fromBase64UrlUtf8(notesSegment);
    if (jsonStr) {
      try {
        const parsed = JSON.parse(jsonStr);
        if (parsed?.g && typeof parsed.g === 'string') {
          notasCocina = parsed.g;
        }
        if (parsed?.i && typeof parsed.i === 'object' && !Array.isArray(parsed.i)) {
          const safeNotes: Record<number, string> = {};
          for (const [key, val] of Object.entries(parsed.i as Record<string, unknown>)) {
            const idx = Number(key);
            if (
              Number.isInteger(idx) &&
              idx >= 0 &&
              idx < MAX_BLOCKS &&
              typeof val === 'string' &&
              val.trim()
            ) {
              safeNotes[idx] = val;
            }
          }
          itemNotesMap = safeNotes;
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

  const rawBlocks = itemsSegment.split('-').filter(Boolean).slice(0, MAX_BLOCKS);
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
    appendFixedSabores(producto, sabores);

    // Decodificar los sabores elegidos por el cliente
    if (flavorsPart) {
      const flavorTokens = flavorsPart.split('_').filter(Boolean).slice(0, MAX_FLAVORS_PER_ITEM);
      for (const token of flavorTokens) {
        if (sabores.length >= MAX_FLAVORS_PER_ITEM) break;
        const [sidStr, countStr] = token.split(/x/i);
        const sid = Number(sidStr);
        const count = Math.max(1, Math.min(MAX_FLAVORS_PER_ITEM, Math.floor(Number(countStr) || 1)));
        const flavorProd = productMap.get(sid);
        if (flavorProd) {
          const remaining = Math.max(0, MAX_FLAVORS_PER_ITEM - sabores.length);
          const toPush = Math.min(count, remaining);
          for (let c = 0; c < toPush; c++) {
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
