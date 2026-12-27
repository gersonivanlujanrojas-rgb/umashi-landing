import type {
  LegalRecord,
  ConfiguracionWeb,
  CreateLibroReclamacionPayload,
  CreateDerechosArcoPayload,
} from '../types/landing';
import { postLiveLegalRecord } from './publicApi';

const STORAGE_KEY_LEGAL_LEGACY = 'umashi_legal_constancias_v1';
const STORAGE_KEY_LEGAL_SESSION = 'umashi_legal_constancia_activa_v1';

export type DeliveryMethod = 'POS_Y_CONSTANCIA' | 'EMAIL_Y_CONSTANCIA' | 'LOCAL_CONSTANCIA';

export interface LegalStandaloneResult {
  record: LegalRecord;
  deliveryMethod: DeliveryMethod;
}

/**
 * Obtiene la fecha y hora oficial en hora de Perú (America/Lima).
 */
export function getFechaPeru(date: Date = new Date()): { isoString: string; ymd: string; displayString: string } {
  try {
    const partsFormatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Lima',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = partsFormatter.formatToParts(date);
    const getPart = (type: string) => parts.find((p) => p.type === type)?.value || '00';
    const y = getPart('year');
    const m = getPart('month');
    const d = getPart('day');
    const hh = getPart('hour');
    const mm = getPart('minute');
    const ss = getPart('second');

    const ymd = `${y}${m}${d}`;
    const isoString = `${y}-${m}-${d}T${hh}:${mm}:${ss}-05:00`;
    const displayString = `${d}/${m}/${y} ${hh}:${mm}:${ss}`;

    return { isoString, ymd, displayString };
  } catch {
    const now = new Date();
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
    return {
      isoString: now.toISOString(),
      ymd,
      displayString: now.toLocaleString('es-PE'),
    };
  }
}

/**
 * Calcula la fecha límite de respuesta sumando 15 días hábiles (saltando sábados y domingos).
 * Conforme a la Ley N° 31435 (Código de Protección y Defensa del Consumidor).
 */
export function calcularFechaLimite15DiasHabiles(fechaInicio: Date = new Date()): string {
  const cur = new Date(fechaInicio.getTime());
  let count = 0;
  while (count < 15) {
    cur.setDate(cur.getDate() + 1);
    const dayOfWeek = cur.getDay(); // 0: domingo, 6: sábado
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++;
    }
  }

  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Lima',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return `${formatter.format(cur)}T23:59:59-05:00`;
  } catch {
    return `${cur.toISOString().slice(0, 10)}T23:59:59-05:00`;
  }
}

function formatFechaLimitePe(fecha?: string | null): string {
  if (!fecha) return '15 días hábiles';
  const parsed = new Date(fecha);
  return isNaN(parsed.getTime()) ? fecha : parsed.toLocaleDateString('es-PE');
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Genera un número aleatorio de 4 dígitos.
 */
function getRandom4(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

/**
 * Limpia cualquier historial legado en localStorage y guarda únicamente
 * la constancia activa de la sesión en sessionStorage con tolerancia a fallos.
 */
function guardarEnSessionStorage(record: LegalRecord): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage?.removeItem(STORAGE_KEY_LEGAL_LEGACY);
  } catch {
    // Si localStorage está bloqueado, no interrumpe el flujo
  }
  try {
    window.sessionStorage?.setItem(STORAGE_KEY_LEGAL_SESSION, JSON.stringify(record));
  } catch {
    // Si sessionStorage está bloqueado o lleno, no interrumpe el flujo
  }
}

/**
 * Envío serverless 24/7 vía Web3Forms (si hay access_key configurado).
 */
