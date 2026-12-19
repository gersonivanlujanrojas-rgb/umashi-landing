import React, { useState } from 'react';
import {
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
  const direccion = sanitizeConfigText(
    config.direccion_texto,
    'Calle Gamarra 358, Salaverry',
    ', '
  );

  const keyFacts = [
    {
      label: 'Salón',
      detail: `Atención en ${direccion}.`,
      Icon: ForkKnife,
    },
    {
      label: 'Recojo en local',
      detail: 'Pide antes y recoge sin colas.',
      Icon: Storefront,
    },
    {
      label: 'Delivery GPS',
      detail: 'Tarifa exacta según tu punto en el mapa.',
      Icon: Moped,
    },
    {
      label: 'Medios de pago',
      detail: 'Yape, tarjeta o efectivo al confirmar.',
      Icon: CreditCard,
    },
  ];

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
    <>
      {/* 1. Modalidades y Pagos sobre Papel Crema Texturizado */}
      <section
        aria-label="Modalidades y pagos"
        className="nikkei-paper-surface w-full text-[#111111] border-t border-black/12"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <RevealBox className="mb-6 sm:mb-8">
            <span className="font-mono-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#E51B1B] block">
              MODALIDADES Y PAGOS
            </span>
            <h2 className="font-display heading-4 sm:heading-3 text-[#111111] mt-1.5">
              Cómo pedir en UMĀSHI
            </h2>
          </RevealBox>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {keyFacts.map(({ label, detail, Icon }, idx) => (
              <RevealBox key={label} delay={idx * 75} className="h-full">
                <div className="h-full group bg-[#FAF7F2]/90 border border-black/10 rounded-xl p-5 sm:p-6 shadow-[0_8px_24px_rgba(17,17,17,0.05)] hover:-translate-y-0.5 hover:border-black/20 hover:shadow-[0_14px_30px_rgba(17,17,17,0.09)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E51B1B]/10 border border-[#E51B1B]/15 text-[#E51B1B] flex items-center justify-center shrink-0 transition-colors duration-300 group-hover:bg-[#E51B1B] group-hover:text-white">
                    <Icon size={20} weight="duotone" />
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#111111]">
                    {label}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#524E47] leading-relaxed">
                    {detail}
                  </p>
                </div>
              </RevealBox>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Preguntas Frecuentes Esenciales + Cierre Editorial sobre Papel Crema */}
      <section
        id="preguntas-frecuentes"
        className="nikkei-defer-section nikkei-paper-surface w-full scroll-mt-16 text-[#111111] border-t border-black/12"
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
    </>
  );
};
