import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  CalendarBlank,
  ChatCircleDots,
  Check,
  Copy,
  ForkKnife,
  Sailboat,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import type { ConfiguracionWeb } from '../types/landing';
import { useSubmitCooldown } from '../hooks/useActionLock';

export interface ReservaEventosModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: ConfiguracionWeb;
}

export type TipoReserva = 'MESA' | 'EVENTO';

export const ReservaEventosModal: React.FC<ReservaEventosModalProps> = ({
  isOpen,
  onClose,
  config,
}) => {
  const getTodayLima = () => {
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
  };

  const [tipo, setTipo] = useState<TipoReserva>('MESA');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [fecha, setFecha] = useState(getTodayLima);
  const [hora, setHora] = useState('20:00');
  const [personas, setPersonas] = useState('4');
  const [ocasion, setOcasion] = useState('Cena casual');
  const [notas, setNotas] = useState('');
  const [formError, setFormError] = useState('');
  const [copied, setCopied] = useState(false);
  const { isLocked: isSendingReserva, trigger: triggerReserva } = useSubmitCooldown(1500);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const horasPills = ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'];
  const personasPills = ['2', '4', '6', '10', '15+'];
  const ocasionesChips = ['Cena casual', 'Cumpleaños', 'Aniversario', 'Reunión / Empresa', 'Otro'];

  const buildReservaMessage = () => {
    const phoneClean = telefono.trim() || 'No especificado';
    const numPersonas = personas === '15+' ? '15 o más' : personas;
    const tipoLabel = tipo === 'MESA' ? 'Reserva de Mesa' : 'Evento / Barco Grupal';

    const lines: string[] = [
      `*SOLICITUD DE ${tipoLabel.toUpperCase()} - UMASHI MAKIBAR* 🍣✨`,
      `----------------------------------`,
      `*Tipo:* ${tipoLabel}`,
      `*A nombre de:* ${nombre.trim()}`,
      `*Celular / WhatsApp:* ${phoneClean}`,
      `*Fecha:* ${fecha}`,
      `*Hora estimada:* ${hora}`,
      `*Cantidad de personas:* ${numPersonas}`,
      `*Ocasión:* ${ocasion}`,
    ];

    if (notas.trim()) {
      lines.push(`*Notas especiales / Barcos:* ${notas.trim()}`);
    }

    lines.push(`----------------------------------`);
    lines.push(`_Hola Umashi Makibar, me gustaría confirmar disponibilidad para esta reserva en Salaverry._`);

    return lines.join('\n');
  };

  const handleCopyMessage = async () => {
    if (nombre.trim().length < 2) {
      setFormError('Por favor ingresa tu nombre completo.');
      return;
    }
    const msg = buildReservaMessage();
    try {
      await navigator.clipboard.writeText(msg);
      setCopied(true);
      toast.success('Mensaje de reserva copiado al portapapeles');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.success('Mensaje listo');
    }
  };

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    triggerReserva(() => {
      if (nombre.trim().length < 2) {
        setFormError('Por favor ingresa tu nombre completo.');
        return false;
      }
      const num = parseInt(personas, 10);
      if (personas !== '15+' && (isNaN(num) || num < 1)) {
        setFormError('Indica una cantidad válida de personas.');
        return false;
      }
      setFormError('');

      const rawPhone = (config.whatsapp_numero || '51917001876').replace(/\D/g, '');
      const phone = rawPhone.startsWith('51') ? rawPhone : `51${rawPhone}`;
      const text = encodeURIComponent(buildReservaMessage());

      window.open(
        `https://api.whatsapp.com/send?phone=${phone}&text=${text}`,
        '_blank',
        'noopener,noreferrer'
      );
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
          <form onSubmit={handleSendWhatsApp} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 custom-scrollbar text-left">
            {/* Selector de Tipo: MESA vs EVENTO */}
            <div className="grid grid-cols-2 gap-2 bg-[#0D0D0D] p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setTipo('MESA')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                  tipo === 'MESA'
                    ? 'bg-[#E51B1B] text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <ForkKnife size={16} weight="regular" />
                <span>Reserva de Mesa</span>
              </button>
              <button
                type="button"
                onClick={() => setTipo('EVENTO')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                  tipo === 'EVENTO'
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
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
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
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="Ej: Lucía Mendoza"
                  className="w-full bg-[#0D0D0D] border border-white/10 focus:border-[#E51B1B] text-zinc-200 text-xs sm:text-sm px-3.5 py-2.5 rounded-lg outline-none transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                  Celular / WhatsApp
                </label>
                <input
                  type="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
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
                  value={fecha}
                  min={getTodayLima()}
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full bg-[#0D0D0D] border border-white/10 focus:border-[#E51B1B] text-zinc-200 text-xs sm:text-sm px-3.5 py-2.5 rounded-lg outline-none transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                  Hora Estimada
                </label>
                <input
                  type="time"
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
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
                  onClick={() => setHora(h)}
                  className={`font-mono-ui tabular-nums px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                    hora === h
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
                  {personas === '15+' ? '15 o más' : `${personas} comensales`}
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {personasPills.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPersonas(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                      personas === p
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
                    value={personas === '15+' ? '' : personas}
                    onChange={(e) => setPersonas(e.target.value)}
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
                    onClick={() => setOcasion(chip)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                      ocasion === chip
                        ? 'bg-[#F4EFE6] text-[#111111] font-semibold shadow-sm'
                        : 'bg-[#1F1F1F] text-zinc-400 hover:text-white border border-white/10'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Notas Adicionales */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                Preferencias, Alergias o Barcos deseados (opcional)
              </label>
              <textarea
                rows={2}
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Ej: Deseamos Barco de 48 cortes, celebración de cumpleaños o alguna alergia..."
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
                className="w-full sm:w-auto py-3.5 px-5 rounded-full bg-[#1F1F1F] hover:bg-[#272727] border border-white/10 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
              >
                {copied ? (
                  <Check size={16} weight="bold" className="text-[#E51B1B]" />
                ) : (
                  <Copy size={16} weight="regular" className="text-[#F4EFE6]" />
                )}
                <span>{copied ? '¡Copiado!' : 'Copiar Mensaje'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
};