async function intentarEnvioWeb3Forms(record: LegalRecord, config: ConfiguracionWeb): Promise<boolean> {
  const accessKey = config.web3forms_access_key?.trim();
  if (!accessKey) return false;

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `[${record.codigo}] ${
          record.tipo_registro === 'LIBRO' ? 'Reclamación Libro' : 'Solicitud ARCO'
        } - ${record.nombres_completos}`,
        from_name: 'Umashi Makibar (Legal 24/7)',
        folio_oficial: record.codigo,
        tipo_registro: record.tipo_registro,
        tipo_reclamacion: record.tipo_reclamacion,
        nombres_completos: record.nombres_completos,
        tipo_documento: record.tipo_documento,
        numero_documento: record.numero_documento,
        domicilio: record.domicilio,
        correo: record.correo,
        telefono: record.telefono,
        es_menor_edad: record.es_menor_edad ? 'SÍ' : 'NO',
        apoderado_nombre: record.apoderado_nombre || 'N/A',
        apoderado_documento: record.apoderado_documento || 'N/A',
        es_representante_legal: record.es_representante_legal ? 'SÍ' : 'NO',
        tipo_bien: record.tipo_bien || 'N/A',
        monto_reclamado:
          record.monto_reclamado != null ? `S/ ${record.monto_reclamado.toFixed(2)}` : 'N/A',
        descripcion_bien: record.descripcion_bien || 'N/A',
        detalle_reclamacion: record.detalle,
        pedido_consumidor: record.pedido_consumidor,
        fecha_registro: record.creado_en,
        fecha_limite_respuesta: record.fecha_limite_respuesta,
        proveedor_razon_social: config.razon_social || 'UMASHI MAKIBAR',
        proveedor_ruc: config.ruc || 'Por configurar',
        proveedor_direccion: config.direccion_texto || 'Calle Gamarra 358 - Salaverry',
      }),
    });

    const data = await res.json().catch(() => null);
    return res.ok && data?.success === true;
  } catch {
    return false;
  }
}

/**
 * Envío Híbrido (POS en vivo + Respaldo Standalone 24/7) de Libro de Reclamaciones
 */
export async function enviarLibroReclamaciones247(
  payload: CreateLibroReclamacionPayload,
  config: ConfiguracionWeb
): Promise<LegalStandaloneResult> {
  const montoSanitizado =
    payload.monto_reclamado != null && !Number.isNaN(Number(payload.monto_reclamado))
      ? Number(payload.monto_reclamado)
      : null;

  const cleanBody: Record<string, unknown> = {
    tipo_reclamacion: payload.tipo_reclamacion,
    nombres_completos: payload.nombres_completos.trim(),
    tipo_documento: payload.tipo_documento,
    numero_documento: payload.numero_documento.trim(),
    domicilio: payload.domicilio.trim(),
    correo: payload.correo.trim(),
    telefono: payload.telefono.trim(),
    es_menor_edad: Boolean(payload.es_menor_edad),
    apoderado_nombre: payload.apoderado_nombre?.trim() || null,
    apoderado_documento: payload.apoderado_documento?.trim() || null,
    tipo_bien: payload.tipo_bien,
    monto_reclamado: montoSanitizado,
    descripcion_bien: payload.descripcion_bien.trim(),
    detalle: payload.detalle.trim(),
    pedido_consumidor: payload.pedido_consumidor.trim(),
  };

  const liveResult = await postLiveLegalRecord('/api/public/libro-reclamaciones', cleanBody, 4000);
  if (liveResult.status === 'validation_error') {
    throw new Error(liveResult.message);
  }
  if (liveResult.status === 'ok') {
    guardarEnSessionStorage(liveResult.record);
    return { record: liveResult.record, deliveryMethod: 'POS_Y_CONSTANCIA' };
  }

  const { isoString, ymd } = getFechaPeru();
  const fechaLimite = calcularFechaLimite15DiasHabiles();
  const codigo = `LR-${ymd}-${getRandom4()}`;

  const record: LegalRecord = {
    id: Date.now(),
    codigo,
    tipo_registro: 'LIBRO',
    tipo_reclamacion: payload.tipo_reclamacion,
    nombres_completos: payload.nombres_completos.trim(),
    tipo_documento: payload.tipo_documento,
    numero_documento: payload.numero_documento.trim(),
    domicilio: payload.domicilio.trim(),
    correo: payload.correo.trim(),
    telefono: payload.telefono.trim(),
    es_menor_edad: Boolean(payload.es_menor_edad),
    apoderado_nombre: payload.apoderado_nombre?.trim() || null,
    apoderado_documento: payload.apoderado_documento?.trim() || null,
    tipo_bien: payload.tipo_bien,
    monto_reclamado: montoSanitizado,
    descripcion_bien: payload.descripcion_bien.trim(),
    detalle: payload.detalle.trim(),
    pedido_consumidor: payload.pedido_consumidor.trim(),
    proveedor_razon_social: config.razon_social || 'UMASHI MAKIBAR',
    proveedor_ruc: config.ruc || 'Por configurar',
    proveedor_direccion: config.direccion_texto || 'Calle Gamarra 358 - Salaverry',
    estado: 'PENDIENTE',
    creado_en: isoString,
    fecha_limite_respuesta: fechaLimite,
  };

  guardarEnSessionStorage(record);

  const enviadoEmail = await intentarEnvioWeb3Forms(record, config);
  const deliveryMethod: DeliveryMethod = enviadoEmail ? 'EMAIL_Y_CONSTANCIA' : 'LOCAL_CONSTANCIA';

  return { record, deliveryMethod };
}

