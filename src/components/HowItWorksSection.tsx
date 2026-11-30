import React from 'react';
import {
  ForkKnife,
  MapPin,
  WhatsappLogo,
  Timer,
  NavigationArrow,
  Wallet,
  Sparkle,
} from '@phosphor-icons/react';
import { RevealBox } from '../hooks/useScrollReveal';

export interface HowItWorksSectionProps {
  tiempoEntrega: string;
  totalPlatos: number;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({
  tiempoEntrega,
  totalPlatos,
}) => {
  const tiempoSinGuion = (tiempoEntrega || '25 a 35 min')
    .replace(/\s*[-\u2013\u2014]\s*/g, ' a ')
    .replace(/[-\u2013\u2014]/g, ' ')
    .trim();

  const pasos = [
    {
      numero: '01',
      titulo: 'Elige tus makis y sabores',
      descripcion: `Explora ${totalPlatos} opciones entre makis, alitas, barcos y pokes. Combina tus sabores favoritos en un toque.`,
      Icon: ForkKnife,
    },
    {
      numero: '02',
      titulo: 'Calcula tu delivery exacto',
      descripcion:
        'Comparte tu ubicación GPS para conocer la tarifa local exacta o envío por InDrive antes de confirmar.',
      Icon: MapPin,
    },
    {
      numero: '03',
      titulo: 'Envía tu código rápido',
      descripcion: `Tu pedido llega listo por WhatsApp con código UMA para atención inmediata en caja y entrega en ${tiempoSinGuion}.`,
      Icon: WhatsappLogo,
    },
  ];

  const beneficios = [
    {
      titulo: 'Preparado al momento',
      descripcion: 'Cada corte sale fresco al confirmar tu pedido.',
      Icon: Timer,
    },
    {
      titulo: 'Tarifa transparente',
      descripcion: 'Sin cobros sorpresa gracias al cálculo por zona.',
      Icon: NavigationArrow,
    },
    {
      titulo: 'Pago flexible',
      descripcion: 'Solo Yape sin Plin, tarjeta o efectivo.',
      Icon: Wallet,
    },
    {
      titulo: 'Atención directa',
      descripcion: 'Resolvemos cualquier ajuste directo por WhatsApp.',
      Icon: Sparkle,
    },
  ];

  return (
    <section
      id="como-funciona"
      className="w-full scroll-mt-24 py-16 sm:py-24 px-4 sm:px-8 max-w-7xl mx-auto"
    >
      <RevealBox className="max-w-[680px] mb-12">
        <span className="caption-3 uppercase tracking-widest text-[#E2C285] block">
          Pedido express
        </span>
        <h2 className="heading-4 sm:heading-3 text-white mt-2">
          Arma tu pedido en tres pasos simples
        </h2>
        <p className="body-3 text-zinc-400 mt-3">
          Sin descargar aplicaciones ni crear cuentas. Eliges tus sabores, confirmas tu envío exacto y cocina empieza al instante.
        </p>
      </RevealBox>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {pasos.map((paso, idx) => {
          const IconComponent = paso.Icon;
          return (
            <RevealBox
              key={paso.numero}
              delay={idx * 100}
              className="rounded-3xl bg-[#181818] border border-white/10 p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="w-12 h-12 rounded-lg bg-[#272727] border border-white/10 flex items-center justify-center text-[#E2C285]">
                  <IconComponent size={24} weight="duotone" />
                </div>
                <span className="font-mono-ui caption-3 text-zinc-500">
                  {paso.numero}
                </span>
              </div>

              <div>
                <h3 className="title-2 text-white">{paso.titulo}</h3>
                <p className="body-4 text-zinc-400 mt-2">{paso.descripcion}</p>
              </div>
            </RevealBox>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        {beneficios.map((beneficio, idx) => {
          const IconComponent = beneficio.Icon;
          return (
            <RevealBox
              key={beneficio.titulo}
              delay={idx * 60}
              className="rounded-2xl bg-[#181818] border border-white/10 p-4 flex items-start gap-3"
            >
              <IconComponent
                size={20}
                weight="duotone"
                className="text-[#E2C285] shrink-0 mt-0.5"
              />
              <div>
                <h3 className="title-4 text-white">{beneficio.titulo}</h3>
                <p className="body-5 text-zinc-400 mt-1">
                  {beneficio.descripcion}
                </p>
              </div>
            </RevealBox>
          );
        })}
      </div>
    </section>
  );
};
