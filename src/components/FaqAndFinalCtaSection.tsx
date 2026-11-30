import React, { useState } from 'react';
import { ArrowRight, CalendarBlank, CaretDown } from '@phosphor-icons/react';
import type { ConfiguracionWeb } from '../types/landing';
import { RevealBox } from '../hooks/useScrollReveal';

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
  const horario = sanitizeConfigText(
    config.horario_texto,
    'Todos los días de 7:00 PM a 11:00 PM',
    ' a '
  );
  const direccion = sanitizeConfigText(
    config.direccion_texto,
    'Calle Gamarra 358, Salaverry',
    ', '
  );

  const faqs = [
    {
      pregunta: '¿Cómo se calcula el costo de delivery en Salaverry?',
      respuesta:
        'Al elegir delivery en tu carrito marcas tu ubicación exacta en el mapa GPS. Nuestro sistema detecta tu zona dentro de Salaverry y muestra la tarifa local exacta antes de confirmar.',
      conReserva: false,
    },
    {
      pregunta: '¿Qué medios de pago aceptan?',
      respuesta:
        'Aceptamos únicamente Yape sin Plin, tarjeta de débito o crédito y efectivo. Al enviar tu código por WhatsApp coordinamos el medio que prefieras.',
      conReserva: false,
    },
    {
      pregunta: '¿Cuánto demora en llegar mi pedido?',
      respuesta: `Cada corte y alita se prepara al momento de confirmar tu orden. El tiempo estimado de entrega es de ${tiempoEntrega}, según la demanda de cocina y tu distancia.`,
      conReserva: false,
    },
    {
      pregunta: '¿Puedo combinar varios sabores en un barco o tabla?',
      respuesta:
        'Sí. En los barcos, combos y tablas puedes elegir y combinar tus sabores favoritos de makis o alitas directamente desde el personalizador antes de agregarlos.',
      conReserva: false,
    },
    {
      pregunta: '¿Dónde están ubicados y cuál es el horario de atención?',
      respuesta: `Atendemos en ${direccion}, en el horario de ${horario}, tanto para mesa y recojo en local como para delivery.`,
      conReserva: false,
    },
    {
      pregunta: '¿Qué ocurre si mi ubicación queda fuera de la zona local?',
      respuesta:
        'Si tu punto en el mapa supera nuestra cobertura de reparto local, te mostramos con claridad la modalidad de envío mediante InDrive para que decidas antes de enviar tu orden.',
      conReserva: false,
    },
    {
      pregunta: '¿Atienden reservas para cumpleaños o grupos grandes?',
      respuesta:
        'Sí, coordinamos mesas, celebraciones y pedidos especiales con anticipación para que tu grupo disfrute sin esperas.',
      conReserva: true,
    },
  ];

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section className="w-full py-16 sm:py-24 px-4 sm:px-8">
      <div id="preguntas-frecuentes" className="scroll-mt-24 max-w-4xl mx-auto">
        <RevealBox className="max-w-[680px] mb-12">
          <span className="caption-3 uppercase tracking-widest text-[#E2C285] block">
            Preguntas frecuentes
          </span>
          <h2 className="heading-4 sm:heading-3 text-white mt-2">
            Resolvemos tus dudas antes de pedir
          </h2>
        </RevealBox>

        <div className="flex flex-col gap-3">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            const triggerId = `faq-trigger-${idx}`;
            const panelId = `faq-panel-${idx}`;

            return (
              <div
                key={item.pregunta}
                className="rounded-2xl bg-[#181818] border border-white/10 overflow-hidden transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/20"
              >
                <button
                  id={triggerId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => handleToggle(idx)}
                  className="w-full p-4 sm:p-6 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E2C285]/70"
                >
                  <span className="title-3 text-white">{item.pregunta}</span>
                  <CaretDown
                    size={18}
                    weight="bold"
                    className={`text-[#E2C285] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                  />
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-4 pb-4 sm:px-6 sm:pb-6">
                      <p className="body-4 text-zinc-400">{item.respuesta}</p>
                      {item.conReserva && (
                        <button
                          type="button"
                          onClick={onOpenReservaModal}
                          className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-[#272727] hover:bg-[#313131] border border-white/10 hover:border-[#E2C285]/40 text-[#E2C285] button-sm px-4 py-2 active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                        >
                          <CalendarBlank size={16} weight="duotone" />
                          <span>Reservar mesa o evento</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <RevealBox className="max-w-4xl mx-auto rounded-3xl bg-[#181818] border border-white/10 p-8 sm:p-12 mt-16 text-center flex flex-col items-center">
        <span className="caption-3 text-[#E2C285] bg-[#272727] border border-white/10 rounded-full px-3 py-1">
          Sin registros ni pagos adelantados
        </span>

        <h2 className="heading-4 sm:heading-3 text-white mt-4 max-w-[680px]">
          Listo para pedir tus makis hoy en Salaverry
        </h2>

        <p className="body-3 text-zinc-400 mt-3 max-w-[680px]">
          Preparación fresca al instante, tarifa de envío confirmada antes de ordenar y pago con Yape, tarjeta o efectivo.
        </p>

        <a
          href="#catalogo-carta"
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white button-md px-6 py-3 active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          <span>Ordenar ahora</span>
          <ArrowRight size={18} weight="bold" />
        </a>
      </RevealBox>
    </section>
  );
};
