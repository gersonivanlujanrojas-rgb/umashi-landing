import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  ArrowsClockwise,
  BookOpen,
  ChatCircleDots,
  CheckCircle,
  Copy,
  DownloadSimple,
  EnvelopeSimple,
  FileText,
  Globe,
  Info,
  Printer,
  ShieldCheck,
  UserCircle,
  VideoCamera,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import type {
  ConfiguracionWeb,
  LegalTopicId,
  LegalRecord,
  CreateLibroReclamacionPayload,
  CreateDerechosArcoPayload,
} from '../types/landing';
import {
  enviarLibroReclamaciones247,
  enviarSolicitudArco247,
  descargarConstanciaHtml,
  generarMailtoUrl,
} from '../services/legalStandalone';

interface LegalComplianceModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: LegalTopicId;
  config: ConfiguracionWeb;
}

const INPUT_FIELD_CLASS =
  'w-full bg-[#1C1C1F] border border-white/15 hover:border-white/25 focus:border-[#E51B1B] rounded-lg px-3.5 py-2.5 text-sm text-[#F4EFE6] placeholder:text-zinc-500 outline-none transition-colors';

// ── Insignia Oficial Reglamentaria del Libro de Reclamaciones (Perú) ──────
const LibroReclamacionesBadge: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg
    viewBox="0 0 120 120"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Libro de Reclamaciones Oficial del Perú"
  >
    <rect
      x="1.5"
      y="1.5"
      width="117"
      height="117"
      rx="14"
      fill="#141414"
      stroke="#E51B1B"
      strokeOpacity="0.6"
      strokeWidth="2.5"
    />
    <path d="M22 24H98V32H22V24Z" fill="#E51B1B" />
    {/* Libro estilizado */}
    <path
      d="M32 42C38 40 54 40 60 45C66 40 82 40 88 42V90C82 87 66 87 60 92C54 87 38 87 32 90V42Z"
      fill="#F4EFE6"
      stroke="#141414"
      strokeWidth="2.5"
    />
    <path d="M60 45V92" stroke="#E51B1B" strokeWidth="2.5" strokeLinecap="round" />
    {/* Franja Bandera Perú */}
    <rect x="52" y="26" width="5.33" height="4" fill="#E51B1B" />
    <rect x="57.33" y="26" width="5.33" height="4" fill="#F4EFE6" />
    <rect x="62.66" y="26" width="5.33" height="4" fill="#E51B1B" />
    {/* Texto Libro de Reclamaciones */}
    <text x="60" y="103" textAnchor="middle" fill="#F4EFE6" fontSize="7.5" fontWeight="bold" letterSpacing="0.5">
      LIBRO DE
    </text>
    <text x="60" y="112" textAnchor="middle" fill="#F4EFE6" fontSize="7.5" fontWeight="bold" letterSpacing="0.5">
      RECLAMACIONES
    </text>
  </svg>
);