/**
 * Envío Híbrido (POS en vivo + Respaldo Standalone 24/7) de Derechos ARCO
 */
export async function enviarSolicitudArco247(
  payload: CreateDerechosArcoPayload,
  config: ConfiguracionWeb
): Promise<LegalStandaloneResult> {
  const cleanBody: Record<string, unknown> = {
    tipo_reclamacion: payload.tipo_reclamacion,
    nombres_completos: payload.nombres_completos.trim(),
    tipo_documento: payload.tipo_documento,
    numero_documento: payload.numero_documento.trim(),
    domicilio: payload.domicilio.trim(),
    correo: payload.correo.trim(),
    telefono: payload.telefono.trim(),
    es_menor_edad: Boolean(payload.es_menor_edad),
    apoderado_nombre: payload.apoderado_nombre?.trim() || null,
    apoderado_documento: payload.apoderado_documento?.trim() || null,
    es_representante_legal: Boolean(payload.es_representante_legal),
    detalle: payload.detalle.trim(),
    pedido_consumidor: payload.pedido_consumidor.trim(),
  };

  const liveResult = await postLiveLegalRecord('/api/public/derechos-arco', cleanBody, 4000);
  if (liveResult.status === 'validation_error') {
    throw new Error(liveResult.message);
  }
  if (liveResult.status === 'ok') {
    guardarEnSessionStorage(liveResult.record);
    return { record: liveResult.record, deliveryMethod: 'POS_Y_CONSTANCIA' };
  }

  const { isoString, ymd } = getFechaPeru();
  const fechaLimite = calcularFechaLimite15DiasHabiles();
  const codigo = `ARCO-${ymd}-${getRandom4()}`;

  const record: LegalRecord = {
    id: Date.now(),
    codigo,
    tipo_registro: 'ARCO',
    tipo_reclamacion: payload.tipo_reclamacion,
    nombres_completos: payload.nombres_completos.trim(),
    tipo_documento: payload.tipo_documento,
    numero_documento: payload.numero_documento.trim(),
    domicilio: payload.domicilio.trim(),
    correo: payload.correo.trim(),
    telefono: payload.telefono.trim(),
    es_menor_edad: Boolean(payload.es_menor_edad),
    apoderado_nombre: payload.apoderado_nombre?.trim() || null,
    apoderado_documento: payload.apoderado_documento?.trim() || null,
    es_representante_legal: Boolean(payload.es_representante_legal),
    detalle: payload.detalle.trim(),
    pedido_consumidor: payload.pedido_consumidor.trim(),
    proveedor_razon_social: config.razon_social || 'UMASHI MAKIBAR',
    proveedor_ruc: config.ruc || 'Por configurar',
    proveedor_direccion: config.direccion_texto || 'Calle Gamarra 358 - Salaverry',
    estado: 'PENDIENTE',
    creado_en: isoString,
    fecha_limite_respuesta: fechaLimite,
  };

  guardarEnSessionStorage(record);

  const enviadoEmail = await intentarEnvioWeb3Forms(record, config);
  const deliveryMethod: DeliveryMethod = enviadoEmail ? 'EMAIL_Y_CONSTANCIA' : 'LOCAL_CONSTANCIA';

  return { record, deliveryMethod };
}

