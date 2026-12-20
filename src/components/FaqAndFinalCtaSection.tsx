import React, { useState } from 'react';
import {
  ArrowRight,
  CaretDown,
  CreditCard,
  ForkKnife,
  Moped,
  Storefront,
} from '@phosphor-icons/react';
import type { ConfiguracionWeb } from '../types/landing';
import { RevealBox } from '../hooks/useScrollReveal';
import { UmashiStamp } from './UmashiStamp';

export interface FaqAndFinalCtaSectionProps {
  config: ConfiguracionWeb;
  onOpenReservaModal: () => void;
}

function sanitizeConfigText(
  value: string | null | undefined,
  fallback: string,
  separator: ' a ' | ', '
): string {
  const raw = (value && value.trim()) || fallback;
  return raw
    .replace(/\s*[-\u2013\u2014]\s*/g, separator)
    .replace(/[-\u2013\u2014]/g, ' ')
    .trim();
}

function CornerWaves({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 180"
      fill="none"
      className={`absolute -top-6 -right-6 w-44 h-44 pointer-events-none select-none ${className}`.trim()}
    >
      <circle cx="135" cy="45" r="36" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="135" cy="45" r="60" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="135" cy="45" r="84" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="135" cy="45" r="108" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export const FaqAndFinalCtaSection: React.FC<FaqAndFinalCtaSectionProps> = ({
  config,
  onOpenReservaModal,
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const tiempoEntrega = sanitizeConfigText(
    config.tiempo_entrega_texto,
    '25 a 35 min',
    ' a '
  );
  const horarioLimpio = sanitizeConfigText(
    config.horario_texto,
    '7:00 PM a 11:00 PM',
    ' a '
  ).replace(/^todos\s+los\s+d[ií]as\s*:?\s*/i, '');
  const direccion = sanitizeConfigText(
    config.direccion_texto,
    'Calle Gamarra 358, Salaverry',
    ', '
  );

  const faqs = [
    {
      pregunta: '¿Qué modalidades de atención ofrecen?',
      respuesta:
        'Atendemos en tres modalidades: consumo en nuestro salón (nuestro equipo te asigna la mesa al confirmar), recojo en local sin colas y delivery en Salaverry.',
    },
    {
      pregunta: '¿Cómo se calcula el costo si pido delivery?',
      respuesta:
        'Al elegir delivery en tu carrito marcas tu ubicación exacta en el mapa GPS. Nuestro sistema calcula la tarifa local exacta dentro de Salaverry o te muestra la opción de envío por InDrive si estás fuera de cobertura.',
    },
    {
      pregunta: '¿Qué medios de pago aceptan?',
      respuesta:
        'Aceptamos Yape, tarjeta de débito o crédito y efectivo. Al enviar tu pedido por WhatsApp coordinamos el medio que prefieras.',
    },
    {
      pregunta: '¿Cuánto demora en estar listo o llegar mi pedido?',
      respuesta: `Cada corte y alita se prepara al momento de confirmar tu orden. El tiempo estimado es de ${tiempoEntrega} para salón, recojo en local o delivery, según la demanda de cocina. Siempre avisamos por WhatsApp el tiempo exacto una vez confirmado tu pedido.`,
    },
  ];

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="nikkei-paper-surface w-full text-[#111111] border-t border-black/12">
      {/* 1. Bento Editorial Asimétrico de Modalidades y Pagos */}
      <section aria-label="Modalidades y pagos">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-20">
          <RevealBox className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-mono-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#E51B1B] block">
                MODALIDADES Y PAGOS
              </span>
              <h2 className="font-display heading-3 sm:heading-2 text-[#111111] mt-1.5">
                Cómo disfrutar UMĀSHI
              </h2>
            </div>

            <div className="text-sm text-[#524E47] sm:text-right">
              <p>Todos los días · {horarioLimpio}</p>
              <p className="mt-0.5">{direccion}</p>
            </div>
          </RevealBox>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            {/* Bloque A — Delivery GPS (Protagonista Negro Mate) */}
            <RevealBox delay={0} className="lg:col-span-5 h-full">
              <div className="h-full relative overflow-hidden rounded-xl bg-[#141414] text-[#F4EFE6] border border-black/20 p-6 sm:p-7 shadow-[0_14px_34px_rgba(17,17,17,0.12)] flex flex-col justify-between gap-6 hover:-translate-y-0.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <CornerWaves className="text-white opacity-[0.06]" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#E51B1B]/15 border border-[#E51B1B]/30 text-[#E51B1B] flex items-center justify-center shrink-0">
                      <Moped size={22} weight="duotone" />
                    </div>
                    <span className="font-mono-ui text-[11px] uppercase tracking-[0.14em] text-[#A8A29E]">
                      SALAVERRY &amp; INDRIVE
                    </span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-4">
                    Delivery con mapa GPS
                  </h3>
                  <p className="text-sm text-[#C8C2B8] leading-relaxed mt-2">
                    Marca tu punto exacto al pedir y calculamos la tarifa local al instante o coordinamos envío vía InDrive.
                  </p>
                </div>

                <div className="relative z-10 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/[0.07] border border-white/12 text-xs text-[#F4EFE6] font-medium">
                    Tarifa exacta en mapa
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/[0.07] border border-white/12 text-xs text-[#F4EFE6] font-medium">
                    {tiempoEntrega}
                  </span>
                </div>
              </div>
            </RevealBox>

            {/* Bloque B — Consumo en Salón (Rojo Laca) */}
            <RevealBox delay={80} className="lg:col-span-4 h-full">
              <div className="h-full relative overflow-hidden rounded-xl bg-gradient-to-br from-[#D91919] to-[#B01313] text-white border border-[#9E1111]/30 p-6 sm:p-7 shadow-[0_14px_34px_rgba(217,25,25,0.20)] flex flex-col justify-between gap-6 hover:-translate-y-0.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <CornerWaves className="text-white opacity-[0.1]" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-black/20 border border-white/20 text-white flex items-center justify-center shrink-0">
                      <ForkKnife size={22} weight="duotone" />
                    </div>
                    <span className="font-mono-ui text-[11px] uppercase tracking-[0.14em] text-white/75">
                      EN SALÓN
                    </span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-4">
                    Ven a nuestro local
                  </h3>
                  <p className="text-sm text-[#FFF1ED] leading-relaxed mt-2">
                    Disfruta tus makis y alitas recién salidos en {direccion}. Ideal para cenas, grupos o cumpleaños.
                  </p>
                </div>

                <div className="relative z-10">
                  <button
                    type="button"
                    onClick={onOpenReservaModal}
                    className="inline-flex items-center gap-2 rounded-full bg-white text-[#111111] hover:bg-[#FAF7F2] px-5 py-2.5 text-xs sm:text-sm font-semibold active:scale-[0.98] transition-all duration-200 cursor-pointer group w-fit"
                  >
                    <span>Reservar mesa</span>
                    <ArrowRight
                      size={14}
                      weight="bold"
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </button>
                </div>
              </div>
            </RevealBox>

            {/* Bloque C — Columna derecha apilada */}
            <div className="lg:col-span-3 flex flex-col gap-4 sm:gap-5">
              {/* Tarjeta superior — Recojo en local */}
              <RevealBox delay={160} className="flex-1">
                <div className="bg-[#FAF7F2] border border-black/12 rounded-xl p-5 sm:p-6 shadow-[0_8px_24px_rgba(17,17,17,0.05)] hover:-translate-y-0.5 hover:border-black/25 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between gap-3 h-full">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#111111] text-white flex items-center justify-center shrink-0">
                      <Storefront size={19} weight="duotone" />
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#111111]">
                      Recojo sin colas
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-[#524E47] leading-relaxed">
                    Pide desde la carta, te avisamos por WhatsApp y pasas directo a recogerlo listo.
                  </p>
                </div>
              </RevealBox>

              {/* Tarjeta inferior — Medios de pago */}
              <RevealBox delay={220} className="flex-1">
                <div className="bg-[#FAF7F2] border border-black/12 rounded-xl p-5 sm:p-6 shadow-[0_8px_24px_rgba(17,17,17,0.05)] hover:-translate-y-0.5 hover:border-black/25 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between gap-3 h-full">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#E51B1B]/10 border border-[#E51B1B]/20 text-[#E51B1B] flex items-center justify-center shrink-0">
                      <CreditCard size={19} weight="duotone" />
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#111111]">
                      Medios de pago
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {['Yape', 'Tarjeta', 'Efectivo'].map((medio) => (
                      <span
                        key={medio}
                        className="px-2.5 py-1 rounded-full bg-[#EFE9DC] border border-black/10 text-xs font-semibold text-[#111111]"
                      >
                        {medio}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs text-[#524E47]">
                    Coordinas el pago al confirmar por WhatsApp.
                  </p>
                </div>
              </RevealBox>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Preguntas Frecuentes Esenciales + Cierre Editorial sobre el mismo Papel Crema */}
      <section
        id="preguntas-frecuentes"
        className="nikkei-defer-section scroll-mt-[116px] sm:scroll-mt-[128px] border-t border-black/12"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-16 sm:py-24">
          <RevealBox className="mb-10">
            <h2 className="font-display heading-3 sm:heading-2 text-[#111111]">
              Preguntas frecuentes
            </h2>
            <p className="text-sm sm:text-base text-[#524E47] mt-2">
              Lo esencial antes de enviar tu pedido por WhatsApp.
            </p>
          </RevealBox>

          <div className="flex flex-col">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              const isLast = idx === faqs.length - 1;
              const triggerId = `faq-trigger-${idx}`;
              const panelId = `faq-panel-${idx}`;

              return (
                <div
                  key={item.pregunta}
                  className={`border-t border-black/15 ${isLast ? 'border-b' : ''}`}
                >
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(idx)}
                    className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E51B1B]"
                  >
                    <span className="font-display text-base sm:text-lg font-bold text-[#111111] group-hover:text-[#E51B1B] transition-colors duration-200">
                      {item.pregunta}
                    </span>
                    <CaretDown
                      size={18}
                      weight="bold"
                      className={`shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'rotate-180 text-[#E51B1B]' : 'rotate-0 text-[#111111]'
                      }`}
                    />
                  </button>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p
                        className={`pb-5 sm:pb-6 pr-6 text-sm sm:text-base leading-relaxed text-[#524E47] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                          isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'
                        }`}
                      >
                        {item.respuesta}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cierre editorial sobrio */}
          <div className="border-t border-black/12 pt-10 mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-3.5">
              <UmashiStamp size="sm" />
              <div>
                <p className="font-display heading-5 sm:heading-4 text-[#111111]">
                  ¿Antojo de makis o alitas hoy en Salaverry?
                </p>
                <p className="text-sm text-[#524E47] mt-1">
                  Sin registros ni pagos adelantados.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="#catalogo-carta"
                className="rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white button-sm px-6 py-3 active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                Ir a la carta
              </a>
              <button
                type="button"
                onClick={onOpenReservaModal}
                className="rounded-full border border-black/25 hover:border-black text-[#111111] button-sm px-6 py-3 active:scale-[0.98] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
              >
                Reservar mesa
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
