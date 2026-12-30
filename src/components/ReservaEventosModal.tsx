import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import {
  CalendarBlank,
  ChatCircleDots,
  Check,
  Copy,
  ForkKnife,
  Minus,
  Plus,
  Sailboat,
  ShoppingBag,
  Trash,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import type { ConfiguracionWeb } from '../types/landing';
import { useSubmitCooldown } from '../hooks/useActionLock';
import { encodeUmashiOrderCode, type UmashiCartItemInput } from '../utils/umashiOrderCode';
import { registerShortWebOrder } from '../services/publicApi';
import type { WebCartItem } from './cartaTypes';
import { getFixedOptions } from './cartaUtils';

export type TipoReserva = 'MESA' | 'EVENTO';

export interface ReservaDraft {
  tipo: TipoReserva;
  nombre: string;
  telefono: string;
  fecha: string;
  hora: string;
  personas: string;
  ocasion: string;
  notas: string;
}

export interface ReservaEventosModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: ConfiguracionWeb;
  cart: WebCartItem[];
  cartSubtotal: number;
  draft: ReservaDraft;
  onChangeDraft: (next: ReservaDraft) => void;
  onChooseFromMenu: () => void;
  onUpdateItemQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onReservationSent?: () => void;
}

function getTodayLima(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Lima',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().split('T')[0];
  }
}

export function createDefaultReservaDraft(): ReservaDraft {
  return {
    tipo: 'MESA',
    nombre: '',
    telefono: '',
    fecha: getTodayLima(),
    hora: '20:00',
    personas: '4',
    ocasion: 'Cena casual',
    notas: '',
  };
}

function normalizeReservaPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('51')) {
    return digits.slice(2);
  }
  return digits;
}

export function buildReservaPosTitle(draft: ReservaDraft): string {
  const ocasion = draft.ocasion.trim() || 'Reserva';
  const hora = draft.hora.trim() || '20:00';
  const personasTrim = draft.personas.trim() || '4';
  const personasTexto = personasTrim === '1' ? '1 persona' : `${personasTrim} personas`;
  const telefonoLimpio = normalizeReservaPhone(draft.telefono);
  const nombreLimpio = draft.nombre.trim().replace(/\s+/g, ' ');
  return `Reserva (${ocasion}): ${hora} - ${personasTexto} - ${telefonoLimpio}, ${nombreLimpio}`;
}

function mapCartItemToOrderInput(item: WebCartItem): UmashiCartItemInput {
  const combinedCounts: Record<number, number> = {};

  if (item.seleccionesPorGrupo && Object.keys(item.seleccionesPorGrupo).length > 0) {
    Object.values(item.seleccionesPorGrupo).forEach((groupMap) => {
      Object.entries(groupMap).forEach(([sidStr, count]) => {
        const sid = Number(sidStr);
        if (sid > 0 && count > 0) {
          combinedCounts[sid] = (combinedCounts[sid] || 0) + count;
        }
      });
    });
  } else if (item.saboresCounts) {
    Object.entries(item.saboresCounts).forEach(([sidStr, count]) => {
      const sid = Number(sidStr);
      if (sid > 0 && count > 0) {
        combinedCounts[sid] = (combinedCounts[sid] || 0) + count;
      }
    });
  }

  return {
    producto_id: Number(item.producto.id),
    cantidad: item.cantidad,
    sabores_counts: combinedCounts,
    observacion: item.observacion,
  };
}

