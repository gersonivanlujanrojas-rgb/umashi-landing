import React from 'react';
import {
  ForkKnife,
  Storefront,
  WhatsappLogo,
  Timer,
  MapPin,
  Wallet,
  Sparkle,
} from '@phosphor-icons/react';
import { RevealBox } from '../hooks/useScrollReveal';

export interface HowItWorksSectionProps {
  tiempoEntrega: string;
  totalPlatos: number;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({
  tiempoEntrega: _tiempoEntrega,
  totalPlatos,
}) => {
  const pasos = [
    {
      numero: '01',
      titulo: 'Elige tus makis y sabores',
      descripcion: `Explora ${totalPlatos} opciones entre makis, alitas, barcos y pokes. Combina tus sabores favoritos en un toque.`,
      Icon: ForkKnife,
    },
    {
      numero: '02',
      titulo: 'Elige tu modalidad',
      descripcion:
        'Selecciona consumo en salón, recojo en local sin esperas o delivery con cálculo automático de tarifa por GPS.',
      Icon: Storefront,
    },
    {
      numero: '03',
      titulo: 'Envía tu código rápido',
      descripcion:
        'Tu pedido llega listo por WhatsApp con código UMA para atención inmediata en caja, salón o despacho.',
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
      titulo: 'Tres modalidades',
      descripcion: 'Disfruta en salón, recoge en local o recibe por delivery.',
      Icon: MapPin,
    },
    {
      titulo: 'Pago flexible',
      descripcion: 'Aceptamos Yape, tarjeta o efectivo.',
      Icon: Wallet,
    },
    {
      titulo: 'Atención directa',
      descripcion: 'Coordinamos tu pedido y cualquier ajuste por WhatsApp.',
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
          Sin descargar aplicaciones ni crear cuentas. Elige tus sabores, indica cómo deseas recibirlo y cocina empieza al instante.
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
