import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import type { ConfiguracionWeb } from '../types/landing';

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
    if (nombre.trim().length < 2) {
      setFormError('Por favor ingresa tu nombre completo.');
      return;
    }
    const num = parseInt(personas, 10);
    if (personas !== '15+' && (isNaN(num) || num < 1)) {
      setFormError('Indica una cantidad válida de personas.');
      return;
    }
    setFormError('');

    const rawPhone = (config.whatsapp_numero || '51917001876').replace(/\D/g, '');
    const phone = rawPhone.startsWith('51') ? rawPhone : `51${rawPhone}`;
    const text = encodeURIComponent(buildReservaMessage());

    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#09090B]/85 backdrop-blur-md z-50 nikkei-backdrop-enter"
      />
      <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 pointer-events-none">
        <section
          role="dialog"
          aria-modal="true"
          aria-label="Reservas y Eventos Umashi"
          className="pointer-events-auto nikkei-modal-enter w-full max-w-xl flex flex-col max-h-[92vh] md:max-h-[88vh] bg-[#111217] rounded-t-3xl md:rounded-3xl shadow-[0_-8px_36px_rgba(0,0,0,0.9)] overflow-hidden border border-white/[0.08]"
        >
          {/* Header */}
          <header className="px-5 sm:px-6 pt-4 pb-3.5 bg-[#14161D] border-b border-white/[0.08] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#09090B] border border-[#E2C285]/35 flex items-center justify-center text-[#E2C285] shadow-inner">
                <span className="material-symbols-outlined text-xl">calendar_month</span>
              </div>
              <div className="flex flex-col">
                <h2 className="font-['Cormorant_Garamond',Georgia,serif] text-[22px] sm:text-[24px] font-semibold text-[#F5F2EB] leading-none">
                  Reservas &amp; Eventos
                </h2>
                <span className="text-[10px] text-zinc-400 tracking-wider uppercase font-medium mt-1">
                  Umashi Makibar · Salaverry
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar modal"
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </header>

          {/* Formulario */}
          <form onSubmit={handleSendWhatsApp} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 custom-scrollbar text-left">
            {/* Selector de Tipo: MESA vs EVENTO */}
            <div className="grid grid-cols-2 gap-2 bg-[#09090B] p-1 rounded-xl border border-white/[0.06]">
              <button
                type="button"
                onClick={() => setTipo('MESA')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  tipo === 'MESA'
                    ? 'bg-[#D91A2A] text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-base">table_restaurant</span>
                <span>Reserva de Mesa</span>
              </button>
              <button
                type="button"
                onClick={() => setTipo('EVENTO')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  tipo === 'EVENTO'
                    ? 'bg-[#D91A2A] text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-base">sailing</span>
                <span>Evento o Barco Grupal</span>
              </button>
            </div>

            {/* Error banner si aplica */}
            {formError && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">error</span>
                <span>{formError}</span>
              </div>
            )}

            {/* Nombre y Teléfono */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                  Nombre y Apellido <span className="text-[#D91A2A]">*</span>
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
                  className="w-full bg-[#09090B] border border-white/[0.08] focus:border-[#E2C285]/50 text-zinc-200 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                  Celular / WhatsApp
                </label>
                <input
                  type="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="Ej: 987 654 321"
                  className="w-full bg-[#09090B] border border-white/[0.08] focus:border-[#E2C285]/50 text-zinc-200 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl outline-none transition-colors"
                />
              </div>
            </div>

            {/* Fecha y Hora */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                  Fecha
                </label>
                <input
                  type="date"
                  value={fecha}
                  min={getTodayLima()}
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full bg-[#09090B] border border-white/[0.08] focus:border-[#E2C285]/50 text-zinc-200 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                  Hora Estimada
                </label>
                <input
                  type="time"
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
                  className="w-full bg-[#09090B] border border-white/[0.08] focus:border-[#E2C285]/50 text-zinc-200 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl outline-none transition-colors"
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
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                    hora === h
                      ? 'bg-[#E2C285] text-[#090A0D] font-bold shadow-sm'
                      : 'bg-[#14161D] text-zinc-400 hover:text-white border border-white/[0.06]'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>

            {/* Cantidad de Personas */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider">
                  Cantidad de Personas
                </label>
                <span className="text-[11px] text-[#E2C285] font-semibold">
                  {personas === '15+' ? '15 o más' : `${personas} comensales`}
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {personasPills.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPersonas(p)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      personas === p
                        ? 'bg-[#D91A2A] text-white shadow-sm'
                        : 'bg-[#14161D] text-zinc-300 border border-white/[0.06] hover:border-white/20'
                    }`}
                  >
                    {p} {p !== '15+' && 'personas'}
                  </button>
                ))}
                <div className="flex items-center gap-1 ml-auto">
                  <span className="text-[11px] text-zinc-500">Manual:</span>
                  <input
                    type="number"
                    min="1"
                    max="80"
                    value={personas === '15+' ? '' : personas}
                    onChange={(e) => setPersonas(e.target.value)}
                    placeholder="1-80"
                    className="w-16 bg-[#09090B] border border-white/[0.08] text-center text-xs py-1 rounded-lg text-white outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Ocasión */}
            <div>
              <label className="block text-[11px] font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                Ocasión o Motivo
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ocasionesChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setOcasion(chip)}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                      ocasion === chip
                        ? 'bg-[#F5F2EB] text-[#09090B] font-semibold shadow-sm'
                        : 'bg-[#14161D] text-zinc-400 hover:text-white border border-white/[0.06]'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Notas Adicionales */}
            <div>
              <label className="block text-[11px] font-semibold text-zinc-300 uppercase tracking-wider mb-1">
                Preferencias, Alergias o Barcos deseados (opcional)
              </label>
              <textarea
                rows={2}
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Ej: Deseamos Barco de 45 cortes + mesa cerca a la ventana..."
                className="w-full bg-[#09090B] border border-white/[0.08] focus:border-[#E2C285]/50 text-zinc-200 text-xs px-3.5 py-2.5 rounded-xl outline-none resize-none transition-colors"
              />
            </div>

            {/* CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
              <button
                type="submit"
                className="w-full sm:flex-1 py-3.5 px-5 rounded-full bg-[#D91A2A] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_6px_20px_rgba(217,26,42,0.4)] active:scale-95 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">chat</span>
                <span>Enviar Reserva por WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="w-full sm:w-auto py-3.5 px-5 rounded-full bg-[#14161D] hover:bg-[#1A1D27] border border-white/[0.1] text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-base text-[#E2C285]">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? '¡Copiado!' : 'Copiar Mensaje'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
};