function buildReservaMessageText(params: {
  draft: ReservaDraft;
  cart: WebCartItem[];
  cartSubtotal: number;
  finalCode: string;
}): string {
  const { draft, cart, cartSubtotal, finalCode } = params;
  const phoneClean = normalizeReservaPhone(draft.telefono) || draft.telefono.trim() || 'No especificado';
  const numPersonas = draft.personas === '15+' ? '15 o más' : draft.personas;
  const tipoLabel = draft.tipo === 'MESA' ? 'Reserva de Mesa' : 'Evento / Barco Grupal';

  const lines: string[] = [
    `*SOLICITUD DE ${tipoLabel.toUpperCase()} - UMASHI MAKIBAR* 🍣✨`,
    `----------------------------------`,
    `*Código Rápido:* \`${finalCode}\``,
    `*Tipo:* ${tipoLabel}`,
    `*A nombre de:* ${draft.nombre.trim()}`,
    `*Celular / WhatsApp:* ${phoneClean}`,
    `*Fecha:* ${draft.fecha}`,
    `*Hora estimada:* ${draft.hora}`,
    `*Cantidad de personas:* ${numPersonas}`,
    `*Ocasión:* ${draft.ocasion}`,
    `----------------------------------`,
    `*Platos seleccionados:*`,
  ];

  cart.forEach((item) => {
    const flavorSpecs = (item.saboresDetalle || []).map((s) =>
      s.count > 1 ? `${s.count}x ${s.nombre}` : s.nombre
    );
    const fixedList =
      item.incluidosFijos && item.incluidosFijos.length > 0
        ? item.incluidosFijos
        : getFixedOptions(item.producto);
    const fixedText = fixedList.length > 0 ? `Incluye: ${fixedList.join(' + ')}` : '';
    const specSections = [flavorSpecs.join(', '), fixedText].filter(Boolean);
    const specsStr = specSections.length > 0 ? ` (${specSections.join(' · ')})` : '';
    lines.push(`• ${item.cantidad}x ${item.producto.nombre}${specsStr}`);
    if (item.observacion?.trim()) {
      lines.push(`  Nota: ${item.observacion.trim()}`);
    }
  });

  lines.push(`*Total estimado:* S/ ${cartSubtotal.toFixed(2)}`);

  if (draft.notas.trim()) {
    lines.push(`----------------------------------`);
    lines.push(`*Notas especiales:* ${draft.notas.trim()}`);
  }

  lines.push(`----------------------------------`);
  lines.push(
    `_Hola Umashi Makibar, me gustaría confirmar disponibilidad para esta reserva en Salaverry._`
  );

  return lines.join('\n');
}

function buildOrderCodePayload(
  cartSnapshot: WebCartItem[],
  draftSnapshot: ReservaDraft
): { posTitle: string; longCode: string } {
  const posTitle = buildReservaPosTitle(draftSnapshot);
  const notasParts = [
    draftSnapshot.fecha.trim() ? `Fecha reserva: ${draftSnapshot.fecha.trim()}` : '',
    draftSnapshot.notas.trim(),
  ].filter(Boolean);
  const notasCocina = notasParts.join(' · ');
  const cartInputs = cartSnapshot.map(mapCartItemToOrderInput);
  const longCode = encodeUmashiOrderCode(cartInputs, notasCocina, {
    tipoServicio: 'LOCAL',
    detalleServicio: posTitle,
  });
  return { posTitle, longCode };
}