/**
 * Genera el texto estructurado de la constancia legal para copiar o compartir.
 */
export function generarConstanciaTexto(record: LegalRecord, config: ConfiguracionWeb): string {
  const titulo =
    record.tipo_registro === 'LIBRO'
      ? `CONSTANCIA DE HOJA DE RECLAMACIÓN — LIBRO VIRTUAL`
      : `CONSTANCIA DE SOLICITUD DE DERECHOS ARCO`;

  const lines = [
    `*${titulo}*`,
    `*Establecimiento:* ${config.razon_social || 'UMASHI MAKIBAR'} (RUC: ${config.ruc || 'Por configurar'})`,
    `*Dirección:* ${config.direccion_texto || 'Calle Gamarra 358 - Salaverry'}`,
    `----------------------------------------`,
    `*FOLIO OFICIAL:* ${record.codigo}`,
    `*Fecha y Hora:* ${new Date(record.creado_en).toLocaleString('es-PE')}`,
    `*Plazo Legal Máximo:* 15 días hábiles improrrogables (Ley N° 31435)`,
    `*Fecha Límite:* ${formatFechaLimitePe(record.fecha_limite_respuesta)}`,
    `----------------------------------------`,
    `*Consumidor / Titular:* ${record.nombres_completos}`,
    `*Documento:* ${record.tipo_documento} ${record.numero_documento}`,
    `*Domicilio:* ${record.domicilio}`,
    `*Correo Electrónico:* ${record.correo}`,
    `*Teléfono:* ${record.telefono}`,
  ];

  if (record.es_menor_edad && record.apoderado_nombre) {
    lines.push(`*Apoderado:* ${record.apoderado_nombre} (${record.apoderado_documento || 'S/D'})`);
  }

  if (record.tipo_registro === 'LIBRO') {
    lines.push(`----------------------------------------`);
    lines.push(`*Naturaleza del Reclamo:* ${record.tipo_reclamacion}`);
    lines.push(`*Tipo de Bien:* ${record.tipo_bien || 'N/A'}`);
    if (record.monto_reclamado != null) {
      lines.push(`*Monto Reclamado:* S/ ${record.monto_reclamado.toFixed(2)}`);
    }
    if (record.descripcion_bien) {
      lines.push(`*Descripción del Bien:* ${record.descripcion_bien}`);
    }
  } else {
    lines.push(`----------------------------------------`);
    lines.push(`*Derecho ARCO Solicitado:* ${record.tipo_reclamacion}`);
  }

  lines.push(`----------------------------------------`);
  lines.push(`*Detalle de la Solicitud / Reclamación:*`);
  lines.push(record.detalle);
  lines.push(``);
  lines.push(`*Pedido Concreto:*`);
  lines.push(record.pedido_consumidor);
  lines.push(`----------------------------------------`);
  lines.push(`_Constancia emitida automáticamente conforme a Ley N° 29571 y D.S. 011-2011-PCM._`);

  return lines.join('\n');
}

/**
 * Genera el HTML autónomo e imprimible de la constancia oficial.
 */
