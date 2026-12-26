import type { Producto, OpcionProducto, ConfiguracionWeb } from '../types/landing';
import { getProductoResumenReal, cleanOptionGroupLabel } from '../data/umashiImagenes';
import type { EstadoLocalLima } from './cartaTypes';

export { cleanOptionGroupLabel };

export function getChoiceGroups(producto: Producto): OpcionProducto[] {
  return (producto.opciones || []).filter((op) => !op.es_fijo && Number(op.cantidad_max) > 0);
}

export function getFixedOptions(producto: Producto): string[] {
  return (producto.opciones || [])
    .filter((op) => op.es_fijo && op.producto_nombre)
    .map((op) => {
      const qty = Number(op.cantidad_max) || 1;
      const name = String(op.producto_nombre).trim();
      return qty > 1 ? `${qty}x ${name}` : name;
    });
}

export function cleanFlavorDisplayName(name: string): string {
  return name.replace(/^Sabor\s+/i, '').trim();
}

/**
 * Indica si un producto es exclusivo para consumo en salón (Mesa),
 * como cocteles y shots. Excluye cervezas en lata/botella.
 */
export function isDineInOnlyProduct(prod: {
  nombre?: string | null;
  categoria?: string | null;
}): boolean {
  const normName = (prod.nombre || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return /\b(mojito|chilcano|daiquiri|tequila)\b/.test(normName);
}

export type BeverageTemp = 'Helada' | 'Sin helar';

export interface BeverageTempRequirement {
  required: boolean;
  label: string;
  isCombo: boolean;
  count: number;
}

const EXCLUDED_DRINK_CAT_RE = /(ALCOHOL|TRAGO|COCTEL)/;
const EXCLUDED_DRINK_NAME_RE =
  /(FROZEN|TRAGO|MOJITO|DAIQUIRI|CHILCANO|TEQUILA|CERVEZA|COCTEL|PISCO)/;
const INCLUDED_FIXED_DRINK_NAME_RE =
  /(MARACUYA|LIMONADA|GASEOSA|COCA|INCA|FANTA|SPRITE|AGUA|CHICHA|ALOE|JUGO)/;

function normalizeBeverageText(value?: string | null): string {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();
}

function isEligibleDrink(categoria?: string | null, nombre?: string | null): boolean {
  const catNorm = normalizeBeverageText(categoria);
  const nameNorm = normalizeBeverageText(nombre);

  const isAlcoholCat =
    !catNorm.includes('SIN ALCOHOL') && EXCLUDED_DRINK_CAT_RE.test(catNorm);

  if (isAlcoholCat || EXCLUDED_DRINK_NAME_RE.test(nameNorm)) {
    return false;
  }

  return (
    catNorm === 'BEBIDAS SIN ALCOHOL' ||
    catNorm === 'JUGOS' ||
    catNorm === 'GASEOSAS' ||
    catNorm.includes('BEBIDA') ||
    catNorm.includes('GASEOSA') ||
    catNorm.includes('JUGO')
  );
}

export function getBeverageTempRequirement(
  prod: Producto,
  allProducts?: Producto[]
): BeverageTempRequirement {
  if (isEligibleDrink(prod.categoria, prod.nombre)) {
    return { required: true, label: prod.nombre, isCombo: false, count: 1 };
  }

  if (prod.opciones && prod.opciones.length > 0) {
    for (const op of prod.opciones) {
      if (op.es_fijo && op.producto_nombre) {
        const count = Math.max(1, Number(op.cantidad_max) || 1);
        const opNameNorm = normalizeBeverageText(op.producto_nombre);
        const matched = allProducts?.find(
          (p) =>
            (op.fuente_producto_id != null &&
              Number(p.id) === Number(op.fuente_producto_id)) ||
            normalizeBeverageText(p.nombre) === opNameNorm
        );

        if (matched) {
          if (isEligibleDrink(matched.categoria, matched.nombre)) {
            return { required: true, label: op.producto_nombre, isCombo: true, count };
          }
        } else if (
          !EXCLUDED_DRINK_NAME_RE.test(opNameNorm) &&
          (opNameNorm.includes('SIN ALCOHOL') || !opNameNorm.includes('ALCOHOL')) &&
          INCLUDED_FIXED_DRINK_NAME_RE.test(opNameNorm)
        ) {
          return { required: true, label: op.producto_nombre, isCombo: true, count };
        }
      }

      if (!op.es_fijo && op.categoria_nombre && isEligibleDrink(op.categoria_nombre, '')) {
        const count = Math.max(1, Number(op.cantidad_max) || 1);
        return { required: true, label: op.categoria_nombre, isCombo: true, count };
      }
    }
  }

  return { required: false, label: '', isCombo: false, count: 0 };
}

export function parseBeverageTempsFromNote(
  note: string | undefined,
  expectedCount: number
): {
  temps: (BeverageTemp | null)[];
  cleanNote: string;
} {
  const trimmed = (note || '').trim();
  if (expectedCount <= 0) {
    return { temps: [], cleanNote: trimmed };
  }
  if (!trimmed) {
    return { temps: Array(expectedCount).fill(null), cleanNote: '' };
  }

  const multiMatch = trimmed.match(
    /^Bebidas:\s*(\d+)\s*(Heladas?|Sin helar)(?:\s*,\s*(\d+)\s*(Heladas?|Sin helar))?(?:\s*·\s*)?/i
  );
  if (multiMatch) {
    const parsed: (BeverageTemp | null)[] = [];
    const appendEntries = (countStr?: string, labelStr?: string) => {
      if (!countStr || !labelStr) return;
      const qty = Math.max(0, parseInt(countStr, 10) || 0);
      const val: BeverageTemp = /^helada/i.test(labelStr) ? 'Helada' : 'Sin helar';
      for (let i = 0; i < qty && parsed.length < expectedCount; i += 1) {
        parsed.push(val);
      }
    };
    appendEntries(multiMatch[1], multiMatch[2]);
    appendEntries(multiMatch[3], multiMatch[4]);
    while (parsed.length < expectedCount) {
      parsed.push(null);
    }
    const cleanNote = trimmed.slice(multiMatch[0].length).trim();
    return { temps: parsed.slice(0, expectedCount), cleanNote };
  }

  const singleMatch = trimmed.match(/^(?:Bebida:\s*)?(Helada|Sin helar)(?:\s*·\s*)?/i);
  if (singleMatch) {
    const rawTemp = singleMatch[1].toLowerCase();
    const temp: BeverageTemp = rawTemp === 'helada' ? 'Helada' : 'Sin helar';
    const cleanNote = trimmed.slice(singleMatch[0].length).trim();
    return { temps: Array(expectedCount).fill(temp), cleanNote };
  }

  return { temps: Array(expectedCount).fill(null), cleanNote: trimmed };
}

export function formatNoteWithBeverageTemps(
  temps: (BeverageTemp | null)[],
  cleanNote: string,
  isCombo: boolean
): string {
  const valid = temps.filter(
    (t): t is BeverageTemp => t === 'Helada' || t === 'Sin helar'
  );
  const trimmedNote = cleanNote.trim();

  if (valid.length === 0) {
    return trimmedNote;
  }

  if (valid.length === 1) {
    const prefix = isCombo ? `Bebida: ${valid[0]}` : valid[0];
    return trimmedNote ? `${prefix} · ${trimmedNote}` : prefix;
  }

  const heladas = valid.filter((t) => t === 'Helada').length;
  const sinHelar = valid.filter((t) => t === 'Sin helar').length;
  let prefix = '';

  if (sinHelar === 0) {
    prefix = `Bebidas: ${heladas} Heladas`;
  } else if (heladas === 0) {
    prefix = `Bebidas: ${sinHelar} Sin helar`;
  } else {
    prefix = `Bebidas: ${heladas} ${heladas === 1 ? 'Helada' : 'Heladas'}, ${sinHelar} Sin helar`;
  }

  return trimmedNote ? `${prefix} · ${trimmedNote}` : prefix;
}

export function parseBeverageTempFromNote(note: string | undefined): {
  temp: BeverageTemp | null;
  cleanNote: string;
} {
  const trimmed = (note || '').trim();
  if (!trimmed) {
    return { temp: null, cleanNote: '' };
  }

  const match = trimmed.match(/^(?:Bebida:\s*)?(Helada|Sin helar)(?:\s*·\s*)?/i);
  if (!match) {
    return { temp: null, cleanNote: trimmed };
  }

  const rawTemp = match[1].toLowerCase();
  const temp: BeverageTemp = rawTemp === 'helada' ? 'Helada' : 'Sin helar';
  const cleanNote = trimmed.slice(match[0].length).trim();

  return { temp, cleanNote };
}

export function formatNoteWithBeverageTemp(
  temp: BeverageTemp | null,
  cleanNote: string,
  isCombo: boolean
): string {
  const trimmedNote = cleanNote.trim();
  if (temp === 'Helada' || temp === 'Sin helar') {
    const prefix = isCombo ? `Bebida: ${temp}` : temp;
    return trimmedNote ? `${prefix} · ${trimmedNote}` : prefix;
  }
  return trimmedNote;
}

export function formatProductoDescripcion(producto: Producto): string {
  const resumen = getProductoResumenReal(producto);
  if (resumen.trim() === 'Tabla de 10 cortes preparados al momento.') {
    return '10 cortes · preparado al momento';
  }
  return resumen;
}

/**
 * Convierte formato militar HH:mm ('19:00', '23:15') a formato 12 horas ('7:00 PM', '11:15 PM').
 */
export function formatHora12(hhmm?: string | null): string {
  if (!hhmm || !hhmm.includes(':')) return '7:00 PM';
  const [hStr, mStr] = hhmm.split(':');
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr || '0', 10);
  if (isNaN(h)) return hhmm;
  const period = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  const minFormatted = m < 10 ? `0${m}` : `${m}`;
  return `${h}:${minFormatted} ${period}`;
}

