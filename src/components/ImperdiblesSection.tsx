import React from 'react';
import { ArrowRight, ShareNetwork } from '@phosphor-icons/react';
import type { Producto } from '../types/landing';
import {
  getProductoImagen,
  isDefaultProductImage,
  UMASHI_IMAGES,
} from '../data/umashiImagenes';
import { RevealBox } from '../hooks/useScrollReveal';
import {
  getChoiceGroups,
  formatProductoDescripcion,
  getBeverageTempRequirement,
} from './cartaUtils';
import { UmashiStamp } from './UmashiStamp';

const FALLBACK_ALITAS_SABORES = [
  'BBQ',
  'Acevichada',
  'Mango Habanero',
  'Maracuyá',
  'BBQ Picante',
  'Al Ajo',
  'Chimichurri',
  'Tocino',
  'Al Olivo',
];

const MAKI_ESPECIALES_CHIPS = [
  'Acevichado',
  'Furay',
  'Umashi Roll',
  'Lomo Saltado',
  'Pulpo al Olivo',
  'Kazami',
  'California',
  'Chalaquita Roll',
  'Tartar de Langostinos',
  'A Lo Pobre',
  'Parrillero',
  'Umai Roll',
];

interface FlavorMarqueeProps {
  items: string[];
  chipClassName: string;
  durationSec?: number;
  ariaLabel: string;
}

const FlavorMarquee: React.FC<FlavorMarqueeProps> = ({
  items,
  chipClassName,
  durationSec = 28,
  ariaLabel,
}) => (
  <div className="nikkei-marquee-viewport mt-5" aria-label={ariaLabel}>
    <div
      className="nikkei-marquee-track"
      style={{ '--marquee-duration': `${durationSec}s` } as React.CSSProperties}
    >
      <div className="nikkei-marquee-group">
        {items.map((item) => (
          <span key={item} className={`shrink-0 whitespace-nowrap ${chipClassName}`}>
            {item}
          </span>
        ))}
      </div>
      <div className="nikkei-marquee-group nikkei-marquee-group--clone" aria-hidden="true">
        {items.map((item) => (
          <span key={`${item}-clone`} className={`shrink-0 whitespace-nowrap ${chipClassName}`}>
            {item}
          </span>
        ))}
      </div>
    </div>
  </div>
);

export interface ImperdiblesSectionProps {
  productosDestacados: Producto[];
  onProductAction: (prod: Producto) => void;
  onShareProduct: (prod: Producto) => void;
  onExploreCategory?: (catId: string) => void;
  saboresMakis?: string[];
  saboresAlitas?: string[];
}

function cleanDescriptionCopy(text: string): string {
  return text.replace(/\s+[—–-]+\s+/g, ', ').trim();
}