export const ReservaEventosModal: React.FC<ReservaEventosModalProps> = ({
  isOpen,
  onClose,
  config,
  cart,
  cartSubtotal,
  draft,
  onChangeDraft,
  onChooseFromMenu,
  onUpdateItemQty,
  onRemoveItem,
  onReservationSent,
}) => {
  const [formError, setFormError] = useState('');
  const [copied, setCopied] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const { isLocked: isSendingReserva, trigger: triggerReserva } = useSubmitCooldown(1500);

  const formErrorRef = useRef<HTMLDivElement>(null);
  const platosSectionRef = useRef<HTMLDivElement>(null);
  const nombreInputRef = useRef<HTMLInputElement>(null);
  const telefonoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (cart.length > 0 && formError.includes('Selecciona al menos un plato')) {
      setFormError('');
    }
  }, [cart.length, formError]);

  if (!isOpen) return null;

  const horasPills = ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'];
  const personasPills = ['2', '4', '6', '10', '15+'];
  const ocasionesChips = ['Cena casual', 'Cumpleaños', 'Aniversario', 'Reunión / Empresa', 'Otro'];

  const updateField = <K extends keyof ReservaDraft>(field: K, value: ReservaDraft[K]) => {
    onChangeDraft({ ...draft, [field]: value });
    if (formError) setFormError('');
  };

  const validateForm = (): boolean => {
    if (draft.nombre.trim().length < 2) {
      setFormError('Por favor ingresa tu nombre completo.');
      nombreInputRef.current?.focus();
      window.requestAnimationFrame(() => {
        formErrorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      return false;
    }

    if (normalizeReservaPhone(draft.telefono).length !== 9) {
      setFormError('Ingresa un celular válido de 9 dígitos (ej. 987 654 321).');
      telefonoInputRef.current?.focus();
      window.requestAnimationFrame(() => {
        formErrorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      return false;
    }

    const num = parseInt(draft.personas, 10);
    if (draft.personas !== '15+' && (isNaN(num) || num < 1)) {
      setFormError('Indica una cantidad válida de personas.');
      window.requestAnimationFrame(() => {
        formErrorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      return false;
    }

    if (cart.length === 0) {
      setFormError('Selecciona al menos un plato de la carta para poder enviar tu reserva.');
      platosSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }

    setFormError('');
    return true;
  };

  const handleCopyMessage = async () => {
    if (isCopying) return;
    if (!validateForm()) return;

    setIsCopying(true);
    try {
      const cartSnapshot = structuredClone(cart);
      const draftSnapshot: ReservaDraft = { ...draft };
      const subtotalSnapshot = cartSubtotal;
      const { posTitle, longCode } = buildOrderCodePayload(cartSnapshot, draftSnapshot);

      const shortResult = await registerShortWebOrder(
        {
          codigo_largo: longCode,
          tipo_servicio: 'LOCAL',
          detalle_servicio: posTitle,
          total_estimado: subtotalSnapshot,
        },
        1500
      );
      const finalCode = shortResult?.codigo || longCode;
      const msg = buildReservaMessageText({
        draft: draftSnapshot,
        cart: cartSnapshot,
        cartSubtotal: subtotalSnapshot,
        finalCode,
      });

      await navigator.clipboard.writeText(msg);
      setCopied(true);
      toast.success('Mensaje de reserva copiado al portapapeles');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.success('Mensaje listo');
    } finally {
      setIsCopying(false);
    }
  };

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    triggerReserva(() => {
      if (!validateForm()) return false;

      const rawPhone = (config.whatsapp_numero || '51917001876').replace(/\D/g, '');
      const phone = rawPhone.startsWith('51') ? rawPhone : `51${rawPhone}`;

      const cartSnapshot = structuredClone(cart);
      const draftSnapshot: ReservaDraft = { ...draft };
      const subtotalSnapshot = cartSubtotal;
      const { posTitle, longCode } = buildOrderCodePayload(cartSnapshot, draftSnapshot);

      const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      const waWindow = !isMobileDevice ? window.open('', '_blank') : null;
      if (waWindow) {
        try {
          waWindow.document.title = 'Abriendo WhatsApp · Umashi Makibar';
          waWindow.document.body.innerHTML =
            '<div style="font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#111111;color:#F4EFE6;text-align:center;padding:24px;"><div><p style="font-size:16px;font-weight:600;margin:0 0 6px;">Preparando tu reserva...</p><p style="font-size:13px;color:#A8A29E;margin:0;">Redirigiendo a WhatsApp en un instante.</p></div></div>';
          waWindow.opener = null;
        } catch {
          // ignore popup document write errors
        }
      }

      void (async () => {
        const shortResult = await registerShortWebOrder(
          {
            codigo_largo: longCode,
            tipo_servicio: 'LOCAL',
            detalle_servicio: posTitle,
            total_estimado: subtotalSnapshot,
          },
          1500
        );
        const finalCode = shortResult?.codigo || longCode;
        const msg = buildReservaMessageText({
          draft: draftSnapshot,
          cart: cartSnapshot,
          cartSubtotal: subtotalSnapshot,
          finalCode,
        });
        const whatsappUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(
          msg
        )}`;

        if (waWindow && !waWindow.closed) {
          try {
            waWindow.opener = null;
          } catch {
            // ignore opener clear errors
          }
          waWindow.location.href = whatsappUrl;
        } else {
          window.location.href = whatsappUrl;
        }

        onReservationSent?.();
      })();
    });
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#0D0D0D]/85 backdrop-blur-md z-[60] nikkei-backdrop-enter"
      />
      <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center p-0 md:p-4 pointer-events-none">
        <section
          role="dialog"
          aria-modal="true"
          aria-label="Reservas y Eventos Umashi"
          className="pointer-events-auto nikkei-modal-enter w-full max-w-xl flex flex-col max-h-[92vh] md:max-h-[88vh] bg-[#161616] rounded-t-2xl md:rounded-2xl shadow-[0_-8px_36px_rgba(0,0,0,0.9)] overflow-hidden border border-white/10"
        >
          {/* Header */}
          <header className="px-5 sm:px-6 pt-4 pb-3.5 bg-[#161616] border-b border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#0D0D0D] border border-white/15 flex items-center justify-center text-[#E51B1B] shadow-inner">
                <CalendarBlank size={20} weight="regular" />
              </div>
              <div className="flex flex-col">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4EFE6] leading-none">
                  Reservas &amp; Eventos
                </h2>
                <span className="text-xs text-zinc-400 tracking-wider uppercase font-medium mt-1">
                  Umashi Makibar · Salaverry
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar modal"
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer border border-white/10"
            >
              <X size={18} weight="regular" />
            </button>
          </header>

          {/* Formulario */}
          <form
            onSubmit={handleSendWhatsApp}
            noValidate
            className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 custom-scrollbar text-left"
          >
            {/* Selector de Tipo: MESA vs EVENTO */}
            <div className="grid grid-cols-2 gap-2 bg-[#0D0D0D] p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => updateField('tipo', 'MESA')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                  draft.tipo === 'MESA'
                    ? 'bg-[#E51B1B] text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <ForkKnife size={16} weight="regular" />
                <span>Reserva de Mesa</span>
              </button>
              <button
                type="button"
                onClick={() => updateField('tipo', 'EVENTO')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                  draft.tipo === 'EVENTO'
                    ? 'bg-[#E51B1B] text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Sailboat size={16} weight="regular" />
                <span>Evento o Barco Grupal</span>
              </button>
            </div>

            {/* Error banner si aplica */}
            {formError && (
              <div
                ref={formErrorRef}
                role="alert"
                className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2"
              >
                <WarningCircle size={16} weight="regular" className="shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Nombre y Teléfono */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                  Nombre y Apellido <span className="text-[#E51B1B]">*</span>
                </label>
                <input
                  ref={nombreInputRef}
                  type="text"
                  required
                  value={draft.nombre}
                  onChange={(e) => updateField('nombre', e.target.value)}
                  placeholder="Ej: Lucía Mendoza"
                  className="w-full bg-[#0D0D0D] border border-white/10 focus:border-[#E51B1B] text-zinc-200 text-xs sm:text-sm px-3.5 py-2.5 rounded-lg outline-none transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                  Celular / WhatsApp <span className="text-[#E51B1B]">*</span>
                </label>
                <input
                  ref={telefonoInputRef}
                  type="tel"
                  required
                  value={draft.telefono}
                  onChange={(e) => updateField('telefono', e.target.value)}
                  placeholder="Ej: 987 654 321"
                  className="w-full bg-[#0D0D0D] border border-white/10 focus:border-[#E51B1B] text-zinc-200 text-xs sm:text-sm px-3.5 py-2.5 rounded-lg outline-none transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </div>
            </div>

            {/* Fecha y Hora */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                  Fecha
                </label>
                <input
                  type="date"
                  value={draft.fecha}
                  min={getTodayLima()}
                  onChange={(e) => updateField('fecha', e.target.value)}
                  className="w-full bg-[#0D0D0D] border border-white/10 focus:border-[#E51B1B] text-zinc-200 text-xs sm:text-sm px-3.5 py-2.5 rounded-lg outline-none transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                  Hora Estimada
                </label>
                <input
                  type="time"
                  value={draft.hora}
                  onChange={(e) => updateField('hora', e.target.value)}
                  className="w-full bg-[#0D0D0D] border border-white/10 focus:border-[#E51B1B] text-zinc-200 text-xs sm:text-sm px-3.5 py-2.5 rounded-lg outline-none transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </div>
            </div>

            {/* Pills de Horas Rápidas */}
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {horasPills.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => updateField('hora', h)}
                  className={`font-mono-ui tabular-nums px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                    draft.hora === h
                      ? 'bg-[#F4EFE6] text-[#111111] font-bold shadow-sm'
                      : 'bg-[#1F1F1F] text-zinc-400 hover:text-white border border-white/10'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>

            {/* Cantidad de Personas */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                  Cantidad de Personas
                </label>
                <span className="text-xs text-[#F4EFE6] font-semibold">
                  {draft.personas === '15+' ? '15 o más' : `${draft.personas} comensales`}
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {personasPills.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateField('personas', p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                      draft.personas === p
                        ? 'bg-[#E51B1B] text-white shadow-sm'
                        : 'bg-[#1F1F1F] text-zinc-300 border border-white/10 hover:border-white/20'
                    }`}
                  >
                    {p} {p !== '15+' && 'personas'}
                  </button>
                ))}
                <div className="flex items-center gap-1 ml-auto">
                  <span className="text-xs text-zinc-500">Manual:</span>
                  <input
                    type="number"
                    min="1"
                    max="80"
                    value={draft.personas === '15+' ? '' : draft.personas}
                    onChange={(e) => updateField('personas', e.target.value)}
                    placeholder="1-80"
                    className="w-16 bg-[#0D0D0D] border border-white/10 text-center text-xs py-1 rounded-lg text-white outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Ocasión */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                Ocasión o Motivo
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ocasionesChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => updateField('ocasion', chip)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                      draft.ocasion === chip
                        ? 'bg-[#F4EFE6] text-[#111111] font-semibold shadow-sm'
                        : 'bg-[#1F1F1F] text-zinc-400 hover:text-white border border-white/10'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Platos para tu reserva (Obligatorio) */}
            <div ref={platosSectionRef} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                  Platos para tu reserva <span className="text-[#E51B1B]">*</span>
                </label>
                {cart.length > 0 && (
                  <span className="font-mono-ui tabular-nums text-xs text-zinc-400">
                    {cart.reduce((sum, item) => sum + item.cantidad, 0)}{' '}
                    {cart.reduce((sum, item) => sum + item.cantidad, 0) === 1 ? 'ítem' : 'ítems'}
                  </span>
                )}
              </div>

              {cart.length === 0 ? (
                <div
                  className={`rounded-xl bg-[#0D0D0D] border p-4 flex flex-col gap-3 ${
                    formError.includes('Selecciona al menos un plato')
                      ? 'border-red-500/60 bg-red-500/5'
                      : 'border-white/10'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#E51B1B]/15 border border-[#E51B1B]/30 flex items-center justify-center text-[#E51B1B] shrink-0">
                      <ShoppingBag size={16} weight="regular" />
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      Para enviar tu reserva, elige los platos que deseas de nuestra carta.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onChooseFromMenu}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#E51B1B] hover:bg-[#C41414] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(229,27,27,0.3)] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                  >
                    <Plus size={15} weight="bold" />
                    <span>Elegir platos de la carta</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-xl bg-[#0D0D0D] border border-white/10 overflow-hidden">
                  <ul className="divide-y divide-white/10">
                    {cart.map((item) => {
                      const flavorSpecs = (item.saboresDetalle || []).map((s) =>
                        s.count > 1 ? `${s.count}x ${s.nombre}` : s.nombre
                      );
                      const fixedList =
                        item.incluidosFijos && item.incluidosFijos.length > 0
                          ? item.incluidosFijos
                          : getFixedOptions(item.producto);
                      const specsList = [
                        ...flavorSpecs,
                        ...(fixedList.length > 0 ? [`Incluye: ${fixedList.join(' + ')}`] : []),
                      ];
                      const itemSubtotal = Number(item.producto.precio) * item.cantidad;

                      return (
                        <li key={item.cartItemId} className="p-3 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs sm:text-sm font-semibold text-[#F4EFE6] leading-snug">
                                {item.producto.nombre}
                              </p>
                              {specsList.length > 0 && (
                                <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                                  {specsList.join(' · ')}
                                </p>
                              )}
                              {item.observacion?.trim() && (
                                <p className="text-[11px] text-zinc-400 mt-0.5">
                                  <span className="text-[#E51B1B] font-semibold">Nota:</span>{' '}
                                  {item.observacion.trim()}
                                </p>
                              )}
                            </div>
                            <span className="font-mono-ui tabular-nums text-xs sm:text-sm font-semibold text-[#F4EFE6] shrink-0">
                              S/ {itemSubtotal.toFixed(2)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 bg-[#161616] border border-white/10 rounded-lg px-1 py-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateItemQty(item.cartItemId, -1)}
                                aria-label={`Disminuir ${item.producto.nombre}`}
                                className="w-6 h-6 rounded flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
                              >
                                <Minus size={13} weight="bold" />
                              </button>
                              <span className="font-mono-ui tabular-nums text-xs font-semibold text-[#F4EFE6] px-1">
                                {item.cantidad}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateItemQty(item.cartItemId, 1)}
                                aria-label={`Aumentar ${item.producto.nombre}`}
                                className="w-6 h-6 rounded flex items-center justify-center text-zinc-300 hover:text-white transition-colors cursor-pointer"
                              >
                                <Plus size={13} weight="bold" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.cartItemId)}
                              aria-label={`Eliminar ${item.producto.nombre}`}
                              className="text-xs text-zinc-400 hover:text-red-400 flex items-center gap-1 px-2 py-1 rounded-md hover:bg-white/5 transition-colors cursor-pointer"
                            >
                              <Trash size={14} weight="regular" />
                              <span>Quitar</span>
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="px-3 py-2.5 bg-[#141414] border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-400">Subtotal estimado:</span>
                      <span className="font-mono-ui tabular-nums text-sm font-bold text-[#F4EFE6]">
                        S/ {cartSubtotal.toFixed(2)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={onChooseFromMenu}
                      className="text-xs font-semibold text-[#F4EFE6] hover:text-white bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-white/15 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all duration-200 active:scale-[0.98] cursor-pointer"
                    >
                      <Plus size={13} weight="bold" />
                      <span>Agregar más platos</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Notas Adicionales */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                Preferencias, Alergias o Detalles (opcional)
              </label>
              <textarea
                rows={2}
                value={draft.notas}
                onChange={(e) => updateField('notas', e.target.value)}
                placeholder="Ej: Alguna alergia alimentaria, silla para bebé o detalle de celebración..."
                className="w-full bg-[#0D0D0D] border border-white/10 focus:border-[#E51B1B] text-zinc-200 text-xs px-3.5 py-2.5 rounded-lg outline-none resize-none transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            </div>

            {/* CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
              <button
                type="submit"
                disabled={isSendingReserva}
                aria-busy={isSendingReserva || undefined}
                className="w-full sm:flex-1 py-3.5 px-5 rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_6px_20px_rgba(229,27,27,0.35)] active:scale-[0.98] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer disabled:opacity-75 disabled:cursor-wait"
              >
                <ChatCircleDots size={18} weight="regular" />
                <span>{isSendingReserva ? 'Abriendo WhatsApp...' : 'Enviar Reserva por WhatsApp'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyMessage}
                disabled={isCopying}
                className="w-full sm:w-auto py-3.5 px-5 rounded-full bg-[#1F1F1F] hover:bg-[#272727] border border-white/10 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer disabled:opacity-75"
              >
                {copied ? (
                  <Check size={16} weight="bold" className="text-[#E51B1B]" />
                ) : (
                  <Copy size={16} weight="regular" className="text-[#F4EFE6]" />
                )}
                <span>{copied ? '¡Copiado!' : isCopying ? 'Copiando...' : 'Copiar Mensaje'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
};
