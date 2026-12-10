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

// ── Insignia Oficial Reglamentaria del Libro de Reclamaciones (Perú) ──────
const LibroReclamacionesBadge: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg
    viewBox="0 0 120 120"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Libro de Reclamaciones Oficial del Perú"
  >
    <rect width="120" height="120" rx="20" fill="#181818" stroke="#E2C285" strokeWidth="2.5" />
    <path d="M22 24H98V32H22V24Z" fill="#D91A2A" />
    {/* Libro estilizado */}
    <path
      d="M32 42C38 40 54 40 60 45C66 40 82 40 88 42V90C82 87 66 87 60 92C54 87 38 87 32 90V42Z"
      fill="#F5F2EB"
      stroke="#181818"
      strokeWidth="2.5"
    />
    <path d="M60 45V92" stroke="#D91A2A" strokeWidth="2.5" strokeLinecap="round" />
    {/* Franja Bandera Perú */}
    <rect x="52" y="26" width="5.33" height="4" fill="#D91A2A" />
    <rect x="57.33" y="26" width="5.33" height="4" fill="#F5F2EB" />
    <rect x="62.66" y="26" width="5.33" height="4" fill="#D91A2A" />
    {/* Texto Libro de Reclamaciones */}
    <text x="60" y="103" textAnchor="middle" fill="#E2C285" fontSize="7.5" fontWeight="bold" letterSpacing="0.5">
      LIBRO DE
    </text>
    <text x="60" y="112" textAnchor="middle" fill="#E2C285" fontSize="7.5" fontWeight="bold" letterSpacing="0.5">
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
  const rucValido =
    config.ruc && !config.ruc.toLowerCase().includes('configurar') ? config.ruc.trim() : 'Por configurar en Admin';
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
        className="fixed inset-0 bg-[#000000]/85 backdrop-blur-md z-[70] nikkei-backdrop-enter"
      />

      {/* Modal Container */}
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 pointer-events-none overflow-y-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cumplimiento Legal e Institucional Umashi Makibar"
          className="pointer-events-auto nikkei-modal-enter w-full max-w-4xl bg-[#181818] text-[#F5F2EB] rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] border border-white/10 flex flex-col max-h-[88dvh] overflow-hidden my-auto"
        >
          {/* ── BARRA SUPERIOR CON PILLS NAVEGABLES ── */}
          <div className="px-5 sm:px-7 pt-5 pb-3.5 border-b border-white/10 bg-[#181818] flex flex-col gap-3 shrink-0">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D91A2A] shrink-0" />
                <span className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Marco Institucional & Cumplimiento Legal
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400 text-xs uppercase font-semibold shrink-0">
                  Salaverry, Perú
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana"
                className="min-h-10 min-w-10 shrink-0 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-300 hover:text-white transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer border border-white/10"
              >
                <X size={18} weight="regular" />
              </button>
            </div>

            {/* Pills de Navegación Rápida */}
            <div className="relative">
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:overflow-x-auto scrollbar-none py-1">
                <button
                  type="button"
                  onClick={() => setActiveTopic('libro-reclamaciones')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] sm:text-xs sm:px-3 sm:py-1.5 rounded-full font-semibold whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                    activeTopic === 'libro-reclamaciones'
                      ? 'bg-[#D91A2A] text-white shadow-md'
                      : 'bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white'
                  }`}
                >
                  <BookOpen size={16} weight="regular" />
                  <span>Libro de Reclamaciones</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTopic('terminos-condiciones')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] sm:text-xs sm:px-3 sm:py-1.5 rounded-full font-semibold whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                    activeTopic === 'terminos-condiciones'
                      ? 'bg-[#D91A2A] text-white shadow-md'
                      : 'bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white'
                  }`}
                >
                  <FileText size={16} weight="regular" />
                  <span>Términos y Condiciones</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTopic('privacidad-web')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] sm:text-xs sm:px-3 sm:py-1.5 rounded-full font-semibold whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                    activeTopic === 'privacidad-web'
                      ? 'bg-[#D91A2A] text-white shadow-md'
                      : 'bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white'
                  }`}
                >
                  <ShieldCheck size={16} weight="regular" />
                  <span>Privacidad Web</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTopic('derechos-arco')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] sm:text-xs sm:px-3 sm:py-1.5 rounded-full font-semibold whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                    activeTopic === 'derechos-arco'
                      ? 'bg-[#D91A2A] text-white shadow-md'
                      : 'bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white'
                  }`}
                >
                  <UserCircle size={16} weight="regular" />
                  <span>Derechos ARCO</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTopic('privacidad-redes')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] sm:text-xs sm:px-3 sm:py-1.5 rounded-full font-semibold whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                    activeTopic === 'privacidad-redes'
                      ? 'bg-[#D91A2A] text-white shadow-md'
                      : 'bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white'
                  }`}
                >
                  <Globe size={16} weight="regular" />
                  <span>Redes Sociales</span>
                </button>

                {config.videovigilancia_activa !== false && (
                  <button
                    type="button"
                    onClick={() => setActiveTopic('videovigilancia')}
                    className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] sm:text-xs sm:px-3 sm:py-1.5 rounded-full font-semibold whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                      activeTopic === 'videovigilancia'
                        ? 'bg-[#D91A2A] text-white shadow-md'
                        : 'bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white'
                    }`}
                  >
                    <VideoCamera size={16} weight="regular" />
                    <span>Videovigilancia</span>
                  </button>
                )}
              </div>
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
                <div className="rounded-2xl bg-[#181818] border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5 shadow-lg">
                  <LibroReclamacionesBadge className="w-20 h-20 shrink-0" />
                  <div className="flex-1 text-center sm:text-left space-y-2">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <span className="text-2xl font-bold text-white tracking-wide">
                        LIBRO DE RECLAMACIONES
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#E2C285]/15 border border-[#E2C285]/30 text-[#E2C285] text-xs uppercase font-bold">
                        Hoja de Reclamación Virtual
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Conforme a lo establecido en el Código de Protección y Defensa del Consumidor (Ley N° 29571), el
                      D.S. N° 011-2011-PCM y la Ley N° 31435.
                    </p>

                    {/* Ficha Proveedor Solo Lectura */}
                    <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs border-t border-white/10">
                      <div className="bg-[#000000] p-2.5 rounded-xl border border-white/10">
                        <span className="text-zinc-500 block uppercase text-xs font-bold">Razón Social</span>
                        <span className="text-zinc-200 font-semibold truncate block">{razonSocial}</span>
                      </div>
                      <div className="bg-[#000000] p-2.5 rounded-xl border border-white/10">
                        <span className="text-zinc-500 block uppercase text-xs font-bold">RUC</span>
                        <span className="text-zinc-200 font-semibold truncate block">{rucValido}</span>
                      </div>
                      <div className="bg-[#000000] p-2.5 rounded-xl border border-white/10">
                        <span className="text-zinc-500 block uppercase text-xs font-bold">Establecimiento</span>
                        <span className="text-zinc-200 font-semibold truncate block">{direccionLocal}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Si ya hay constancia generada */}
                {constanciaLibro ? (
                  <div className="rounded-2xl bg-emerald-950/30 border border-emerald-500/40 p-6 space-y-5 shadow-2xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                        <CheckCircle size={24} weight="regular" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Constancia de Reclamación Registrada</h3>
                        <p className="text-xs text-emerald-300">
                          Su solicitud ha sido ingresada satisfactoriamente en nuestro sistema oficial.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-black/40 border border-white/10 text-xs">
                      <div>
                        <span className="text-zinc-400 block text-xs uppercase font-bold">Folio Oficial</span>
                        <span className="text-emerald-400 font-mono-ui text-base font-bold">{constanciaLibro.codigo}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 block text-xs uppercase font-bold">Fecha y Hora</span>
                        <span className="text-zinc-200 font-medium">
                          {new Date(constanciaLibro.creado_en).toLocaleString('es-PE')}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-400 block text-xs uppercase font-bold">Plazo Legal Máximo</span>
                        <span className="text-[#E2C285] font-semibold">
                          15 días hábiles improrrogables (Ley N° 31435)
                        </span>
                      </div>
                    </div>

                    {/* Resumen de Reclamo */}
                    <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-2 text-xs text-zinc-300">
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
                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => descargarConstanciaHtml(constanciaLibro, config)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] shadow-md cursor-pointer"
                      >
                        <DownloadSimple size={16} weight="regular" />
                        <span>Descargar Constancia (.html)</span>
                      </button>

                      <a
                        href={generarMailtoUrl(constanciaLibro, config)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                      >
                        <EnvelopeSimple size={16} weight="regular" />
                        <span>Enviar por Correo</span>
                      </a>

                      <a
                        href={getWhatsAppConstanciaUrl(constanciaLibro)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] shadow-md cursor-pointer"
                      >
                        <ChatCircleDots size={16} weight="regular" />
                        <span>WhatsApp Legal</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => copiarConstanciaTexto(constanciaLibro)}
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                      >
                        <Copy size={16} weight="regular" />
                        <span>Copiar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                      >
                        <Printer size={16} weight="regular" />
                        <span>Imprimir</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConstanciaLibro(null)}
                        className="ml-auto text-xs text-zinc-400 hover:text-white underline transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                      >
                        Registrar otra reclamación
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Formulario de Reclamación */
                  <form onSubmit={handleEnviarLibro} className="space-y-6">
                    {/* 1. Consumidor Reclamante */}
                    <div className="rounded-2xl bg-[#181818] border border-white/10 p-5 space-y-4">
                      <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
                        <span className="w-5 h-5 rounded-full bg-[#D91A2A] text-white text-xs font-bold flex items-center justify-center">
                          1
                        </span>
                        <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                          Identificación del Consumidor Reclamante
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                            Nombres y Apellidos Completos *
                          </label>
                          <input
                            type="text"
                            required
                            value={libroForm.nombres_completos}
                            onChange={(e) => setLibroForm({ ...libroForm, nombres_completos: e.target.value })}
                            placeholder="Ej. Juan Pérez Quispe"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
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
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                          >
                            <option value="DNI">DNI (Documento Nacional de Identidad)</option>
                            <option value="CE">Carné de Extranjería (CE)</option>
                            <option value="PASAPORTE">Pasaporte</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                            Número de Documento *
                          </label>
                          <input
                            type="text"
                            required
                            value={libroForm.numero_documento}
                            onChange={(e) => setLibroForm({ ...libroForm, numero_documento: e.target.value })}
                            placeholder="Número de documento"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                            Domicilio *
                          </label>
                          <input
                            type="text"
                            required
                            value={libroForm.domicilio}
                            onChange={(e) => setLibroForm({ ...libroForm, domicilio: e.target.value })}
                            placeholder="Calle, número, urbanización, distrito, ciudad"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                            Correo Electrónico *
                          </label>
                          <input
                            type="email"
                            required
                            value={libroForm.correo}
                            onChange={(e) => setLibroForm({ ...libroForm, correo: e.target.value })}
                            placeholder="tu-correo@ejemplo.com"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                            Teléfono / Celular *
                          </label>
                          <input
                            type="tel"
                            required
                            value={libroForm.telefono}
                            onChange={(e) => setLibroForm({ ...libroForm, telefono: e.target.value })}
                            placeholder="999 999 999"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                          />
                        </div>

                        {/* Checkbox Menor de Edad */}
                        <div className="sm:col-span-2 pt-1">
                          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={libroForm.es_menor_edad}
                              onChange={(e) => setLibroForm({ ...libroForm, es_menor_edad: e.target.checked })}
                              className="w-4 h-4 rounded text-[#D91A2A] focus:ring-0 bg-[#000000] border-white/20"
                            />
                            <span className="text-xs text-zinc-300 font-medium">
                              Soy menor de edad (se requiere consignar datos de padre, madre o tutor)
                            </span>
                          </label>
                        </div>

                        {libroForm.es_menor_edad && (
                          <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/10">
                            <div>
                              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                                Nombre completo de Padre/Madre/Tutor *
                              </label>
                              <input
                                type="text"
                                required
                                value={libroForm.apoderado_nombre || ''}
                                onChange={(e) => setLibroForm({ ...libroForm, apoderado_nombre: e.target.value })}
                                placeholder="Nombre del apoderado legal"
                                className="w-full px-3.5 py-2 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                                Documento de Identidad del Apoderado *
                              </label>
                              <input
                                type="text"
                                required
                                value={libroForm.apoderado_documento || ''}
                                onChange={(e) => setLibroForm({ ...libroForm, apoderado_documento: e.target.value })}
                                placeholder="DNI o CE del apoderado"
                                className="w-full px-3.5 py-2 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A]"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 2. Bien Contratado */}
                    <div className="rounded-2xl bg-[#181818] border border-white/10 p-5 space-y-4">
                      <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
                        <span className="w-5 h-5 rounded-full bg-[#D91A2A] text-white text-xs font-bold flex items-center justify-center">
                          2
                        </span>
                        <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                          Identificación del Bien Contratado
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                            Tipo de Bien *
                          </label>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setLibroForm({ ...libroForm, tipo_bien: 'PRODUCTO' })}
                              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                                libroForm.tipo_bien === 'PRODUCTO'
                                  ? 'bg-[#D91A2A] text-white shadow-md'
                                  : 'bg-[#000000] text-zinc-400 hover:text-white border border-white/10'
                              }`}
                            >
                              Producto (Makis, Alitas, etc.)
                            </button>
                            <button
                              type="button"
                              onClick={() => setLibroForm({ ...libroForm, tipo_bien: 'SERVICIO' })}
                              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                                libroForm.tipo_bien === 'SERVICIO'
                                  ? 'bg-[#D91A2A] text-white shadow-md'
                                  : 'bg-[#000000] text-zinc-400 hover:text-white border border-white/10'
                              }`}
                            >
                              Servicio (Atención, Delivery, etc.)
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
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
                            className="font-mono-ui w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                            Descripción del Producto o Servicio *
                          </label>
                          <input
                            type="text"
                            required
                            value={libroForm.descripcion_bien}
                            onChange={(e) => setLibroForm({ ...libroForm, descripcion_bien: e.target.value })}
                            placeholder="Ej. Barco 32 makis acevichados, pedido delivery WhatsApp"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* 3. Detalle de Reclamación y Pedido */}
                    <div className="rounded-2xl bg-[#181818] border border-white/10 p-5 space-y-4">
                      <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
                        <span className="w-5 h-5 rounded-full bg-[#D91A2A] text-white text-xs font-bold flex items-center justify-center">
                          3
                        </span>
                        <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                          Detalle de la Reclamación y Pedido del Consumidor
                        </h4>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                            Tipo de Reclamación *
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label
                              onClick={() => setLibroForm({ ...libroForm, tipo_reclamacion: 'RECLAMO' })}
                              className={`p-3 rounded-xl border flex flex-col gap-1 cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                libroForm.tipo_reclamacion === 'RECLAMO'
                                  ? 'bg-[#D91A2A]/15 border-[#D91A2A] text-white'
                                  : 'bg-[#000000] border-white/10 text-zinc-400 hover:border-white/20'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name="tipo_rec"
                                  checked={libroForm.tipo_reclamacion === 'RECLAMO'}
                                  onChange={() => setLibroForm({ ...libroForm, tipo_reclamacion: 'RECLAMO' })}
                                  className="text-[#D91A2A] focus:ring-0"
                                />
                                <span className="font-bold text-xs uppercase text-white">RECLAMO</span>
                              </div>
                              <span className="text-xs text-zinc-400 pl-5">
                                Disconformidad relacionada a los productos o servicios contratados.
                              </span>
                            </label>

                            <label
                              onClick={() => setLibroForm({ ...libroForm, tipo_reclamacion: 'QUEJA' })}
                              className={`p-3 rounded-xl border flex flex-col gap-1 cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                libroForm.tipo_reclamacion === 'QUEJA'
                                  ? 'bg-[#D91A2A]/15 border-[#D91A2A] text-white'
                                  : 'bg-[#000000] border-white/10 text-zinc-400 hover:border-white/20'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name="tipo_rec"
                                  checked={libroForm.tipo_reclamacion === 'QUEJA'}
                                  onChange={() => setLibroForm({ ...libroForm, tipo_reclamacion: 'QUEJA' })}
                                  className="text-[#D91A2A] focus:ring-0"
                                />
                                <span className="font-bold text-xs uppercase text-white">QUEJA</span>
                              </div>
                              <span className="text-xs text-zinc-400 pl-5">
                                Malestar o descontento respecto a la atención al público brindada.
                              </span>
                            </label>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                            Detalle de los Hechos *
                          </label>
                          <textarea
                            required
                            rows={3}
                            value={libroForm.detalle}
                            onChange={(e) => setLibroForm({ ...libroForm, detalle: e.target.value })}
                            placeholder="Describa con la mayor claridad y detalle posible lo sucedido..."
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A] resize-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                            Pedido Concreto del Consumidor *
                          </label>
                          <textarea
                            required
                            rows={2}
                            value={libroForm.pedido_consumidor}
                            onChange={(e) => setLibroForm({ ...libroForm, pedido_consumidor: e.target.value })}
                            placeholder="¿Qué solicita de manera específica como solución o atención?"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A] resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Aviso Legal INDECOPI */}
                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200/90 leading-relaxed space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-amber-300">
                        <Info size={16} weight="regular" />
                        <span>Plazo y Disposiciones Legales INDECOPI (Ley N° 31435)</span>
                      </div>
                      <p>
                        • La respuesta a la presente queja o reclamo será brindada en un plazo no mayor a{' '}
                        <strong>quince (15) días hábiles improrrogables</strong>, remitida al correo electrónico
                        declarado.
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
                        className="w-full sm:w-auto px-7 py-3 rounded-full bg-[#D91A2A] hover:bg-[#B91C1C] text-white font-bold text-xs uppercase tracking-wider shadow-lg transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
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
                <div className="rounded-2xl bg-[#1F1F1F] border border-white/10 p-5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <FileText size={20} weight="regular" className="text-[#E2C285] shrink-0" />
                    <h3 className="text-lg sm:text-xl font-bold text-white">
                      Términos y Condiciones de Pedido
                    </h3>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Condiciones aplicables a los pedidos realizados a través de la Carta Online de{' '}
                    <strong className="text-zinc-200">{razonSocial}</strong>.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#1F1F1F] border border-white/10 p-5 sm:p-6 space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-white font-semibold text-sm">
                      1. Confirmación del pedido
                    </h4>
                    <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                      Enviar tu pedido por WhatsApp inicia la coordinación con caja. La preparación en cocina comienza una vez confirmado por nuestro equipo y verificada la disponibilidad de insumos.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5 space-y-1">
                    <h4 className="text-white font-semibold text-sm">
                      2. Precios y tiempos estimados
                    </h4>
                    <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                      Los precios están expresados en soles (S/) según la carta vigente. El tiempo estimado de atención ({config.tiempo_entrega_texto || '25 a 35 min'}) es referencial y puede variar según la demanda de cocina.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5 space-y-1">
                    <h4 className="text-white font-semibold text-sm">
                      3. Delivery y ubicación
                    </h4>
                    <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                      La tarifa local aplica dentro de nuestra cobertura en Salaverry según el punto marcado en el mapa. Fuera de cobertura, el envío se coordina vía InDrive (costo asumido por el cliente). El cliente es responsable de ingresar una dirección y referencia exactas.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5 space-y-1">
                    <h4 className="text-white font-semibold text-sm">
                      4. Cambios, anulaciones y alergias
                    </h4>
                    <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                      Cada plato se prepara al momento; una vez confirmada la elaboración no aplican cancelaciones ni cambios. Si tienes alergia a algún ingrediente (mariscos, ajonjolí, lácteos, gluten, picante u otros), indícalo expresamente en &ldquo;Notas para cocina&rdquo; antes de enviar tu pedido.
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3.5 space-y-1">
                    <h4 className="text-white font-semibold text-sm">
                      5. Medios de pago y privacidad
                    </h4>
                    <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                      Aceptamos Yape, tarjeta y efectivo (pagos con tarjeta pueden estar sujetos al recargo vigente en local). Tus datos de contacto y dirección se utilizan únicamente para gestionar tu pedido conforme a nuestra{' '}
                      <button
                        type="button"
                        onClick={() => setActiveTopic('privacidad-web')}
                        className="text-[#E2C285] underline underline-offset-2 hover:text-white cursor-pointer font-medium"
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
                    className="w-full sm:w-auto min-h-11 px-7 py-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs uppercase tracking-wider transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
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
              <div className="space-y-6 text-xs text-zinc-300 leading-relaxed">
                <div className="rounded-2xl bg-[#181818] border border-white/10 p-5 space-y-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={20} weight="regular" className="text-[#E2C285]" />
                    <h3 className="text-xl font-bold text-white">
                      Política de Privacidad del Sitio Web
                    </h3>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Conforme a la Ley N° 29733 (Ley de Protección de Datos Personales) y su Reglamento aprobado por
                    Decreto Supremo N° 003-2013-JUS.
                  </p>
                </div>

                <div className="space-y-4 rounded-2xl bg-[#181818] border border-white/10 p-6">
                  <div>
                    <h4 className="text-white font-bold text-sm mb-1">1. Responsable del Tratamiento de Datos</h4>
                    <p>
                      El responsable del tratamiento de los datos personales recopilados a través de este sitio web es{' '}
                      <strong className="text-white">{razonSocial}</strong>, con RUC <strong className="text-white">{rucValido}</strong>, con domicilio en{' '}
                      <strong className="text-white">{direccionLocal}</strong>, y correo legal de contacto{' '}
                      <a href={`mailto:${correoLegal}`} className="text-[#E2C285] hover:underline">
                        {correoLegal}
                      </a>.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-white font-bold text-sm mb-1">2. Finalidad del Tratamiento</h4>
                    <p>
                      Los datos personales que usted nos proporciona libremente al armar su pedido (nombre, teléfono,
                      dirección de entrega y detalles de consumo) son utilizados exclusivamente para:
                    </p>
                    <ul className="list-disc pl-5 mt-1 space-y-1 text-zinc-400">
                      <li>Procesar, preparar y coordinar la entrega de su pedido por WhatsApp y en mesa.</li>
                      <li>Contactarlo ante dudas operativas sobre su dirección o métodos de pago aceptados (Solo Yape / Tarjeta / Efectivo).</li>
                      <li>Atender quejas, reclamos o solicitudes en el Libro de Reclamaciones conforme a ley.</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-white font-bold text-sm mb-1">3. Carrito Local y Privacidad sin Fricción</h4>
                    <p>
                      Este sitio web utiliza el almacenamiento local de su navegador (<code className="text-[#E2C285]">localStorage</code>) para guardar
                      temporalmente los productos de su pedido mientras navega por la carta online. No utilizamos cookies de rastreo publicitario invasivas
                      ni vendemos sus datos a terceros.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-white font-bold text-sm mb-1">4. Medidas de Seguridad</h4>
                    <p>
                      Aplicamos medidas técnicas, organizativas y legales adecuadas para salvaguardar la confidencialidad, integridad y disponibilidad
                      de sus datos, evitando accesos no autorizados, pérdidas o adulteraciones.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-white font-bold text-sm mb-1">5. Ejercicio de Derechos ARCO</h4>
                    <p>
                      Usted puede ejercer en cualquier momento sus derechos de Acceso, Rectificación, Cancelación y Oposición a través de la pestaña{' '}
                      <button
                        type="button"
                        onClick={() => setActiveTopic('derechos-arco')}
                        className="text-[#D91A2A] hover:underline font-semibold cursor-pointer"
                      >
                        Derechos ARCO
                      </button>{' '}
                      de esta misma plataforma o enviando una solicitud a{' '}
                      <a href={`mailto:${correoLegal}`} className="text-[#E2C285] hover:underline">
                        {correoLegal}
                      </a>.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────── */}
            {/* 3. DERECHOS ARCO                                         */}
            {/* ──────────────────────────────────────────────────────── */}
            {activeTopic === 'derechos-arco' && (
              <div className="space-y-6">
                <div className="rounded-2xl bg-[#181818] border border-white/10 p-5 space-y-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={20} weight="regular" className="text-[#E2C285]" />
                    <h3 className="text-xl font-bold text-white">
                      Ejercicio de Derechos ARCO (Ley N° 29733)
                    </h3>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Usted tiene derecho a ejercer el control sobre sus datos personales mediante los cuatro derechos fundamentales
                    establecidos por la normativa peruana de Protección de Datos Personales:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2">
                    <div className="bg-[#000000] p-3 rounded-xl border border-white/10 space-y-1">
                      <span className="text-[#E2C285] font-bold text-xs block">ACCESO (8 días)</span>
                      <p className="text-xs text-zinc-400">Conocer qué datos personales suyos tratamos y su origen.</p>
                    </div>
                    <div className="bg-[#000000] p-3 rounded-xl border border-white/10 space-y-1">
                      <span className="text-[#E2C285] font-bold text-xs block">RECTIFICACIÓN (20 días)</span>
                      <p className="text-xs text-zinc-400">Actualizar, modificar o completar datos inexactos o erróneos.</p>
                    </div>
                    <div className="bg-[#000000] p-3 rounded-xl border border-white/10 space-y-1">
                      <span className="text-[#E2C285] font-bold text-xs block">CANCELACIÓN (10 días)</span>
                      <p className="text-xs text-zinc-400">Suprimir o eliminar sus datos cuando hayan cumplido su fin.</p>
                    </div>
                    <div className="bg-[#000000] p-3 rounded-xl border border-white/10 space-y-1">
                      <span className="text-[#E2C285] font-bold text-xs block">OPOSICIÓN (10 días)</span>
                      <p className="text-xs text-zinc-400">Oponerse al tratamiento por motivos fundados y legítimos.</p>
                    </div>
                  </div>
                </div>

                {constanciaArco ? (
                  <div className="rounded-2xl bg-emerald-950/30 border border-emerald-500/40 p-6 space-y-5 shadow-2xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                        <CheckCircle size={24} weight="regular" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Solicitud ARCO Registrada con Éxito</h3>
                        <p className="text-xs text-emerald-300">
                          Su requerimiento de protección de datos ha sido registrado en el banco institucional.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-black/40 border border-white/10 text-xs">
                      <div>
                        <span className="text-zinc-400 block text-xs uppercase font-bold">Folio ARCO</span>
                        <span className="text-emerald-400 font-mono-ui text-base font-bold">{constanciaArco.codigo}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 block text-xs uppercase font-bold">Derecho Solicitado</span>
                        <span className="text-[#E2C285] font-bold">{constanciaArco.tipo_reclamacion}</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 block text-xs uppercase font-bold">Canal de Seguimiento</span>
                        <span className="text-zinc-200 truncate block">{correoLegal}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => descargarConstanciaHtml(constanciaArco, config)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] shadow-md cursor-pointer"
                      >
                        <DownloadSimple size={16} weight="regular" />
                        <span>Descargar Constancia (.html)</span>
                      </button>

                      <a
                        href={generarMailtoUrl(constanciaArco, config)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                      >
                        <EnvelopeSimple size={16} weight="regular" />
                        <span>Enviar por Correo</span>
                      </a>

                      <a
                        href={getWhatsAppConstanciaUrl(constanciaArco)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] shadow-md cursor-pointer"
                      >
                        <ChatCircleDots size={16} weight="regular" />
                        <span>WhatsApp Legal</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => copiarConstanciaTexto(constanciaArco)}
                        className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                      >
                        <Copy size={16} weight="regular" />
                        <span>Copiar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                      >
                        <Printer size={16} weight="regular" />
                        <span>Imprimir</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConstanciaArco(null)}
                        className="ml-auto text-xs text-zinc-400 hover:text-white underline transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                      >
                        Registrar otra solicitud ARCO
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleEnviarArco} className="rounded-2xl bg-[#181818] border border-white/10 p-5 space-y-4">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-white border-b border-white/10 pb-2">
                      Formulario Virtual de Ejercicio de Derechos ARCO
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                          Derecho que desea ejercer *
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(['ACCESO', 'RECTIFICACION', 'CANCELACION', 'OPOSICION'] as const).map((tipo) => (
                            <button
                              key={tipo}
                              type="button"
                              onClick={() => setArcoForm({ ...arcoForm, tipo_reclamacion: tipo })}
                              className={`py-2 px-2 rounded-xl text-xs font-bold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                                arcoForm.tipo_reclamacion === tipo
                                  ? 'bg-[#D91A2A] text-white shadow-md'
                                  : 'bg-[#000000] text-zinc-400 hover:text-white border border-white/10'
                              }`}
                            >
                              {tipo}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                          Nombres y Apellidos del Titular *
                        </label>
                        <input
                          type="text"
                          required
                          value={arcoForm.nombres_completos}
                          onChange={(e) => setArcoForm({ ...arcoForm, nombres_completos: e.target.value })}
                          placeholder="Nombre completo"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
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
                            className="w-24 px-2 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none"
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
                            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                          Correo Electrónico de Notificación *
                        </label>
                        <input
                          type="email"
                          required
                          value={arcoForm.correo}
                          onChange={(e) => setArcoForm({ ...arcoForm, correo: e.target.value })}
                          placeholder="tu-correo@ejemplo.com"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                          Teléfono de Contacto *
                        </label>
                        <input
                          type="tel"
                          required
                          value={arcoForm.telefono}
                          onChange={(e) => setArcoForm({ ...arcoForm, telefono: e.target.value })}
                          placeholder="999 999 999"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                          Domicilio *
                        </label>
                        <input
                          type="text"
                          required
                          value={arcoForm.domicilio}
                          onChange={(e) => setArcoForm({ ...arcoForm, domicilio: e.target.value })}
                          placeholder="Dirección para efectos de notificación"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A]"
                        />
                      </div>

                      {/* Checkbox Representante Legal */}
                      <div className="sm:col-span-2 pt-1">
                        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={arcoForm.es_representante_legal}
                            onChange={(e) =>
                              setArcoForm({ ...arcoForm, es_representante_legal: e.target.checked })
                            }
                            className="w-4 h-4 rounded text-[#D91A2A] focus:ring-0 bg-[#000000] border-white/20"
                          />
                          <span className="text-xs text-zinc-300 font-medium">
                            ¿Actúa mediante representante legal o apoderado debidamente acreditado?
                          </span>
                        </label>
                      </div>

                      {arcoForm.es_representante_legal && (
                        <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/10">
                          <div>
                            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                              Nombre Completo del Representante *
                            </label>
                            <input
                              type="text"
                              required
                              value={arcoForm.apoderado_nombre || ''}
                              onChange={(e) => setArcoForm({ ...arcoForm, apoderado_nombre: e.target.value })}
                              placeholder="Nombre del apoderado"
                              className="w-full px-3.5 py-2 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                              Documento del Representante *
                            </label>
                            <input
                              type="text"
                              required
                              value={arcoForm.apoderado_documento || ''}
                              onChange={(e) => setArcoForm({ ...arcoForm, apoderado_documento: e.target.value })}
                              placeholder="DNI o poder"
                              className="w-full px-3.5 py-2 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none"
                            />
                          </div>
                        </div>
                      )}

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                          Detalle de los Datos y Motivos de la Solicitud *
                        </label>
                        <textarea
                          required
                          rows={3}
                          value={arcoForm.detalle}
                          onChange={(e) => setArcoForm({ ...arcoForm, detalle: e.target.value })}
                          placeholder="Indique claramente los datos personales objeto de la solicitud y las razones que motivan su ejercicio..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A] resize-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                          Petición Concreta *
                        </label>
                        <textarea
                          required
                          rows={2}
                          value={arcoForm.pedido_consumidor}
                          onChange={(e) => setArcoForm({ ...arcoForm, pedido_consumidor: e.target.value })}
                          placeholder="¿Qué acción específica requiere que realice el responsable del banco de datos?"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#000000] border border-white/10 text-white text-xs outline-none focus:border-[#D91A2A] resize-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={submittingArco}
                        className="w-full sm:w-auto px-7 py-3 rounded-full bg-[#D91A2A] hover:bg-[#B91C1C] text-white font-bold text-xs uppercase tracking-wider shadow-lg transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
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
              <div className="space-y-6 text-xs text-zinc-300 leading-relaxed">
                <div className="rounded-2xl bg-[#181818] border border-white/10 p-5 space-y-2">
                  <div className="flex items-center gap-2">
                    <Globe size={20} weight="regular" className="text-[#E2C285]" />
                    <h3 className="text-xl font-bold text-white">
                      Política de Privacidad en Redes Sociales Oficiales
                    </h3>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Directrices de transparencia y protección de datos para nuestros perfiles y comunidades digitales oficiales.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#181818] border border-white/10 p-6 space-y-5">
                  <div>
                    <h4 className="text-white font-bold text-sm mb-2">Canales Oficiales y Verificados de Umashi Makibar</h4>
                    <p className="mb-3 text-zinc-400">
                      Únicamente reconocemos como oficiales las siguientes plataformas en Salaverry, Perú:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <a
                        href="https://www.facebook.com/share/1NpZXErynj/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-xl bg-[#000000] hover:bg-[#1F1F1F] border border-white/10 hover:border-white/20 flex items-center gap-3 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <span className="text-white font-bold text-xs block group-hover:text-[#1877F2] transition-colors">
                            Facebook
                          </span>
                          <span className="text-xs text-zinc-500 truncate block">Umashi Makibar</span>
                        </div>
                      </a>

                      <a
                        href="https://www.instagram.com/umashi.makibar?psln=MTJpNHgwN2QzMGx6ZA=="
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-xl bg-[#000000] hover:bg-[#1F1F1F] border border-white/10 hover:border-white/20 flex items-center gap-3 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#E1306C]/10 text-[#E1306C] flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <span className="text-white font-bold text-xs block group-hover:text-[#E1306C] transition-colors">
                            Instagram
                          </span>
                          <span className="text-xs text-zinc-500 truncate block">@umashi.makibar</span>
                        </div>
                      </a>

                      <a
                        href="https://www.tiktok.com/@umashi.makibar?_r=1&_t=ZS-9BNWWK1KAnH"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-xl bg-[#000000] hover:bg-[#1F1F1F] border border-white/10 hover:border-white/20 flex items-center gap-3 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <span className="text-white font-bold text-xs block group-hover:text-white transition-colors">
                            TikTok
                          </span>
                          <span className="text-xs text-zinc-500 truncate block">@umashi.makibar</span>
                        </div>
                      </a>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/20 space-y-1 text-red-200">
                    <strong className="text-white flex items-center gap-1.5 text-xs">
                      <WarningCircle size={16} weight="regular" className="text-[#D91A2A]" />
                      Aviso de Ciberseguridad a nuestros Clientes
                    </strong>
                    <p className="text-xs leading-relaxed">
                      Umashi Makibar <strong>NUNCA</strong> solicitará claves bancarias, contraseñas, números de tarjeta o transferencias
                      a cuentas de terceros a través de mensajes directos en redes sociales. Nuestros medios de pago válidos son coordinados
                      únicamente a través de nuestra Carta Online y nuestro número oficial de WhatsApp.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-white font-bold text-sm mb-1">Alcance de Comentarios y Mensajes</h4>
                    <p>
                      Al interactuar con nuestros perfiles oficiales comentando publicaciones, etiquetándonos o enviando mensajes, usted
                      acepta las políticas de privacidad de la respectiva plataforma social (Meta Platforms / TikTok Pte. Ltd.) y reconoce
                      que sus comentarios públicos son visibles para la comunidad.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────── */}
            {/* 5. POLÍTICA DE VIDEOVIGILANCIA                           */}
            {/* ──────────────────────────────────────────────────────── */}
            {activeTopic === 'videovigilancia' && (
              <div className="space-y-6 text-xs text-zinc-300 leading-relaxed">
                <div className="rounded-2xl bg-[#181818] border border-white/10 p-5 space-y-2">
                  <div className="flex items-center gap-2">
                    <VideoCamera size={20} weight="regular" className="text-[#E2C285]" />
                    <h3 className="text-xl font-bold text-white">
                      Política de Seguridad y Videovigilancia en Local
                    </h3>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Conforme a la Ley N° 29733 y la Directiva N° 01-2020-JUS/DGTAIPD (Tratamiento de Datos Personales mediante Sistemas de Videovigilancia).
                  </p>
                </div>

                <div className="rounded-2xl bg-[#181818] border border-white/10 p-6 space-y-4">
                  <div>
                    <h4 className="text-white font-bold text-sm mb-1">1. Ubicación y Finalidad del Sistema</h4>
                    <p>
                      Nuestro establecimiento ubicado en <strong className="text-white">{direccionLocal}</strong> cuenta con un sistema de cámaras de videovigilancia
                      con el objetivo exclusivo de resguardar la seguridad e integridad física de nuestros clientes, colaboradores, instalaciones
                      y patrimonio del local.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-white font-bold text-sm mb-1">2. Banco de Datos de Videovigilancia</h4>
                    <p>
                      Las imágenes y grabaciones captadas forman parte del Banco de Datos Personales denominado{' '}
                      <strong className="text-white">"Videovigilancia"</strong>, administrado bajo estrictos protocolos de confidencialidad y acceso restringido.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-white font-bold text-sm mb-1">3. Plazo de Conservación de Grabaciones</h4>
                    <p>
                      De acuerdo con la directiva nacional, las grabaciones se almacenan por un período máximo de{' '}
                      <strong className="text-emerald-400 font-bold">{videovigilanciaDias} días calendario</strong>,
                      transcurridos los cuales se procede a su eliminación o sobreescritura automática y segura, salvo que medie orden judicial o
                      requerimiento formal de la Policía Nacional del Perú o el Ministerio Público.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-white font-bold text-sm mb-1">4. Ejercicio de Derechos sobre Grabaciones</h4>
                    <p>
                      Cualquier titular que considere que su imagen ha sido captada puede solicitar el acceso o cancelación enviando un correo a{' '}
                      <a href={`mailto:${correoLegal}`} className="text-[#E2C285] hover:underline">
                        {correoLegal}
                      </a>{' '}
                      adjuntando copia de su documento de identidad y precisando con exactitud la fecha, hora aproximada e indumentaria para individualizar
                      la imagen sin vulnerar los derechos de terceros.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── FOOTER DEL MODAL ── */}
          <div className="px-5 sm:px-7 py-3 border-t border-white/10 bg-[#181818] flex items-center justify-between text-xs text-zinc-400 shrink-0">
            <span>
              {razonSocial} · RUC: {rucValido}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white font-semibold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer border border-white/10"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
