import React from 'react';
import { ArrowDown, ArrowRight } from '@phosphor-icons/react';
import type { ConfiguracionWeb } from '../types/landing';
import { UMASHI_IMAGES, DEFAULT_CONFIG_WEB } from '../data/umashiImagenes';
import type { EstadoLocalLima } from './cartaTypes';

export interface HeroSectionProps {
  config: ConfiguracionWeb;
  estadoLocal: EstadoLocalLima;
  hasTopBanner: boolean;
  onOpenReservaModal: () => void;
  onExploreCategory?: (catId: string) => void;
  makisCount?: number;
  alitasCount?: number;
}

function cleanCopyText(value: string): string {
  return value.replace(/\s*[—–-]+\s*/g, ' ').trim();
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  config,
  estadoLocal,
  hasTopBanner,
  onOpenReservaModal,
  onExploreCategory,
  makisCount,
  alitasCount,
}) => {
  const heroTitulo = cleanCopyText(config.hero_titulo || DEFAULT_CONFIG_WEB.hero_titulo);
  const rawSubtitulo = (config.hero_subtitulo || '').trim();
  const useDefaultSubtitulo =
    !rawSubtitulo || /arma tu pedido en segundos|c[oó]digo r[aá]pido/i.test(rawSubtitulo);
  const dynamicDefaultSubtitulo =
    makisCount && alitasCount
      ? `${makisCount} sabores de makis, ${alitasCount} salsas de alitas y barcos hechos al instante. Pide por WhatsApp para salón, recojo o delivery.`
      : DEFAULT_CONFIG_WEB.hero_subtitulo;
  const heroSubtitulo = cleanCopyText(
    useDefaultSubtitulo ? dynamicDefaultSubtitulo : rawSubtitulo
  );

  return (
    <section className="nikkei-hero-parallax-wrap relative w-full min-h-[82svh] sm:min-h-[88svh] flex items-end bg-[#0D0D0D] overflow-clip">
      {/* Fotografía cinematográfica a sangre con parallax nativo al scroll */}
      <div aria-hidden="true" className="absolute inset-0 nikkei-hero-parallax-layer">
        <img
          src={config.hero_imagen_url || UMASHI_IMAGES.hero}
          alt="Platter de makis y alitas de Umashi Makibar en Salaverry"
          className="w-full h-full object-cover nikkei-hero-photo"
          loading="eager"
          fetchPriority="high"
        />
      </div>

      {/* Scrim editorial natural para legibilidad */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#0D0D0D] via-[#0D0D0D]/55 to-[#0D0D0D]/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#0D0D0D]/75 via-[#0D0D0D]/25 to-transparent"
      />

      {/* Contenido anclado abajo a la izquierda */}
      <div
        className={`relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 ${
          hasTopBanner ? 'pt-44 sm:pt-48' : 'pt-36 sm:pt-40'
        } pb-12 sm:pb-16 lg:pb-20`}
      >
        {/* Línea editorial minimalista de estado y ubicación */}
        <div
          className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5 text-xs sm:text-sm text-[#E8E3DA] mb-4 nikkei-hero-left"
          style={{ '--hero-delay': '0ms' } as React.CSSProperties}
        >
          <span className="inline-flex items-center gap-2 font-medium text-white">
            <span
              className={`w-2 h-2 rounded-full ${
                estadoLocal.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <span>
              {estadoLocal.isOpen
                ? `Abierto · Cierra ${estadoLocal.cierreFmt}`
                : `Cerrado · Abre ${estadoLocal.aperturaFmt}`}
            </span>
          </span>
          <span className="hidden sm:inline text-white/35" aria-hidden="true">·</span>
          <span className="text-[#C8C2B8]">Salaverry · Salón, recojo y delivery</span>
        </div>

        <h1
          className="font-display text-white text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-[-0.03em] leading-[0.98] max-w-3xl text-balance nikkei-headline-reveal"
          style={{ '--hero-delay': '80ms' } as React.CSSProperties}
        >
          {heroTitulo}
        </h1>

        <p
          className="max-w-xl mt-4 text-base sm:text-lg leading-relaxed text-[#E8E3DA] text-pretty nikkei-hero-left"
          style={{ '--hero-delay': '150ms' } as React.CSSProperties}
        >
          {heroSubtitulo}
        </p>

        {/* Botones de acción */}
        <div
          className="mt-8 flex flex-wrap items-center gap-3 nikkei-hero-left"
          style={{ '--hero-delay': '220ms' } as React.CSSProperties}
        >
          <a
            href="#catalogo-carta"
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white px-7 py-3.5 text-sm sm:text-base font-semibold active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group"
          >
            <span>Ver la carta</span>
            <ArrowRight
              size={18}
              weight="bold"
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </a>

          <button
            type="button"
            onClick={() => onExploreCategory?.('ALITAS')}
            className="rounded-full bg-white/10 hover:bg-[#E51B1B] border border-white/30 hover:border-[#E51B1B] backdrop-blur-sm text-white px-6 py-3.5 text-sm sm:text-base font-semibold active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
          >
            Ver alitas
          </button>

          <button
            type="button"
            onClick={onOpenReservaModal}
            className="rounded-full border border-white/20 hover:border-white/60 bg-black/25 backdrop-blur-sm text-[#E8E3DA] hover:text-white px-5 py-3.5 text-sm font-medium active:scale-[0.98] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
          >
            Reservar mesa
          </button>
        </div>

        <div className="mt-4 flex items-end justify-between gap-4">
          <p
            className="text-xs sm:text-sm text-[#C8C2B8] nikkei-hero-left"
            style={{ '--hero-delay': '270ms' } as React.CSSProperties}
          >
            Makis y alitas crocantes al momento · Yape, tarjeta o efectivo
          </p>

          <a
            href="#promociones"
            className="hidden md:flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#C8C2B8]/80 hover:text-white transition-colors duration-300 shrink-0"
          >
            <span>Desliza</span>
            <ArrowDown size={14} weight="bold" className="nikkei-scroll-cue text-[#E51B1B]" />
          </a>
        </div>
      </div>
    </section>
  );
};
