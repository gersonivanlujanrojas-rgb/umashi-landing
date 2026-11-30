import React from 'react';
import { ArrowRight, CheckCircle } from '@phosphor-icons/react';
import type { ConfiguracionWeb } from '../types/landing';
import { UMASHI_IMAGES, DEFAULT_CONFIG_WEB } from '../data/umashiImagenes';
import type { EstadoLocalLima } from './cartaTypes';

export interface HeroSectionProps {
  config: ConfiguracionWeb;
  estadoLocal: EstadoLocalLima;
  hasTopBanner: boolean;
  onOpenReservaModal: () => void;
  totalPlatos?: number;
}

function cleanCopyText(value: string): string {
  return value.replace(/\s*[—–-]+\s*/g, ' ').trim();
}

function cleanDeliveryRange(value: string): string {
  return value.replace(/\s*[—–-]+\s*/g, ' a ').trim();
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  config,
  estadoLocal,
  hasTopBanner,
  onOpenReservaModal: _onOpenReservaModal,
  totalPlatos,
}) => {
  const tiempoSinGuion = cleanDeliveryRange(
    config.tiempo_entrega_texto || DEFAULT_CONFIG_WEB.tiempo_entrega_texto || '25 a 35 min'
  );
  const heroTitulo = cleanCopyText(config.hero_titulo || DEFAULT_CONFIG_WEB.hero_titulo);
  const heroSubtitulo = cleanCopyText(
    config.hero_subtitulo || DEFAULT_CONFIG_WEB.hero_subtitulo
  );

  return (
    <section
      className={`w-full ${
        hasTopBanner ? 'pt-8 sm:pt-12' : 'pt-28 sm:pt-32'
      } pb-16 sm:pb-24 px-4 sm:px-8 max-w-7xl mx-auto transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Columna Izquierda */}
        <div className="lg:col-span-6 max-w-[680px] flex flex-col items-start text-left">
          <span
            className="caption-3 uppercase tracking-widest text-[#E2C285] mb-3 nikkei-hero-enter"
            style={{ '--hero-delay': '0ms' } as React.CSSProperties}
          >
            Cocina Nikkei en Salaverry
          </span>

          <h1
            className="max-w-[680px] hero-heading-gradient heading-3 sm:heading-2 lg:heading-1 text-balance nikkei-hero-enter"
            style={{ '--hero-delay': '80ms' } as React.CSSProperties}
          >
            {heroTitulo}
          </h1>

          <p
            className="max-w-[680px] body-3 sm:title-2 text-zinc-400 mt-4 text-pretty nikkei-hero-enter"
            style={{ '--hero-delay': '160ms' } as React.CSSProperties}
          >
            {heroSubtitulo}
          </p>

          {/* Señal de prueba real */}
          <div
            className="flex items-center gap-2.5 flex-wrap caption-3 text-zinc-400 mt-5 nikkei-hero-enter"
            style={{ '--hero-delay': '220ms' } as React.CSSProperties}
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  estadoLocal.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span className={estadoLocal.isOpen ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'}>
                {estadoLocal.isOpen
                  ? `Abierto · Cierra ${estadoLocal.cierreFmt}`
                  : `Cerrado · Abre ${estadoLocal.aperturaFmt}`}
              </span>
            </span>
            <span className="text-zinc-600">·</span>
            <span>Salón, recojo y delivery</span>
            <span className="text-zinc-600">·</span>
            <span>
              {typeof totalPlatos === 'number' && totalPlatos > 0
                ? `${totalPlatos} platos en carta`
                : `Preparación en ${tiempoSinGuion}`}
            </span>
          </div>

          {/* Único CTA primario above the fold */}
          <div
            className="w-full sm:w-auto nikkei-hero-enter"
            style={{ '--hero-delay': '140ms' } as React.CSSProperties}
          >
            <a
              href="#catalogo-carta"
              className="mt-8 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white button-md px-6 py-3 active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              <span>Ordenar ahora</span>
              <ArrowRight size={18} weight="bold" />
            </a>

            <p className="caption-4 text-zinc-400 mt-3 flex items-center gap-1.5">
              <CheckCircle size={14} weight="fill" className="text-[#E2C285] shrink-0" />
              <span>Pide para salón, recojo o delivery. Aceptamos Yape, tarjeta o efectivo.</span>
            </p>
          </div>
        </div>

        {/* Columna Derecha: Fotografía limpia sin overlays ni gradientes */}
        <div className="lg:col-span-6 w-full nikkei-hero-image-enter">
          <div className="rounded-3xl bg-[#181818] border border-white/10 p-2">
            <div className="rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[16/10] bg-[#000000]">
              <img
                src={config.hero_imagen_url || UMASHI_IMAGES.hero}
                alt="Platter de makis nikkei y alitas de Umashi Makibar en Salaverry"
                className="w-full h-full object-cover"
                loading="eager"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