function CornerWavesOrnament({ className = '' }: { className?: string }) {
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

export const ImperdiblesSection: React.FC<ImperdiblesSectionProps> = ({
  productosDestacados,
  onProductAction,
  onShareProduct,
  onExploreCategory,
  saboresMakis,
  saboresAlitas,
}) => {
  if (productosDestacados.length === 0) return null;

  const makisList =
    saboresMakis && saboresMakis.length > 0 ? saboresMakis : MAKI_ESPECIALES_CHIPS;
  const saboresList =
    saboresAlitas && saboresAlitas.length > 0 ? saboresAlitas : FALLBACK_ALITAS_SABORES;

  return (
    <section
      id="promociones"
      className="nikkei-paper-surface w-full scroll-mt-[116px] sm:scroll-mt-[128px] text-[#111111] border-b border-black/12"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-16">
        {/* Bloque editorial doble: las 2 especialidades de la casa (Makis y Alitas) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7 pb-12 mb-12 border-b border-black/12">
          {/* Tarjeta 1 — Makis al momento */}
          <RevealBox variant="left" delay={0} className="h-full min-w-0">
            <div className="h-full bg-[#141414] text-[#F4EFE6] border border-black/20 rounded-xl p-6 sm:p-8 relative overflow-hidden shadow-[0_14px_34px_rgba(17,17,17,0.12)] flex flex-col justify-between gap-6 hover:-translate-y-0.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
              <CornerWavesOrnament className="text-white opacity-[0.06]" />

              <div className="relative z-10 min-w-0">
                <span className="font-mono-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#E51B1B]">
                  MAKIS &amp; BARCOS
                </span>
                <h2 className="font-display heading-4 sm:heading-3 text-white mt-2">
                  Rollos frescos, preparados al instante
                </h2>
                <p className="body-4 text-[#C8C2B8] mt-2.5 leading-relaxed">
                  Tablas de 10 cortes, combimakis y barcos de hasta 120 cortes.
                </p>

                <FlavorMarquee
                  items={makisList}
                  durationSec={Math.max(28, Math.round(makisList.length * 2.2))}
                  ariaLabel="Sabores de makis destacados"
                  chipClassName="px-3 py-1 rounded-full border border-white/15 bg-white/[0.07] text-[#F4EFE6] text-xs font-medium"
                />
              </div>

              <div className="relative z-10 pt-2">
                <button
                  type="button"
                  onClick={() => onExploreCategory?.('MAKIS')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white button-sm px-6 py-3 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(229,27,27,0.3)] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer group"
                >
                  <span>Ver makis</span>
                  <ArrowRight
                    size={15}
                    weight="bold"
                    className="transition-transform duration-300 group-hover:translate-x-0.5"
                  />
                </button>
              </div>
            </div>
          </RevealBox>

          {/* Tarjeta 2 — Alitas en salsas de la casa */}
          <RevealBox variant="right" delay={90} className="h-full min-w-0">
            <div className="h-full bg-gradient-to-br from-[#D91919] to-[#B01313] text-white border border-[#9E1111]/30 rounded-xl p-6 sm:p-8 relative overflow-hidden shadow-[0_14px_34px_rgba(217,25,25,0.22)] flex flex-col justify-between gap-6 hover:-translate-y-0.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
              <CornerWavesOrnament className="text-white opacity-[0.1]" />

              <div className="relative z-10 min-w-0">
                <span className="font-mono-ui text-xs font-semibold uppercase tracking-[0.14em] text-white/80">
                  ALITAS &amp; SALSAS
                </span>
                <h2 className="font-display heading-4 sm:heading-3 text-white mt-2">
                  Alitas en salsas de la casa
                </h2>
                <p className="body-4 text-[#FFF1ED] mt-2.5 leading-relaxed">
                  Porciones personales, mix, familiares y barcos de hasta 110 alitas bañadas al instante.
                </p>

                <FlavorMarquee
                  items={saboresList}
                  durationSec={Math.max(24, Math.round(saboresList.length * 2.4))}
                  ariaLabel="Salsas de alitas disponibles"
                  chipClassName="px-3 py-1 rounded-full border border-white/25 bg-black/20 text-white text-xs font-medium"
                />
              </div>

              <div className="relative z-10 pt-2">
                <button
                  type="button"
                  onClick={() => onExploreCategory?.('ALITAS')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#111111] hover:bg-[#000000] text-white button-sm px-6 py-3 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer group"
                >
                  <span>Ver alitas</span>
                  <ArrowRight
                    size={15}
                    weight="bold"
                    className="transition-transform duration-300 group-hover:translate-x-0.5"
                  />
                </button>
              </div>
            </div>
          </RevealBox>
        </div>

        {/* Cabecera editorial limpia con línea animada */}
        <RevealBox className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <h2 className="font-display heading-3 sm:heading-2 text-[#111111]">
                Imperdibles
              </h2>
              <UmashiStamp size="sm" />
            </div>
            <p className="text-sm sm:text-base text-[#524E47]">
              Makis, alitas crocantes y combos preparados al momento
            </p>
          </div>
          <div aria-hidden="true" className="nikkei-rule-draw h-px w-full bg-black/12 mt-6" />
        </RevealBox>

        <div className="flex flex-col">
          {productosDestacados.map((promo, idx) => {
            const isEven = idx % 2 === 0;
            const tieneEleccion = getChoiceGroups(promo).length > 0;
            const requiereTempBebida = getBeverageTempRequirement(
              promo,
              productosDestacados
            ).required;
            const resumenReal = cleanDescriptionCopy(formatProductoDescripcion(promo));
            const imgSrc = getProductoImagen(promo);
            const isDefaultImg = isDefaultProductImage(imgSrc);
            const revealDelay = Math.min(idx * 90, 180);

            return (
              <div
                key={promo.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-12 items-center py-8 sm:py-10 border-b border-black/10 last:border-b-0"
              >
                {/* Fotografía a sangre con revelado de cortina + zoom inverso */}
                <RevealBox
                  variant={isEven ? 'left' : 'right'}
                  delay={revealDelay}
                  className={`md:col-span-6 ${isEven ? 'md:order-1' : 'md:order-2'}`}
                >
                  <div
                    onClick={() => onProductAction(promo)}
                    className={`nikkei-photo-curtain rounded-xl overflow-hidden aspect-[4/3] cursor-pointer group ${
                      isDefaultImg ? 'bg-[#E51B1B]' : 'bg-[#111111]'
                    }`}
                  >
                    <div className="w-full h-full nikkei-photo-zoom">
                      <img
                        src={imgSrc}
                        alt={promo.nombre}
                        className={`w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isDefaultImg
                            ? 'object-contain group-hover:scale-[1.03]'
                            : 'object-cover group-hover:scale-[1.04]'
                        }`}
                        loading="lazy"
                        onError={(e) => {
                          if (e.currentTarget.src.endsWith(UMASHI_IMAGES.productoDefault)) return;
                          e.currentTarget.src = UMASHI_IMAGES.productoDefault;
                          e.currentTarget.style.objectFit = 'contain';
                          e.currentTarget.style.backgroundColor = '#E51B1B';
                        }}
                      />
                    </div>
                  </div>
                </RevealBox>

                {/* Información editorial del plato */}
                <RevealBox
                  variant={isEven ? 'right' : 'left'}
                  delay={revealDelay + 60}
                  className={`md:col-span-6 flex flex-col items-start ${
                    isEven ? 'md:order-2' : 'md:order-1'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-3 gap-3">
                    <span className="font-mono-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#E51B1B] truncate">
                      {promo.etiqueta_web || promo.categoria}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onShareProduct(promo);
                      }}
                      aria-label={`Compartir ${promo.nombre}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-black/15 hover:border-black/40 text-[#111111] caption-3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer shrink-0"
                    >
                      <ShareNetwork size={14} weight="bold" />
                      <span>Compartir</span>
                    </button>
                  </div>

                  <h3
                    onClick={() => onProductAction(promo)}
                    className="font-display heading-5 sm:heading-4 text-[#111111] hover:text-[#E51B1B] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                  >
                    {promo.nombre}
                  </h3>

                  <p className="body-3 text-[#524E47] mt-3 max-w-md">
                    {resumenReal}
                  </p>

                  <div className="flex items-center gap-5 mt-6 flex-wrap">
                    <span className="font-mono-ui text-2xl font-semibold text-[#111111]">
                      S/ {Number(promo.precio).toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onProductAction(promo)}
                      className="rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white button-sm px-6 py-3 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(229,27,27,0.3)] active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                    >
                      {promo.nombre.toLowerCase().includes('barco')
                        ? 'Armar barco'
                        : tieneEleccion
                        ? 'Elegir sabores'
                        : requiereTempBebida
                        ? 'Elegir'
                        : 'Agregar al pedido'}
                    </button>
                  </div>
                </RevealBox>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
