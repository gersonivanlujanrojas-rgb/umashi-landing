import type { Producto, OpcionProducto, ConfiguracionWeb } from '../types/landing';
import { getProductoResumenReal } from '../data/umashiImagenes';
import type { EstadoLocalLima } from './cartaTypes';

export function getChoiceGroups(producto: Producto): OpcionProducto[] {
  return (producto.opciones || []).filter((op) => !op.es_fijo && Number(op.cantidad_max) > 0);
}

export function getFixedOptions(producto: Producto): string[] {
  return (producto.opciones || [])
    .filter((op) => op.es_fijo && op.producto_nombre)
    .map((op) => op.producto_nombre as string);
}

export function cleanFlavorDisplayName(name: string): string {
  return name.replace(/^Sabor\s+/i, '').trim();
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