/**
 * Determina el estado de apertura en tiempo real en la zona horaria oficial 'America/Lima'.
 * Evalúa los horarios de apertura y cierre configurados y el override manual.
 */
export function getEstadoLocalLima(config: ConfiguracionWeb, now: Date = new Date()): EstadoLocalLima {
  const aperturaStr = config.hora_apertura || '19:00';
  const cierreStr = config.hora_cierre || '23:15';

  const aperturaFmt = formatHora12(aperturaStr);
  const cierreFmt = formatHora12(cierreStr);
  const horarioVentana = `${aperturaFmt} – ${cierreFmt}`;

  // Si hay override manual
  if (config.abierto_manual === true) {
    return {
      isOpen: true,
      manualMode: 'FORCED_OPEN',
      etiqueta: 'Abierto ahora',
      detalle: 'Atención continua habilitada',
      aperturaFmt,
      cierreFmt,
      horarioVentana,
    };
  }

  if (config.abierto_manual === false) {
    return {
      isOpen: false,
      manualMode: 'FORCED_CLOSED',
      etiqueta: 'Cerrado temporalmente',
      detalle: 'Puedes armar y programar tu pedido por WhatsApp',
      aperturaFmt,
      cierreFmt,
      horarioVentana,
    };
  }

  // Modo Automático por hora oficial de Lima
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Lima',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    const currentMinutes = hour * 60 + minute;

    const [openH, openM] = aperturaStr.split(':').map(Number);
    const [closeH, closeM] = cierreStr.split(':').map(Number);
    const openMinutes = (!isNaN(openH) ? openH : 19) * 60 + (!isNaN(openM) ? openM : 0);
    const closeMinutes = (!isNaN(closeH) ? closeH : 23) * 60 + (!isNaN(closeM) ? closeM : 15);

    let inRange = false;
    if (openMinutes < closeMinutes) {
      inRange = currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
    } else {
      // Cruza medianoche (ej. 18:00 a 01:00)
      inRange = currentMinutes >= openMinutes || currentMinutes <= closeMinutes;
    }

    if (inRange) {
      return {
        isOpen: true,
        manualMode: 'AUTO',
        etiqueta: 'Abierto ahora',
        detalle: `Cierra a las ${cierreFmt}`,
        aperturaFmt,
        cierreFmt,
        horarioVentana,
      };
    }

    return {
      isOpen: false,
      manualMode: 'AUTO',
      etiqueta: 'Cerrado ahora',
      detalle: `Abrimos a las ${aperturaFmt} · Puedes programar tu pedido`,
      aperturaFmt,
      cierreFmt,
      horarioVentana,
    };
  } catch {
    return {
      isOpen: true,
      manualMode: 'AUTO',
      etiqueta: 'Abierto ahora',
      detalle: `Horario: ${horarioVentana}`,
      aperturaFmt,
      cierreFmt,
      horarioVentana,
    };
  }
}