export function generarConstanciaHtml(record: LegalRecord, config: ConfiguracionWeb): string {
  const esLibro = record.tipo_registro === 'LIBRO';
  const tituloDocumento = esLibro
    ? 'HOJA DE RECLAMACIÓN — LIBRO DE RECLAMACIONES VIRTUAL'
    : 'SOLICITUD FORMAL DE EJERCICIO DE DERECHOS ARCO';

  const fechaFmt = new Date(record.creado_en).toLocaleString('es-PE', {
    dateStyle: 'full',
    timeStyle: 'medium',
  });

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Constancia Oficial - ${escapeHtml(record.codigo)} | Umashi Makibar</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    body { background-color: #f4f4f5; color: #18181b; padding: 24px; font-size: 13px; line-height: 1.5; }
    .container { max-width: 820px; margin: 0 auto; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 12px; padding: 36px; box-shadow: 0 4px 20px rgba(0,0,0,0.06); }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #dc2626; padding-bottom: 20px; margin-bottom: 24px; }
    .brand h1 { font-size: 24px; font-weight: 800; color: #111827; letter-spacing: -0.5px; }
    .brand p { font-size: 12px; color: #6b7280; margin-top: 4px; }
    .folio-box { text-align: right; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 10px 16px; }
    .folio-label { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #991b1b; }
    .folio-code { font-size: 18px; font-weight: 800; font-family: monospace; color: #dc2626; margin-top: 2px; }
    .title-banner { background: #18181b; color: #ffffff; text-align: center; padding: 10px 16px; border-radius: 6px; font-size: 14px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 24px; }
    .section-title { font-size: 12px; font-weight: 800; text-transform: uppercase; color: #374151; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px; margin: 20px 0 12px 0; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px 24px; }
    .full-width { grid-column: span 2; }
    .field-label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #6b7280; display: block; margin-bottom: 2px; }
    .field-value { font-size: 13px; font-weight: 500; color: #111827; }
    .box-content { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 12px 14px; font-size: 13px; color: #1f2937; white-space: pre-wrap; margin-top: 4px; }
    .badge { display: inline-block; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
    .badge-red { background: #fee2e2; color: #991b1b; }
    .badge-amber { background: #fef3c7; color: #92400e; }
    .legal-notice { margin-top: 28px; padding: 14px 16px; background: #f3f4f6; border-left: 4px solid #4b5563; font-size: 11px; color: #4b5563; line-height: 1.6; border-radius: 0 6px 6px 0; }
    .no-print { margin-top: 24px; display: flex; gap: 12px; justify-content: flex-end; }
    .btn { padding: 10px 18px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; border: none; }
    .btn-primary { background: #dc2626; color: #ffffff; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .container { border: none; box-shadow: none; padding: 0; max-width: 100%; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="brand">
        <h1>${escapeHtml(config.razon_social || 'UMASHI MAKIBAR')}</h1>
        <p><strong>RUC:</strong> ${escapeHtml(config.ruc || 'Por configurar en Admin')}</p>
        <p><strong>Dirección:</strong> ${escapeHtml(config.direccion_texto || 'Calle Gamarra 358 - Salaverry')}</p>
        <p><strong>Correo Legal:</strong> ${escapeHtml(config.correo_legal || 'contacto@umashimakibar.com')}</p>
      </div>
      <div class="folio-box">
        <div class="folio-label">Folio Oficial Registrado</div>
        <div class="folio-code">${escapeHtml(record.codigo)}</div>
      </div>
    </div>

    <div class="title-banner">${tituloDocumento}</div>

    <div class="grid">
      <div>
        <span class="field-label">Fecha y Hora de Emisión</span>
        <span class="field-value">${escapeHtml(fechaFmt)}</span>
      </div>
      <div>
        <span class="field-label">Plazo Legal Máximo de Respuesta</span>
        <span class="field-value"><strong>15 días hábiles</strong> (Fecha límite: <strong>${escapeHtml(formatFechaLimitePe(record.fecha_limite_respuesta))}</strong>)</span>
      </div>
    </div>

    <div class="section-title">1. Identificación del Consumidor Reclamante / Titular</div>
    <div class="grid">
      <div>
        <span class="field-label">Nombres y Apellidos Completos</span>
        <span class="field-value">${escapeHtml(record.nombres_completos)}</span>
      </div>
      <div>
        <span class="field-label">Documento de Identidad</span>
        <span class="field-value">${escapeHtml(record.tipo_documento)}: ${escapeHtml(record.numero_documento)}</span>
      </div>
      <div>
        <span class="field-label">Teléfono / Celular</span>
        <span class="field-value">${escapeHtml(record.telefono)}</span>
      </div>
      <div>
        <span class="field-label">Correo Electrónico</span>
        <span class="field-value">${escapeHtml(record.correo)}</span>
      </div>
      <div class="full-width">
        <span class="field-label">Domicilio Declarado</span>
        <span class="field-value">${escapeHtml(record.domicilio)}</span>
      </div>
      ${
        record.es_menor_edad
          ? `<div class="full-width">
              <span class="field-label">Padre / Madre / Apoderado (Menor de edad)</span>
              <span class="field-value">${escapeHtml(record.apoderado_nombre || 'N/A')} (Doc: ${escapeHtml(record.apoderado_documento || 'S/D')})</span>
            </div>`
          : ''
      }
    </div>

    ${
      esLibro
        ? `<div class="section-title">2. Identificación del Bien Contratado</div>
           <div class="grid">
             <div>
               <span class="field-label">Tipo de Reclamación</span>
               <span class="badge ${record.tipo_reclamacion === 'QUEJA' ? 'badge-amber' : 'badge-red'}">${escapeHtml(record.tipo_reclamacion)}</span>
             </div>
             <div>
               <span class="field-label">Naturaleza del Bien</span>
               <span class="field-value">${escapeHtml(record.tipo_bien || 'N/A')}</span>
             </div>
             <div>
               <span class="field-label">Monto Reclamado</span>
               <span class="field-value">${record.monto_reclamado != null ? `S/ ${record.monto_reclamado.toFixed(2)}` : 'No especificado'}</span>
             </div>
             <div>
               <span class="field-label">Descripción del Producto / Servicio</span>
               <span class="field-value">${escapeHtml(record.descripcion_bien || 'Consumo en restaurante / pedido online')}</span>
             </div>
           </div>`
        : `<div class="section-title">2. Derecho ARCO Solicitado</div>
           <div class="grid">
             <div>
               <span class="field-label">Derecho Ejercido</span>
               <span class="badge badge-red">${escapeHtml(record.tipo_reclamacion)}</span>
             </div>
           </div>`
    }

    <div class="section-title">3. Detalle de la Reclamación y Pedido del Consumidor</div>
    <div>
      <span class="field-label">Detalle de los Hechos:</span>
      <div class="box-content">${escapeHtml(record.detalle)}</div>
    </div>

    <div style="margin-top: 14px;">
      <span class="field-label">Pedido Concreto del Consumidor:</span>
      <div class="box-content">${escapeHtml(record.pedido_consumidor)}</div>
    </div>

    <div class="legal-notice">
      <strong>Base Legal y Garantías del Consumidor:</strong><br>
      • Conforme al D.S. N° 011-2011-PCM y la Ley N° 31435 modificatoria de la Ley N° 29571 (Código de Protección y Defensa del Consumidor), el plazo de atención es de hasta quince (15) días hábiles improrrogables.<br>
      • La formulación del reclamo no excluye el recurso a otros medios de solución de controversias ni es requisito previo para interponer una denuncia ante INDECOPI.<br>
      • En caso de solicitudes ARCO, los datos son tratados conforme a la Ley N° 29733 de Protección de Datos Personales y su Reglamento.
    </div>

    <div class="no-print">
      <button class="btn btn-primary" onclick="window.print()">Imprimir o Guardar en PDF</button>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Descarga la constancia en un archivo HTML interactivo e imprimible.
 */
export function descargarConstanciaHtml(record: LegalRecord, config: ConfiguracionWeb): void {
  try {
    const html = generarConstanciaHtml(record, config);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Constancia-${record.codigo}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch {
    // Si la descarga directa falla, se abre en una ventana nueva para imprimir
    try {
      const html = generarConstanciaHtml(record, config);
      const printWin = window.open('', '_blank');
      if (printWin) {
        printWin.document.write(html);
        printWin.document.close();
      }
    } catch {
      // ignore
    }
  }
}

/**
 * Genera el enlace mailto: con la información prellenada para enviar formalmente.
 */
export function generarMailtoUrl(record: LegalRecord, config: ConfiguracionWeb): string {
  const emailDestino = config.correo_legal || 'contacto@umashimakibar.com';
  const asunto = `[${record.codigo}] Constancia Oficial - ${record.nombres_completos}`;
  const cuerpo = generarConstanciaTexto(record, config);
  return `mailto:${encodeURIComponent(emailDestino)}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
}

/**
 * Genera el enlace de WhatsApp para enviar la constancia al canal de atención.
 */
export function generarWhatsAppLegalUrl(record: LegalRecord, config: ConfiguracionWeb): string {
  const rawPhone = (config.whatsapp_numero || '51917001876').replace(/\D/g, '');
  const phone = rawPhone.startsWith('51') ? rawPhone : `51${rawPhone}`;
  const texto = generarConstanciaTexto(record, config);
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(texto)}`;
}