export const LegalComplianceModal: React.FC<LegalComplianceModalProps> = ({
  isOpen,
  onClose,
  initialTopic = 'libro-reclamaciones',
  config,
}) => {
  const [activeTopic, setActiveTopic] = useState<LegalTopicId>(initialTopic);

  // Estados de formularios
  const [submittingLibro, setSubmittingLibro] = useState(false);
  const [constanciaLibro, setConstanciaLibro] = useState<LegalRecord | null>(null);

  const [submittingArco, setSubmittingArco] = useState(false);
  const [constanciaArco, setConstanciaArco] = useState<LegalRecord | null>(null);

  // Formulario Libro de Reclamaciones
  const [libroForm, setLibroForm] = useState<CreateLibroReclamacionPayload>({
    tipo_reclamacion: 'RECLAMO',
    nombres_completos: '',
    tipo_documento: 'DNI',
    numero_documento: '',
    domicilio: '',
    correo: '',
    telefono: '',
    es_menor_edad: false,
    apoderado_nombre: '',
    apoderado_documento: '',
    tipo_bien: 'PRODUCTO',
    monto_reclamado: undefined,
    descripcion_bien: '',
    detalle: '',
    pedido_consumidor: '',
  });

  // Formulario Derechos ARCO
  const [arcoForm, setArcoForm] = useState<CreateDerechosArcoPayload>({
    tipo_reclamacion: 'ACCESO',
    nombres_completos: '',
    tipo_documento: 'DNI',
    numero_documento: '',
    domicilio: '',
    correo: '',
    telefono: '',
    es_menor_edad: false,
    apoderado_nombre: '',
    apoderado_documento: '',
    es_representante_legal: false,
    detalle: '',
    pedido_consumidor: '',
  });

  useEffect(() => {
    if (isOpen && initialTopic) {
      setActiveTopic(initialTopic);
    }
  }, [initialTopic, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const razonSocial = config.razon_social?.trim() || 'UMASHI MAKIBAR';
  const hasValidRuc = Boolean(config.ruc?.trim() && !config.ruc.toLowerCase().includes('configurar'));
  const rucValido = hasValidRuc ? config.ruc!.trim() : 'Por configurar en Admin';
  const direccionLocal = config.direccion_texto?.trim() || 'Calle Gamarra 358 - Salaverry';
  const correoLegal = config.correo_legal?.trim() || 'contacto@umashimakibar.com';
  const rawWa = (config.whatsapp_numero || '51917001876').replace(/\D/g, '');
  const whatsappLimpio = rawWa.length === 9 && rawWa.startsWith('9') ? `51${rawWa}` : rawWa;
  const videovigilanciaDias = config.videovigilancia_dias ?? 30;

  // ── Handlers de Envío ──────────────────────────────────────────

  const handleEnviarLibro = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validaciones
    if (!libroForm.nombres_completos.trim()) {
      toast.error('Ingrese sus nombres y apellidos completos');
      return;
    }
    if (!libroForm.numero_documento.trim()) {
      toast.error('Ingrese su número de documento de identidad');
      return;
    }
    if (!libroForm.domicilio.trim()) {
      toast.error('Ingrese su domicilio');
      return;
    }
    if (!libroForm.correo.trim() || !libroForm.correo.includes('@')) {
      toast.error('Ingrese un correo electrónico válido');
      return;
    }
    if (!libroForm.telefono.trim()) {
      toast.error('Ingrese su número de teléfono o celular');
      return;
    }
    if (libroForm.es_menor_edad && (!libroForm.apoderado_nombre?.trim() || !libroForm.apoderado_documento?.trim())) {
      toast.error('Ingrese el nombre y documento del padre, madre o tutor legal');
      return;
    }
    if (!libroForm.descripcion_bien.trim()) {
      toast.error('Describa el producto o servicio materia de reclamo');
      return;
    }
    if (!libroForm.detalle.trim()) {
      toast.error('Detalle los hechos de su reclamación');
      return;
    }
    if (!libroForm.pedido_consumidor.trim()) {
      toast.error('Especifique su pedido o solicitud concreta');
      return;
    }

    setSubmittingLibro(true);
    try {
      const { record, deliveryMethod } = await enviarLibroReclamaciones247(libroForm, config);
      setConstanciaLibro(record);
      if (deliveryMethod === 'POS_Y_CONSTANCIA') {
        toast.success(`¡Reclamación registrada en nuestro sistema oficial! Folio: ${record.codigo}`);
      } else if (deliveryMethod === 'EMAIL_Y_CONSTANCIA') {
        toast.success(`¡Reclamación registrada y enviada formalmente! Folio: ${record.codigo}`);
      } else {
        toast.success(`¡Constancia oficial generada exitosamente! Folio: ${record.codigo}`);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Error al procesar la reclamación');
    } finally {
      setSubmittingLibro(false);
    }
  };

  const handleEnviarArco = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!arcoForm.nombres_completos.trim()) {
      toast.error('Ingrese sus nombres y apellidos completos');
      return;
    }
    if (!arcoForm.numero_documento.trim()) {
      toast.error('Ingrese su número de documento de identidad');
      return;
    }
    if (!arcoForm.domicilio.trim()) {
      toast.error('Ingrese su domicilio');
      return;
    }
    if (!arcoForm.correo.trim() || !arcoForm.correo.includes('@')) {
      toast.error('Ingrese un correo electrónico válido');
      return;
    }
    if (!arcoForm.telefono.trim()) {
      toast.error('Ingrese su teléfono');
      return;
    }
    if (arcoForm.es_representante_legal && (!arcoForm.apoderado_nombre?.trim() || !arcoForm.apoderado_documento?.trim())) {
      toast.error('Ingrese el nombre y documento del representante legal');
      return;
    }
    if (!arcoForm.detalle.trim()) {
      toast.error('Detalle los datos personales y motivos de su solicitud');
      return;
    }
    if (!arcoForm.pedido_consumidor.trim()) {
      toast.error('Especifique su pedido concreto');
      return;
    }

    setSubmittingArco(true);
    try {
      const { record, deliveryMethod } = await enviarSolicitudArco247(arcoForm, config);
      setConstanciaArco(record);
      if (deliveryMethod === 'POS_Y_CONSTANCIA') {
        toast.success(`¡Solicitud ARCO registrada en nuestro sistema oficial! Folio: ${record.codigo}`);
      } else if (deliveryMethod === 'EMAIL_Y_CONSTANCIA') {
        toast.success(`¡Solicitud ARCO registrada y enviada formalmente! Folio: ${record.codigo}`);
      } else {
        toast.success(`¡Constancia ARCO generada exitosamente! Folio: ${record.codigo}`);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Error al procesar la solicitud ARCO');
    } finally {
      setSubmittingArco(false);
    }
  };

  const copiarConstanciaTexto = (rec: LegalRecord) => {
    const texto = `*CONSTANCIA OFICIAL - ${rec.tipo_registro === 'LIBRO' ? 'LIBRO DE RECLAMACIONES' : 'DERECHOS ARCO'}*
Folio: ${rec.codigo}
Fecha de Ingreso: ${new Date(rec.creado_en).toLocaleString('es-PE')}
Proveedor: ${rec.proveedor_razon_social || razonSocial} (RUC: ${rec.proveedor_ruc || rucValido})
Dirección: ${rec.proveedor_direccion || direccionLocal}

*DATOS DEL TITULAR/CONSUMIDOR:*
Nombre: ${rec.nombres_completos}
Documento: ${rec.tipo_documento} ${rec.numero_documento}
Domicilio: ${rec.domicilio}
Correo: ${rec.correo}
Teléfono: ${rec.telefono}
${rec.es_menor_edad ? `Menor de edad - Apoderado: ${rec.apoderado_nombre} (${rec.apoderado_documento})` : ''}

*DETALLE:*
Tipo: ${rec.tipo_reclamacion}
${rec.tipo_bien ? `Bien: ${rec.tipo_bien} ${rec.monto_reclamado ? '- S/ ' + rec.monto_reclamado : ''}` : ''}
${rec.descripcion_bien ? `Descripción: ${rec.descripcion_bien}` : ''}
Detalle de hechos: ${rec.detalle}
Pedido concreto: ${rec.pedido_consumidor}

*PLAZO LEGAL DE ATENCIÓN:*
${rec.fecha_limite_respuesta ? `Fecha máxima legal: ${new Date(rec.fecha_limite_respuesta).toLocaleDateString('es-PE')}` : '15 días hábiles improrrogables (Ley N° 31435)'}
Canal de atención: ${correoLegal}`;

    navigator.clipboard.writeText(texto).then(() => {
      toast.success('Constancia copiada al portapapeles');
    });
  };

  const getWhatsAppConstanciaUrl = (rec: LegalRecord) => {
    const texto = `Hola *${razonSocial}*, acabo de registrar una constancia en su Libro de Reclamaciones / Canal Legal con Folio *${rec.codigo}*.
Tipo: *${rec.tipo_reclamacion}*
Consumidor: *${rec.nombres_completos}* (${rec.tipo_documento} ${rec.numero_documento})
Detalle: ${rec.detalle.slice(0, 140)}...
Pedido: ${rec.pedido_consumidor.slice(0, 140)}...
Por favor confirmar recepción. Gracias.`;
    return `https://api.whatsapp.com/send?phone=${whatsappLimpio}&text=${encodeURIComponent(texto)}`;
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md z-[70] nikkei-backdrop-enter"
      />

      {/* Modal Container */}
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 pointer-events-none overflow-y-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Centro Legal y Reclamaciones UMĀSHI Maki Bar"
          className="pointer-events-auto nikkei-modal-enter w-full max-w-4xl bg-[#0D0D0D] text-[#F4EFE6] rounded-2xl shadow-[0_24px_70px_rgba(0,0,0,0.9)] border border-white/12 flex flex-col max-h-[90dvh] overflow-hidden my-auto"
        >
          {/* ── CABECERA EDITORIAL CON PESTAÑAS SIN RECORTES ── */}
          <div className="bg-[#111111] border-b border-white/10 px-5 sm:px-7 pt-5 pb-0 flex flex-col gap-3 shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Centro Legal y Reclamaciones
                </h2>
                <p className="text-xs text-[#A8A29E] mt-0.5">
                  UMĀSHI Maki Bar · Salaverry, Perú
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana"
                className="w-9 h-9 shrink-0 rounded-full bg-white/[0.06] hover:bg-white/12 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white transition-colors active:scale-[0.98] cursor-pointer"
              >
                <X size={18} weight="regular" />
              </button>
            </div>

            {/* Pestañas editoriales: scroll suave en móvil, flex-wrap completo en desktop */}
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto hide-scrollbar md:flex-wrap md:overflow-visible -mb-px">
              <button
                type="button"
                onClick={() => setActiveTopic('libro-reclamaciones')}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${
                  activeTopic === 'libro-reclamaciones'
                    ? 'border-[#E51B1B] text-white'
                    : 'border-transparent text-[#A8A29E] hover:text-white'
                }`}
              >
                <BookOpen
                  size={15}
                  weight="regular"
                  className={activeTopic === 'libro-reclamaciones' ? 'text-[#E51B1B]' : undefined}
                />
                <span>Reclamaciones</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTopic('terminos-condiciones')}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${
                  activeTopic === 'terminos-condiciones'
                    ? 'border-[#E51B1B] text-white'
                    : 'border-transparent text-[#A8A29E] hover:text-white'
                }`}
              >
                <FileText
                  size={15}
                  weight="regular"
                  className={activeTopic === 'terminos-condiciones' ? 'text-[#E51B1B]' : undefined}
                />
                <span>Términos</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTopic('privacidad-web')}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${
                  activeTopic === 'privacidad-web'
                    ? 'border-[#E51B1B] text-white'
                    : 'border-transparent text-[#A8A29E] hover:text-white'
                }`}
              >
                <ShieldCheck
                  size={15}
                  weight="regular"
                  className={activeTopic === 'privacidad-web' ? 'text-[#E51B1B]' : undefined}
                />
                <span>Privacidad</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTopic('derechos-arco')}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${
                  activeTopic === 'derechos-arco'
                    ? 'border-[#E51B1B] text-white'
                    : 'border-transparent text-[#A8A29E] hover:text-white'
                }`}
              >
                <UserCircle
                  size={15}
                  weight="regular"
                  className={activeTopic === 'derechos-arco' ? 'text-[#E51B1B]' : undefined}
                />
                <span>Derechos ARCO</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTopic('privacidad-redes')}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${
                  activeTopic === 'privacidad-redes'
                    ? 'border-[#E51B1B] text-white'
                    : 'border-transparent text-[#A8A29E] hover:text-white'
                }`}
              >
                <Globe
                  size={15}
                  weight="regular"
                  className={activeTopic === 'privacidad-redes' ? 'text-[#E51B1B]' : undefined}
                />
                <span>Redes Sociales</span>
              </button>

              {config.videovigilancia_activa !== false && (
                <button
                  type="button"
                  onClick={() => setActiveTopic('videovigilancia')}
                  className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${
                    activeTopic === 'videovigilancia'
                      ? 'border-[#E51B1B] text-white'
                      : 'border-transparent text-[#A8A29E] hover:text-white'
                  }`}
                >
                  <VideoCamera
                    size={15}
                    weight="regular"
                    className={activeTopic === 'videovigilancia' ? 'text-[#E51B1B]' : undefined}
                  />
                  <span>Videovigilancia</span>
                </button>
              )}
            </div>
          </div>

          {/* ── CUERPO CON SCROLL INTERNO ── */}
          <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-6 custom-scrollbar">
            {/* ──────────────────────────────────────────────────────── */}
            {/* 1. LIBRO DE RECLAMACIONES                               */}
            {/* ──────────────────────────────────────────────────────── */}
            {activeTopic === 'libro-reclamaciones' && (
              <div className="space-y-6">
                {/* Header oficial Indecopi */}
                <div className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5">
                  <LibroReclamacionesBadge className="w-20 h-20 shrink-0" />
                  <div className="flex-1 text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                        LIBRO DE RECLAMACIONES
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E51B1B]/15 border border-[#E51B1B]/35 text-[#F4EFE6] text-xs font-semibold">
                        Hoja de Reclamación Virtual
                      </span>
                    </div>
                    <p className="text-xs text-[#A8A29E] leading-relaxed mt-2">
                      Conforme a lo establecido en el Código de Protección y Defensa del Consumidor (Ley N° 29571), el
                      D.S. N° 011-2011-PCM y la Ley N° 31435.
                    </p>

                    {/* Ficha Proveedor Solo Lectura en Franja Editorial con Divisores */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10 border-t border-white/10 pt-3.5 mt-3.5 text-xs">
                      <div className="pb-2.5 sm:pb-0 sm:pr-4">
                        <span className="text-[#A8A29E] block uppercase tracking-wider text-[11px] font-semibold">
                          Razón Social
                        </span>
                        <span className="text-[#F4EFE6] font-semibold truncate block mt-0.5">{razonSocial}</span>
                      </div>
                      <div className="py-2.5 sm:py-0 sm:px-4">
                        <span className="text-[#A8A29E] block uppercase tracking-wider text-[11px] font-semibold">
                          RUC
                        </span>
                        <span className="text-[#F4EFE6] font-semibold truncate block mt-0.5">{rucValido}</span>
                      </div>
                      <div className="pt-2.5 sm:pt-0 sm:pl-4">
                        <span className="text-[#A8A29E] block uppercase tracking-wider text-[11px] font-semibold">
                          Establecimiento
                        </span>
                        <span className="text-[#F4EFE6] font-semibold truncate block mt-0.5">{direccionLocal}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Si ya hay constancia generada */}
                {constanciaLibro ? (
                  <div className="rounded-xl bg-emerald-950/25 border border-emerald-500/35 p-5 sm:p-6 space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                        <CheckCircle size={24} weight="regular" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-white">
                          Constancia de Reclamación Registrada
                        </h3>
                        <p className="text-xs text-emerald-300">
                          Su solicitud ha sido ingresada satisfactoriamente en nuestro sistema oficial.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#0D0D0D] border border-white/10 text-xs">
                      <div>
                        <span className="text-[#A8A29E] block text-[11px] uppercase font-semibold tracking-wider">
                          Folio Oficial
                        </span>
                        <span className="text-emerald-400 font-mono-ui text-base font-bold mt-0.5 block">
                          {constanciaLibro.codigo}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#A8A29E] block text-[11px] uppercase font-semibold tracking-wider">
                          Fecha y Hora
                        </span>
                        <span className="text-[#F4EFE6] font-medium mt-0.5 block">
                          {new Date(constanciaLibro.creado_en).toLocaleString('es-PE')}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#A8A29E] block text-[11px] uppercase font-semibold tracking-wider">
                          Plazo Legal Máximo
                        </span>
                        <span className="text-[#F4EFE6] font-semibold mt-0.5 block">
                          15 días hábiles improrrogables (Ley N° 31435)
                        </span>
                      </div>
                    </div>

                    {/* Resumen de Reclamo */}
                    <div className="p-4 rounded-xl bg-[#141414] border border-white/10 space-y-2 text-xs text-zinc-300">
                      <div>
                        <strong className="text-white">Reclamante:</strong> {constanciaLibro.nombres_completos} (
                        {constanciaLibro.tipo_documento} {constanciaLibro.numero_documento})
                      </div>
                      <div>
                        <strong className="text-white">Tipo:</strong> {constanciaLibro.tipo_reclamacion} ·{' '}
                        <strong className="text-white">Bien:</strong> {constanciaLibro.tipo_bien} (
                        {constanciaLibro.descripcion_bien})
                      </div>
                      <div>
                        <strong className="text-white">Detalle:</strong> {constanciaLibro.detalle}
                      </div>
                      <div>
                        <strong className="text-white">Pedido del consumidor:</strong>{' '}
                        {constanciaLibro.pedido_consumidor}
                      </div>
                    </div>

                    {/* Botones de Acción */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => descargarConstanciaHtml(constanciaLibro, config)}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <DownloadSimple size={16} weight="regular" />
                        <span>Descargar Constancia (.html)</span>
                      </button>

                      <a
                        href={generarMailtoUrl(constanciaLibro, config)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/15 border border-white/10 text-[#F4EFE6] font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <EnvelopeSimple size={16} weight="regular" />
                        <span>Enviar por Correo</span>
                      </a>

                      <a
                        href={getWhatsAppConstanciaUrl(constanciaLibro)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <ChatCircleDots size={16} weight="regular" />
                        <span>WhatsApp Legal</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => copiarConstanciaTexto(constanciaLibro)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/15 border border-white/10 text-[#F4EFE6] font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <Copy size={16} weight="regular" />
                        <span>Copiar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/15 border border-white/10 text-[#F4EFE6] font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <Printer size={16} weight="regular" />
                        <span>Imprimir</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConstanciaLibro(null)}
                        className="ml-auto text-xs text-[#A8A29E] hover:text-white underline decoration-[#E51B1B]/60 underline-offset-2 transition-colors cursor-pointer"
                      >
                        Registrar otra reclamación
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Formulario de Reclamación */
                  <form onSubmit={handleEnviarLibro} className="space-y-5">
                    {/* 1. Consumidor Reclamante */}
                    <div className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 space-y-4">
                      <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
                        <span className="w-6 h-6 rounded-full bg-[#E51B1B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          1
                        </span>
                        <h4 className="font-display text-sm sm:text-base font-bold uppercase tracking-wider text-[#F4EFE6]">
                          Identificación del Consumidor Reclamante
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                            Nombres y Apellidos Completos *
                          </label>
                          <input
                            type="text"
                            required
                            value={libroForm.nombres_completos}
                            onChange={(e) => setLibroForm({ ...libroForm, nombres_completos: e.target.value })}
                            placeholder="Ej. Juan Pérez Quispe"
                            className={INPUT_FIELD_CLASS}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                            Tipo de Documento *
                          </label>
                          <select
                            value={libroForm.tipo_documento}
                            onChange={(e) =>
                              setLibroForm({
                                ...libroForm,
                                tipo_documento: e.target.value as 'DNI' | 'CE' | 'PASAPORTE',
                              })
                            }
                            className={`${INPUT_FIELD_CLASS} cursor-pointer`}
                          >
                            <option value="DNI">DNI (Documento Nacional de Identidad)</option>
                            <option value="CE">Carné de Extranjería (CE)</option>
                            <option value="PASAPORTE">Pasaporte</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                            Número de Documento *
                          </label>
                          <input
                            type="text"
                            required
                            value={libroForm.numero_documento}
                            onChange={(e) => setLibroForm({ ...libroForm, numero_documento: e.target.value })}
                            placeholder="Número de documento"
                            className={INPUT_FIELD_CLASS}
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                            Domicilio *
                          </label>
                          <input
                            type="text"
                            required
                            value={libroForm.domicilio}
                            onChange={(e) => setLibroForm({ ...libroForm, domicilio: e.target.value })}
                            placeholder="Calle, número, urbanización, distrito, ciudad"
                            className={INPUT_FIELD_CLASS}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                            Correo Electrónico *
                          </label>
                          <input
                            type="email"
                            required
                            value={libroForm.correo}
                            onChange={(e) => setLibroForm({ ...libroForm, correo: e.target.value })}
                            placeholder="tu-correo@ejemplo.com"
                            className={INPUT_FIELD_CLASS}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                            Teléfono / Celular *
                          </label>
                          <input
                            type="tel"
                            required
                            value={libroForm.telefono}
                            onChange={(e) => setLibroForm({ ...libroForm, telefono: e.target.value })}
                            placeholder="999 999 999"
                            className={INPUT_FIELD_CLASS}
                          />
                        </div>

                        {/* Checkbox Menor de Edad */}
                        <div className="sm:col-span-2 pt-1">
                          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={libroForm.es_menor_edad}
                              onChange={(e) => setLibroForm({ ...libroForm, es_menor_edad: e.target.checked })}
                              className="w-4 h-4 rounded accent-[#E51B1B] bg-[#1C1C1F] border-white/20"
                            />
                            <span className="text-xs text-zinc-300 font-medium">
                              Soy menor de edad (se requiere consignar datos de padre, madre o tutor)
                            </span>
                          </label>
                        </div>

                        {libroForm.es_menor_edad && (
                          <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#0D0D0D] border border-white/10">
                            <div>
                              <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                                Nombre completo de Padre/Madre/Tutor *
                              </label>
                              <input
                                type="text"
                                required
                                value={libroForm.apoderado_nombre || ''}
                                onChange={(e) => setLibroForm({ ...libroForm, apoderado_nombre: e.target.value })}
                                placeholder="Nombre del apoderado legal"
                                className={INPUT_FIELD_CLASS}
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                                Documento de Identidad del Apoderado *
                              </label>
                              <input
                                type="text"
                                required
                                value={libroForm.apoderado_documento || ''}
                                onChange={(e) => setLibroForm({ ...libroForm, apoderado_documento: e.target.value })}
                                placeholder="DNI o CE del apoderado"
                                className={INPUT_FIELD_CLASS}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 2. Bien Contratado */}
                    <div className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 space-y-4">
                      <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
                        <span className="w-6 h-6 rounded-full bg-[#E51B1B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          2
                        </span>
                        <h4 className="font-display text-sm sm:text-base font-bold uppercase tracking-wider text-[#F4EFE6]">
                          Identificación del Bien Contratado
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                            Tipo de Bien *
                          </label>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setLibroForm({ ...libroForm, tipo_bien: 'PRODUCTO' })}
                              className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                                libroForm.tipo_bien === 'PRODUCTO'
                                  ? 'bg-[#E51B1B] text-white shadow-sm'
                                  : 'bg-[#1C1C1F] text-[#A8A29E] hover:text-white border border-white/15 hover:border-white/25'
                              }`}
                            >
                              Producto (Makis, Alitas, etc.)
                            </button>
                            <button
                              type="button"
                              onClick={() => setLibroForm({ ...libroForm, tipo_bien: 'SERVICIO' })}
                              className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                                libroForm.tipo_bien === 'SERVICIO'
                                  ? 'bg-[#E51B1B] text-white shadow-sm'
                                  : 'bg-[#1C1C1F] text-[#A8A29E] hover:text-white border border-white/15 hover:border-white/25'
                              }`}
                            >
                              Servicio (Atención, Delivery, etc.)
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                            Monto Reclamado en S/. (Opcional)
                          </label>
                          <input
                            type="number"
                            step="0.10"
                            min="0"
                            value={libroForm.monto_reclamado ?? ''}
                            onChange={(e) =>
                              setLibroForm({
                                ...libroForm,
                                monto_reclamado: e.target.value ? parseFloat(e.target.value) : undefined,
                              })
                            }
                            placeholder="0.00"
                            className={`font-mono-ui ${INPUT_FIELD_CLASS}`}
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                            Descripción del Producto o Servicio *
                          </label>
                          <input
                            type="text"
                            required
                            value={libroForm.descripcion_bien}
                            onChange={(e) => setLibroForm({ ...libroForm, descripcion_bien: e.target.value })}
                            placeholder="Ej. Barco 32 makis acevichados, pedido delivery WhatsApp"
                            className={INPUT_FIELD_CLASS}
                          />
                        </div>
                      </div>
                    </div>

                    {/* 3. Detalle de Reclamación y Pedido */}
                    <div className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 space-y-4">
                      <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
                        <span className="w-6 h-6 rounded-full bg-[#E51B1B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          3
                        </span>
                        <h4 className="font-display text-sm sm:text-base font-bold uppercase tracking-wider text-[#F4EFE6]">
                          Detalle de la Reclamación y Pedido del Consumidor
                        </h4>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                            Tipo de Reclamación *
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label
                              onClick={() => setLibroForm({ ...libroForm, tipo_reclamacion: 'RECLAMO' })}
                              className={`p-3.5 rounded-xl border flex flex-col gap-1 cursor-pointer transition-colors ${
                                libroForm.tipo_reclamacion === 'RECLAMO'
                                  ? 'bg-[#E51B1B]/12 border-[#E51B1B] text-white'
                                  : 'bg-[#1C1C1F] border-white/15 hover:border-white/25 text-zinc-400'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name="tipo_rec"
                                  checked={libroForm.tipo_reclamacion === 'RECLAMO'}
                                  onChange={() => setLibroForm({ ...libroForm, tipo_reclamacion: 'RECLAMO' })}
                                  className="accent-[#E51B1B] focus:ring-0"
                                />
                                <span className="font-bold text-xs uppercase text-white">RECLAMO</span>
                              </div>
                              <span className="text-xs text-[#A8A29E] pl-5">
                                Disconformidad relacionada a los productos o servicios contratados.
                              </span>
                            </label>

                            <label
                              onClick={() => setLibroForm({ ...libroForm, tipo_reclamacion: 'QUEJA' })}
                              className={`p-3.5 rounded-xl border flex flex-col gap-1 cursor-pointer transition-colors ${
                                libroForm.tipo_reclamacion === 'QUEJA'
                                  ? 'bg-[#E51B1B]/12 border-[#E51B1B] text-white'
                                  : 'bg-[#1C1C1F] border-white/15 hover:border-white/25 text-zinc-400'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name="tipo_rec"
                                  checked={libroForm.tipo_reclamacion === 'QUEJA'}
                                  onChange={() => setLibroForm({ ...libroForm, tipo_reclamacion: 'QUEJA' })}
                                  className="accent-[#E51B1B] focus:ring-0"
                                />
                                <span className="font-bold text-xs uppercase text-white">QUEJA</span>
                              </div>
                              <span className="text-xs text-[#A8A29E] pl-5">
                                Malestar o descontento respecto a la atención al público brindada.
                              </span>
                            </label>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                            Detalle de los Hechos *
                          </label>
                          <textarea
                            required
                            rows={3}
                            value={libroForm.detalle}
                            onChange={(e) => setLibroForm({ ...libroForm, detalle: e.target.value })}
                            placeholder="Describa con la mayor claridad y detalle posible lo sucedido..."
                            className={`${INPUT_FIELD_CLASS} resize-none`}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                            Pedido Concreto del Consumidor *
                          </label>
                          <textarea
                            required
                            rows={2}
                            value={libroForm.pedido_consumidor}
                            onChange={(e) => setLibroForm({ ...libroForm, pedido_consumidor: e.target.value })}
                            placeholder="¿Qué solicita de manera específica como solución o atención?"
                            className={`${INPUT_FIELD_CLASS} resize-none`}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Aviso Legal INDECOPI */}
                    <div className="p-4 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-[#A8A29E] leading-relaxed space-y-1.5">
                      <div className="font-semibold flex items-center gap-1.5 text-[#F4EFE6]">
                        <Info size={16} weight="regular" className="text-[#E51B1B] shrink-0" />
                        <span>Plazo y Disposiciones Legales INDECOPI (Ley N° 31435)</span>
                      </div>
                      <p>
                        • La respuesta a la presente queja o reclamo será brindada en un plazo no mayor a{' '}
                        <strong className="text-[#F4EFE6]">quince (15) días hábiles improrrogables</strong>, remitida al
                        correo electrónico declarado.
                      </p>
                      <p>
                        • La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es
                        requisito previo para interponer una denuncia ante el INDECOPI.
                      </p>
                    </div>

                    {/* Botón de Enviar */}
                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        disabled={submittingLibro}
                        className="w-full sm:w-auto px-7 py-3 rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white font-semibold text-sm transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
                      >
                        {submittingLibro ? (
                          <>
                            <ArrowsClockwise size={16} weight="regular" className="animate-spin" />
                            <span>Registrando en INDECOPI...</span>
                          </>
                        ) : (
                          <>
                            <ArrowRight size={16} weight="bold" />
                            <span>Registrar Hoja de Reclamación</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* ──────────────────────────────────────────────────────── */}
            {/* 1B. TÉRMINOS Y CONDICIONES DE PEDIDO                    */}
            {/* ──────────────────────────────────────────────────────── */}
            {activeTopic === 'terminos-condiciones' && (
              <div className="space-y-5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                <div className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <FileText size={20} weight="regular" className="text-[#E51B1B] shrink-0" />
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                      Términos y Condiciones de Pedido
                    </h3>
                  </div>
                  <p className="text-xs text-[#A8A29E]">
                    Condiciones aplicables a los pedidos realizados a través de la Carta Online de{' '}
                    <strong className="text-[#F4EFE6]">{razonSocial}</strong>.
                  </p>
                </div>

                <div className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-white font-semibold text-sm">
                      1. Confirmación del pedido
                    </h4>
                    <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                      Enviar tu pedido por WhatsApp inicia la coordinación con caja. La preparación en cocina comienza
                      una vez confirmado por nuestro equipo y verificada la disponibilidad de insumos.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5 space-y-1">
                    <h4 className="text-white font-semibold text-sm">
                      2. Precios y tiempos estimados
                    </h4>
                    <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                      Los precios están expresados en soles (S/) según la carta vigente. El tiempo estimado de atención (
                      {config.tiempo_entrega_texto || '25 a 35 min'}) es referencial y puede variar según la demanda de
                      cocina.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5 space-y-1">
                    <h4 className="text-white font-semibold text-sm">
                      3. Delivery y ubicación
                    </h4>
                    <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                      La tarifa local aplica dentro de nuestra cobertura en Salaverry según el punto marcado en el mapa.
                      Fuera de cobertura, el envío se coordina vía InDrive (costo asumido por el cliente). El cliente es
                      responsable de ingresar una dirección y referencia exactas.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5 space-y-1">
                    <h4 className="text-white font-semibold text-sm">
                      4. Cambios y anulaciones
                    </h4>
                    <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                      Cada plato se prepara al momento; una vez confirmada la elaboración en cocina no aplican
                      cancelaciones ni cambios.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5 space-y-1">
                    <h4 className="text-white font-semibold text-sm">
                      5. Alérgenos alimentarios y contaminación cruzada
                    </h4>
                    <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                      Nuestros platos contienen o pueden contener trazas de{' '}
                      <strong className="text-[#F4EFE6]">
                        mariscos (langostino, pulpo, pota y salsa de ostión), pescado (salmón), lácteos, gluten
                        (trigo y empanizados), huevo, soya y ajonjolí (sésamo)
                      </strong>
                      . Si tienes alergias o intolerancias alimentarias, indícalo expresamente en &ldquo;Notas para
                      cocina&rdquo; antes de enviar tu pedido. Todos nuestros alimentos se preparan en una cocina que
                      manipula estos insumos y comparte utensilios, tablas y freidoras, por lo que existe riesgo de
                      contaminación cruzada y no podemos garantizar preparaciones 100% libres de trazas; ante
                      alergias severas, el cliente asume la responsabilidad de consultar previamente o abstenerse de
                      consumir productos con riesgo asociado.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5 space-y-1">
                    <h4 className="text-white font-semibold text-sm">
                      6. Medios de pago y privacidad
                    </h4>
                    <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                      Aceptamos Yape, tarjeta y efectivo (pagos con tarjeta pueden estar sujetos al recargo vigente en
                      local). Tus datos de contacto y dirección se utilizan únicamente para gestionar tu pedido conforme
                      a nuestra{' '}
                      <button
                        type="button"
                        onClick={() => setActiveTopic('privacidad-web')}
                        className="text-[#F4EFE6] underline decoration-[#E51B1B]/60 underline-offset-2 hover:text-white cursor-pointer font-medium"
                      >
                        Política de Privacidad
                      </button>{' '}
                      (Ley N° 29733).
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full sm:w-auto min-h-11 px-7 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/15 border border-white/12 text-[#F4EFE6] font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Entendido
                  </button>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────── */}
            {/* 2. POLÍTICA DE PRIVACIDAD DEL SITIO WEB                 */}
            {/* ──────────────────────────────────────────────────────── */}
            {activeTopic === 'privacidad-web' && (
              <div className="space-y-5 text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                <div className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck size={20} weight="regular" className="text-[#E51B1B] shrink-0" />
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                      Política de Privacidad del Sitio Web
                    </h3>
                  </div>
                  <p className="text-xs text-[#A8A29E]">
                    Conforme a la Ley N° 29733 (Ley de Protección de Datos Personales) y su Reglamento aprobado por
                    Decreto Supremo N° 003-2013-JUS.
                  </p>
                </div>

                <div className="space-y-4 rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6">
                  <div>
                    <h4 className="text-white font-semibold text-sm mb-1">1. Responsable del Tratamiento de Datos</h4>
                    <p>
                      El responsable del tratamiento de los datos personales recopilados a través de este sitio web es{' '}
                      <strong className="text-white">{razonSocial}</strong>, con RUC{' '}
                      <strong className="text-white">{rucValido}</strong>, con domicilio en{' '}
                      <strong className="text-white">{direccionLocal}</strong>, y correo legal de contacto{' '}
                      <a
                        href={`mailto:${correoLegal}`}
                        className="text-[#F4EFE6] underline decoration-[#E51B1B]/60 underline-offset-2 hover:text-white"
                      >
                        {correoLegal}
                      </a>
                      .
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5">
                    <h4 className="text-white font-semibold text-sm mb-1">2. Finalidad del Tratamiento</h4>
                    <p>
                      Los datos personales que usted nos proporciona libremente al armar su pedido (nombre, teléfono,
                      dirección de entrega y detalles de consumo) son utilizados exclusivamente para:
                    </p>
                    <ul className="list-disc pl-5 mt-1.5 space-y-1 text-[#A8A29E]">
                      <li>Procesar, preparar y coordinar la entrega de su pedido por WhatsApp y en mesa.</li>
                      <li>
                        Contactarlo ante dudas operativas sobre su dirección o métodos de pago aceptados (Solo Yape /
                        Tarjeta / Efectivo).
                      </li>
                      <li>Atender quejas, reclamos o solicitudes en el Libro de Reclamaciones conforme a ley.</li>
                    </ul>
                  </div>

                  <div className="border-t border-white/10 pt-3.5">
                    <h4 className="text-white font-semibold text-sm mb-1">
                      3. Carrito Local y Privacidad sin Fricción
                    </h4>
                    <p>
                      Este sitio web utiliza el almacenamiento local de su navegador (
                      <code className="text-[#F4EFE6] bg-white/[0.08] px-1.5 py-0.5 rounded-md font-mono-ui text-[11px]">
                        localStorage
                      </code>
                      ) para guardar temporalmente los productos de su pedido mientras navega por la carta online. No
                      utilizamos cookies de rastreo publicitario invasivas ni vendemos sus datos a terceros.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5">
                    <h4 className="text-white font-semibold text-sm mb-1">4. Medidas de Seguridad</h4>
                    <p>
                      Aplicamos medidas técnicas, organizativas y legales adecuadas para salvaguardar la
                      confidencialidad, integridad y disponibilidad de sus datos, evitando accesos no autorizados,
                      pérdidas o adulteraciones.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5">
                    <h4 className="text-white font-semibold text-sm mb-1">5. Ejercicio de Derechos ARCO</h4>
                    <p>
                      Usted puede ejercer en cualquier momento sus derechos de Acceso, Rectificación, Cancelación y
                      Oposición a través de la pestaña{' '}
                      <button
                        type="button"
                        onClick={() => setActiveTopic('derechos-arco')}
                        className="text-[#E51B1B] hover:underline font-semibold cursor-pointer"
                      >
                        Derechos ARCO
                      </button>{' '}
                      de esta misma plataforma o enviando una solicitud a{' '}
                      <a
                        href={`mailto:${correoLegal}`}
                        className="text-[#F4EFE6] underline decoration-[#E51B1B]/60 underline-offset-2 hover:text-white"
                      >
                        {correoLegal}
                      </a>
                      .
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────── */}
            {/* 3. DERECHOS ARCO                                         */}
            {/* ──────────────────────────────────────────────────────── */}
            {activeTopic === 'derechos-arco' && (
              <div className="space-y-5">
                <div className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck size={20} weight="regular" className="text-[#E51B1B] shrink-0" />
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                      Ejercicio de Derechos ARCO (Ley N° 29733)
                    </h3>
                  </div>
                  <p className="text-xs text-[#A8A29E] leading-relaxed">
                    Usted tiene derecho a ejercer el control sobre sus datos personales mediante los cuatro derechos
                    fundamentales establecidos por la normativa peruana de Protección de Datos Personales:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                    <div className="bg-[#0D0D0D] p-3.5 rounded-xl border border-white/10 space-y-1">
                      <span className="text-[#F4EFE6] font-bold text-xs block">
                        ACCESO <span className="text-[#E51B1B] font-mono-ui">(8 días)</span>
                      </span>
                      <p className="text-xs text-[#A8A29E]">Conocer qué datos personales suyos tratamos y su origen.</p>
                    </div>
                    <div className="bg-[#0D0D0D] p-3.5 rounded-xl border border-white/10 space-y-1">
                      <span className="text-[#F4EFE6] font-bold text-xs block">
                        RECTIFICACIÓN <span className="text-[#E51B1B] font-mono-ui">(20 días)</span>
                      </span>
                      <p className="text-xs text-[#A8A29E]">
                        Actualizar, modificar o completar datos inexactos o erróneos.
                      </p>
                    </div>
                    <div className="bg-[#0D0D0D] p-3.5 rounded-xl border border-white/10 space-y-1">
                      <span className="text-[#F4EFE6] font-bold text-xs block">
                        CANCELACIÓN <span className="text-[#E51B1B] font-mono-ui">(10 días)</span>
                      </span>
                      <p className="text-xs text-[#A8A29E]">
                        Suprimir o eliminar sus datos cuando hayan cumplido su fin.
                      </p>
                    </div>
                    <div className="bg-[#0D0D0D] p-3.5 rounded-xl border border-white/10 space-y-1">
                      <span className="text-[#F4EFE6] font-bold text-xs block">
                        OPOSICIÓN <span className="text-[#E51B1B] font-mono-ui">(10 días)</span>
                      </span>
                      <p className="text-xs text-[#A8A29E]">Oponerse al tratamiento por motivos fundados y legítimos.</p>
                    </div>
                  </div>
                </div>

                {constanciaArco ? (
                  <div className="rounded-xl bg-emerald-950/25 border border-emerald-500/35 p-5 sm:p-6 space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                        <CheckCircle size={24} weight="regular" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-white">
                          Solicitud ARCO Registrada con Éxito
                        </h3>
                        <p className="text-xs text-emerald-300">
                          Su requerimiento de protección de datos ha sido registrado en el banco institucional.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#0D0D0D] border border-white/10 text-xs">
                      <div>
                        <span className="text-[#A8A29E] block text-[11px] uppercase font-semibold tracking-wider">
                          Folio ARCO
                        </span>
                        <span className="text-emerald-400 font-mono-ui text-base font-bold mt-0.5 block">
                          {constanciaArco.codigo}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#A8A29E] block text-[11px] uppercase font-semibold tracking-wider">
                          Derecho Solicitado
                        </span>
                        <span className="text-[#F4EFE6] font-bold mt-0.5 block">{constanciaArco.tipo_reclamacion}</span>
                      </div>
                      <div>
                        <span className="text-[#A8A29E] block text-[11px] uppercase font-semibold tracking-wider">
                          Canal de Seguimiento
                        </span>
                        <span className="text-[#F4EFE6] truncate block mt-0.5">{correoLegal}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => descargarConstanciaHtml(constanciaArco, config)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <DownloadSimple size={16} weight="regular" />
                        <span>Descargar Constancia (.html)</span>
                      </button>

                      <a
                        href={generarMailtoUrl(constanciaArco, config)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/15 border border-white/10 text-[#F4EFE6] font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <EnvelopeSimple size={16} weight="regular" />
                        <span>Enviar por Correo</span>
                      </a>

                      <a
                        href={getWhatsAppConstanciaUrl(constanciaArco)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <ChatCircleDots size={16} weight="regular" />
                        <span>WhatsApp Legal</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => copiarConstanciaTexto(constanciaArco)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/15 border border-white/10 text-[#F4EFE6] font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <Copy size={16} weight="regular" />
                        <span>Copiar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/15 border border-white/10 text-[#F4EFE6] font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <Printer size={16} weight="regular" />
                        <span>Imprimir</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConstanciaArco(null)}
                        className="ml-auto text-xs text-[#A8A29E] hover:text-white underline decoration-[#E51B1B]/60 underline-offset-2 transition-colors cursor-pointer"
                      >
                        Registrar otra solicitud ARCO
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleEnviarArco}
                    className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 space-y-4"
                  >
                    <h4 className="font-display text-sm sm:text-base font-bold uppercase tracking-wider text-[#F4EFE6] border-b border-white/10 pb-3">
                      Formulario Virtual de Ejercicio de Derechos ARCO
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                          Derecho que desea ejercer *
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(['ACCESO', 'RECTIFICACION', 'CANCELACION', 'OPOSICION'] as const).map((tipo) => (
                            <button
                              key={tipo}
                              type="button"
                              onClick={() => setArcoForm({ ...arcoForm, tipo_reclamacion: tipo })}
                              className={`py-2.5 px-2 rounded-lg text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                                arcoForm.tipo_reclamacion === tipo
                                  ? 'bg-[#E51B1B] text-white shadow-sm'
                                  : 'bg-[#1C1C1F] text-[#A8A29E] hover:text-white border border-white/15 hover:border-white/25'
                              }`}
                            >
                              {tipo}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                          Nombres y Apellidos del Titular *
                        </label>
                        <input
                          type="text"
                          required
                          value={arcoForm.nombres_completos}
                          onChange={(e) => setArcoForm({ ...arcoForm, nombres_completos: e.target.value })}
                          placeholder="Nombre completo"
                          className={INPUT_FIELD_CLASS}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                          Documento de Identidad *
                        </label>
                        <div className="flex gap-2">
                          <select
                            value={arcoForm.tipo_documento}
                            onChange={(e) =>
                              setArcoForm({
                                ...arcoForm,
                                tipo_documento: e.target.value as 'DNI' | 'CE' | 'PASAPORTE',
                              })
                            }
                            className="w-28 shrink-0 bg-[#1C1C1F] border border-white/15 hover:border-white/25 focus:border-[#E51B1B] rounded-lg px-2.5 py-2.5 text-sm text-[#F4EFE6] outline-none transition-colors cursor-pointer"
                          >
                            <option value="DNI">DNI</option>
                            <option value="CE">CE</option>
                            <option value="PASAPORTE">Pasaporte</option>
                          </select>
                          <input
                            type="text"
                            required
                            value={arcoForm.numero_documento}
                            onChange={(e) => setArcoForm({ ...arcoForm, numero_documento: e.target.value })}
                            placeholder="Número"
                            className={`flex-1 min-w-0 ${INPUT_FIELD_CLASS}`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                          Correo Electrónico de Notificación *
                        </label>
                        <input
                          type="email"
                          required
                          value={arcoForm.correo}
                          onChange={(e) => setArcoForm({ ...arcoForm, correo: e.target.value })}
                          placeholder="tu-correo@ejemplo.com"
                          className={INPUT_FIELD_CLASS}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                          Teléfono de Contacto *
                        </label>
                        <input
                          type="tel"
                          required
                          value={arcoForm.telefono}
                          onChange={(e) => setArcoForm({ ...arcoForm, telefono: e.target.value })}
                          placeholder="999 999 999"
                          className={INPUT_FIELD_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                          Domicilio *
                        </label>
                        <input
                          type="text"
                          required
                          value={arcoForm.domicilio}
                          onChange={(e) => setArcoForm({ ...arcoForm, domicilio: e.target.value })}
                          placeholder="Dirección para efectos de notificación"
                          className={INPUT_FIELD_CLASS}
                        />
                      </div>

                      {/* Checkbox Representante Legal */}
                      <div className="sm:col-span-2 pt-1">
                        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={arcoForm.es_representante_legal}
                            onChange={(e) =>
                              setArcoForm({ ...arcoForm, es_representante_legal: e.target.checked })
                            }
                            className="w-4 h-4 rounded accent-[#E51B1B] bg-[#1C1C1F] border-white/20"
                          />
                          <span className="text-xs text-zinc-300 font-medium">
                            ¿Actúa mediante representante legal o apoderado debidamente acreditado?
                          </span>
                        </label>
                      </div>

                      {arcoForm.es_representante_legal && (
                        <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#0D0D0D] border border-white/10">
                          <div>
                            <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                              Nombre Completo del Representante *
                            </label>
                            <input
                              type="text"
                              required
                              value={arcoForm.apoderado_nombre || ''}
                              onChange={(e) => setArcoForm({ ...arcoForm, apoderado_nombre: e.target.value })}
                              placeholder="Nombre del apoderado"
                              className={INPUT_FIELD_CLASS}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                              Documento del Representante *
                            </label>
                            <input
                              type="text"
                              required
                              value={arcoForm.apoderado_documento || ''}
                              onChange={(e) => setArcoForm({ ...arcoForm, apoderado_documento: e.target.value })}
                              placeholder="DNI o poder"
                              className={INPUT_FIELD_CLASS}
                            />
                          </div>
                        </div>
                      )}

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                          Detalle de los Datos y Motivos de la Solicitud *
                        </label>
                        <textarea
                          required
                          rows={3}
                          value={arcoForm.detalle}
                          onChange={(e) => setArcoForm({ ...arcoForm, detalle: e.target.value })}
                          placeholder="Indique claramente los datos personales objeto de la solicitud y las razones que motivan su ejercicio..."
                          className={`${INPUT_FIELD_CLASS} resize-none`}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#A8A29E] uppercase tracking-wider mb-1.5">
                          Petición Concreta *
                        </label>
                        <textarea
                          required
                          rows={2}
                          value={arcoForm.pedido_consumidor}
                          onChange={(e) => setArcoForm({ ...arcoForm, pedido_consumidor: e.target.value })}
                          placeholder="¿Qué acción específica requiere que realice el responsable del banco de datos?"
                          className={`${INPUT_FIELD_CLASS} resize-none`}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={submittingArco}
                        className="w-full sm:w-auto px-7 py-3 rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white font-semibold text-sm transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
                      >
                        {submittingArco ? (
                          <>
                            <ArrowsClockwise size={16} weight="regular" className="animate-spin" />
                            <span>Enviando...</span>
                          </>
                        ) : (
                          <>
                            <ArrowRight size={16} weight="bold" />
                            <span>Enviar Solicitud ARCO</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* ──────────────────────────────────────────────────────── */}
            {/* 4. PRIVACIDAD EN REDES SOCIALES                          */}
            {/* ──────────────────────────────────────────────────────── */}
            {activeTopic === 'privacidad-redes' && (
              <div className="space-y-5 text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                <div className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <Globe size={20} weight="regular" className="text-[#E51B1B] shrink-0" />
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                      Política de Privacidad en Redes Sociales Oficiales
                    </h3>
                  </div>
                  <p className="text-xs text-[#A8A29E]">
                    Directrices de transparencia y protección de datos para nuestros perfiles y comunidades digitales
                    oficiales.
                  </p>
                </div>

                <div className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 space-y-5">
                  <div>
                    <h4 className="text-white font-semibold text-sm mb-2">
                      Canales Oficiales y Verificados de Umashi Makibar
                    </h4>
                    <p className="mb-3 text-[#A8A29E]">
                      Únicamente reconocemos como oficiales las siguientes plataformas en Salaverry, Perú:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <a
                        href="https://www.facebook.com/share/1NpZXErynj/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-xl bg-[#1C1C1F] hover:bg-white/[0.08] border border-white/12 hover:border-white/25 flex items-center gap-3 transition-all group cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <span className="text-white font-semibold text-xs block group-hover:text-[#1877F2] transition-colors">
                            Facebook
                          </span>
                          <span className="text-xs text-[#A8A29E] truncate block">Umashi Makibar</span>
                        </div>
                      </a>

                      <a
                        href="https://www.instagram.com/umashi.makibar?psln=MTJpNHgwN2QzMGx6ZA=="
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-xl bg-[#1C1C1F] hover:bg-white/[0.08] border border-white/12 hover:border-white/25 flex items-center gap-3 transition-all group cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#E1306C]/10 text-[#E1306C] flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <span className="text-white font-semibold text-xs block group-hover:text-[#E1306C] transition-colors">
                            Instagram
                          </span>
                          <span className="text-xs text-[#A8A29E] truncate block">@umashi.makibar</span>
                        </div>
                      </a>

                      <a
                        href="https://www.tiktok.com/@umashi.makibar?_r=1&_t=ZS-9BNWWK1KAnH"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-xl bg-[#1C1C1F] hover:bg-white/[0.08] border border-white/12 hover:border-white/25 flex items-center gap-3 transition-all group cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <span className="text-white font-semibold text-xs block group-hover:text-white transition-colors">
                            TikTok
                          </span>
                          <span className="text-xs text-[#A8A29E] truncate block">@umashi.makibar</span>
                        </div>
                      </a>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#E51B1B]/10 border border-[#E51B1B]/25 space-y-1 text-[#F4EFE6]">
                    <strong className="text-white flex items-center gap-1.5 text-xs">
                      <WarningCircle size={16} weight="regular" className="text-[#E51B1B] shrink-0" />
                      Aviso de Ciberseguridad a nuestros Clientes
                    </strong>
                    <p className="text-xs leading-relaxed text-zinc-200">
                      Umashi Makibar <strong>NUNCA</strong> solicitará claves bancarias, contraseñas, números de tarjeta o
                      transferencias a cuentas de terceros a través de mensajes directos en redes sociales. Nuestros
                      medios de pago válidos son coordinados únicamente a través de nuestra Carta Online y nuestro número
                      oficial de WhatsApp.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5">
                    <h4 className="text-white font-semibold text-sm mb-1">Alcance de Comentarios y Mensajes</h4>
                    <p>
                      Al interactuar con nuestros perfiles oficiales comentando publicaciones, etiquetándonos o enviando
                      mensajes, usted acepta las políticas de privacidad de la respectiva plataforma social (Meta
                      Platforms / TikTok Pte. Ltd.) y reconoce que sus comentarios públicos son visibles para la
                      comunidad.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────── */}
            {/* 5. POLÍTICA DE VIDEOVIGILANCIA                           */}
            {/* ──────────────────────────────────────────────────────── */}
            {activeTopic === 'videovigilancia' && (
              <div className="space-y-5 text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                <div className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <VideoCamera size={20} weight="regular" className="text-[#E51B1B] shrink-0" />
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                      Política de Seguridad y Videovigilancia en Local
                    </h3>
                  </div>
                  <p className="text-xs text-[#A8A29E]">
                    Conforme a la Ley N° 29733 y la Directiva N° 01-2020-JUS/DGTAIPD (Tratamiento de Datos Personales
                    mediante Sistemas de Videovigilancia).
                  </p>
                </div>

                <div className="rounded-xl bg-[#141414] border border-white/10 p-5 sm:p-6 space-y-4">
                  <div>
                    <h4 className="text-white font-semibold text-sm mb-1">1. Ubicación y Finalidad del Sistema</h4>
                    <p>
                      Nuestro establecimiento ubicado en <strong className="text-white">{direccionLocal}</strong> cuenta
                      con un sistema de cámaras de videovigilancia con el objetivo exclusivo de resguardar la seguridad e
                      integridad física de nuestros clientes, colaboradores, instalaciones y patrimonio del local.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5">
                    <h4 className="text-white font-semibold text-sm mb-1">2. Banco de Datos de Videovigilancia</h4>
                    <p>
                      Las imágenes y grabaciones captadas forman parte del Banco de Datos Personales denominado{' '}
                      <strong className="text-white">"Videovigilancia"</strong>, administrado bajo estrictos protocolos
                      de confidencialidad y acceso restringido.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5">
                    <h4 className="text-white font-semibold text-sm mb-1">
                      3. Plazo de Conservación de Grabaciones
                    </h4>
                    <p>
                      De acuerdo con la directiva nacional, las grabaciones se almacenan por un período máximo de{' '}
                      <strong className="text-emerald-400 font-bold">{videovigilanciaDias} días calendario</strong>,
                      transcurridos los cuales se procede a su eliminación o sobreescritura automática y segura, salvo
                      que medie orden judicial o requerimiento formal de la Policía Nacional del Perú o el Ministerio
                      Público.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5">
                    <h4 className="text-white font-semibold text-sm mb-1">
                      4. Ejercicio de Derechos sobre Grabaciones
                    </h4>
                    <p>
                      Cualquier titular que considere que su imagen ha sido captada puede solicitar el acceso o
                      cancelación enviando un correo a{' '}
                      <a
                        href={`mailto:${correoLegal}`}
                        className="text-[#F4EFE6] underline decoration-[#E51B1B]/60 underline-offset-2 hover:text-white"
                      >
                        {correoLegal}
                      </a>{' '}
                      adjuntando copia de su documento de identidad y precisando con exactitud la fecha, hora
                      aproximada e indumentaria para individualizar la imagen sin vulnerar los derechos de terceros.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── FOOTER DEL MODAL ── */}
          <div className="px-5 sm:px-7 py-3.5 border-t border-white/10 bg-[#111111] flex items-center justify-between gap-3 text-xs text-[#A8A29E] shrink-0">
            <span>
              {hasValidRuc ? `${razonSocial} · RUC: ${rucValido}` : `${razonSocial} · Salaverry, Perú`}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-full bg-white/[0.08] hover:bg-white/15 border border-white/12 text-[#F4EFE6] text-xs font-semibold transition-colors active:scale-[0.98] cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
