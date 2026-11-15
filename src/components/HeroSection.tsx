import React from 'react';
import type { ConfiguracionWeb } from '../types/landing';
import { UMASHI_IMAGES, DEFAULT_CONFIG_WEB } from '../data/umashiImagenes';
import type { EstadoLocalLima } from './cartaTypes';

export interface HeroSectionProps {
  config: ConfiguracionWeb;
  estadoLocal: EstadoLocalLima;
  hasTopBanner: boolean;
  onOpenReservaModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  config,
  estadoLocal,
  hasTopBanner,
  onOpenReservaModal,
}) => {
  const tiempoEntrega = config.tiempo_entrega_texto || '25 - 35 min';

  return (
    <section
      className={`${
        hasTopBanner ? 'pt-6 sm:pt-8' : 'pt-28 sm:pt-32'
      } pb-16 sm:pb-24 px-5 sm:px-8 max-w-7xl mx-auto transition-all duration-300`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Columna Izquierda: Tipografía Serif + CTAs Píldora */}
        <div className="lg:col-span-5 flex flex-col items-start text-left">
          <span
            className="text-[11px] text-[#E2C285] font-semibold tracking-[0.25em] uppercase mb-2 nikkei-hero-enter"
            style={{ '--hero-delay': '0ms' } as React.CSSProperties}
          >
            Cocina Nikkei · Salaverry
          </span>

          <h1
            className="font-['Cormorant_Garamond',Georgia,serif] text-[40px] sm:text-[52px] lg:text-[58px] leading-[1.04] font-semibold text-[#F5F2EB] tracking-[-0.015em] nikkei-hero-enter"
            style={{ '--hero-delay': '80ms' } as React.CSSProperties}
          >
            {config.hero_titulo || DEFAULT_CONFIG_WEB.hero_titulo}
          </h1>

          <p
            className="text-[14px] sm:text-[15px] leading-relaxed text-zinc-300 mt-4 max-w-lg font-normal nikkei-hero-enter"
            style={{ '--hero-delay': '160ms' } as React.CSSProperties}
          >
            {config.hero_subtitulo || DEFAULT_CONFIG_WEB.hero_subtitulo}
          </p>

          {/* Línea informativa con estado vivo + tiempo de entrega estimado */}
          <div
            className="flex items-center gap-2 text-[12px] sm:text-[13px] text-zinc-400 font-medium mt-5 flex-wrap nikkei-hero-enter"
            style={{ '--hero-delay': '220ms' } as React.CSSProperties}
          >
            <span>Cortes al momento</span>
            <span className="text-white/20">·</span>
            <span>Delivery &amp; Local</span>
            <span className="text-white/20">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  estadoLocal.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span className={estadoLocal.isOpen ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'}>
                {estadoLocal.isOpen ? `Abierto · Cierra ${estadoLocal.cierreFmt}` : `Cerrado · Abre ${estadoLocal.aperturaFmt}`}
              </span>
            </span>
            <span className="text-white/20">·</span>
            <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#E2C285] text-[11px] font-semibold">
              Entrega ~{tiempoEntrega}
            </span>
          </div>

          {/* Botones Píldora AKARI + Reservas */}
          <div
            className="flex items-center gap-3.5 mt-8 flex-wrap w-full sm:w-auto nikkei-hero-enter"
            style={{ '--hero-delay': '280ms' } as React.CSSProperties}
          >
            <a
              href="#catalogo-carta"
              className="w-full sm:w-auto inline-flex py-3.5 px-8 rounded-full bg-[#D91A2A] hover:bg-[#B91C1C] text-white text-[14px] font-semibold items-center justify-center gap-2 shadow-[0_8px_24px_rgba(217,26,42,0.35)] active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>Ordenar en línea</span>
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </a>
            <a
              href="#promociones"
              className="w-full sm:w-auto inline-flex py-3.5 px-7 rounded-full border border-white/20 hover:border-white/50 bg-white/[0.02] text-[#F5F2EB] text-[14px] font-medium items-center justify-center transition-all cursor-pointer"
            >
              <span>Ver imperdibles</span>
            </a>
            <button
              type="button"
              onClick={onOpenReservaModal}
              className="w-full sm:w-auto inline-flex py-3.5 px-6 rounded-full border border-[#E2C285]/35 hover:border-[#E2C285] bg-[#E2C285]/10 text-[#E2C285] text-[14px] font-semibold items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">calendar_month</span>
              <span>Reservas &amp; Eventos</span>
            </button>
          </div>
        </div>

        {/* Columna Derecha: Imagen que Emerge Naturalmente del Fondo Oscuro */}
        <div className="lg:col-span-7 relative w-full nikkei-hero-image-enter">
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] overflow-hidden rounded-3xl bg-[#09090B]">
            <img
              src={config.hero_imagen_url || UMASHI_IMAGES.hero}
              alt="Platter Nikkei Umashi Makibar"
              className="w-full h-full object-cover scale-[1.03]"
              loading="eager"
            />
            {/* Viñeta suave en 4 lados hacia #09090B para fundirse en el canvas */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-transparent opacity-80 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#09090B]/60 via-transparent to-[#09090B]/60 pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  );
};
