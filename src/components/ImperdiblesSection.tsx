import React from 'react';
import type { Producto } from '../types/landing';
import { getProductoImagen } from '../data/umashiImagenes';
import { RevealBox } from '../hooks/useScrollReveal';
import { getChoiceGroups, formatProductoDescripcion } from './cartaUtils';

export interface ImperdiblesSectionProps {
  productosDestacados: Producto[];
  onProductAction: (prod: Producto) => void;
  onShareProduct: (prod: Producto) => void;
}

export const ImperdiblesSection: React.FC<ImperdiblesSectionProps> = ({
  productosDestacados,
  onProductAction,
  onShareProduct,
}) => {
  if (productosDestacados.length === 0) return null;

  return (
    <>
      {/* ── SECCIÓN "NUESTROS IMPERDIBLES" (AKARI: FILAS ALTERNADAS FOTO / TEXTO) ── */}
      <section id="promociones" className="py-16 sm:py-24 px-5 sm:px-8 max-w-7xl mx-auto">
        <RevealBox className="text-center max-w-xl mx-auto mb-14 sm:mb-20">
          <span className="text-[11px] text-[#E2C285] uppercase tracking-[0.25em] font-semibold">
            Selección del Maestro
          </span>
          <h2 className="font-['Cormorant_Garamond',Georgia,serif] text-[34px] sm:text-[44px] leading-tight font-semibold text-[#F5F2EB] mt-1.5">
            Nuestros Imperdibles
          </h2>
        </RevealBox>

        <div className="flex flex-col gap-12 sm:gap-20">
          {productosDestacados.map((promo, idx) => {
            const isEven = idx % 2 === 0;
            const tieneEleccion = getChoiceGroups(promo).length > 0;
            const resumenReal = formatProductoDescripcion(promo);
            const imgSrc = getProductoImagen(promo);

            return (
              <RevealBox
                key={promo.id}
                delay={Math.min(idx * 90, 180)}
                className="grid grid-cols-1 md:grid-cols-12 gap-7 sm:gap-12 items-center"
              >
                {/* Fotografía del plato */}
                <div className={`md:col-span-6 ${isEven ? 'md:order-1' : 'md:order-2'}`}>
                  <div
                    onClick={() => onProductAction(promo)}
                    className="aspect-[16/10] rounded-3xl overflow-hidden bg-[#111217] relative group cursor-pointer shadow-2xl"
                  >
                    <img
                      src={imgSrc}
                      alt={promo.nombre}
                      className="w-full h-full object-cover scale-[1.04] group-hover:scale-108 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 ring-1 ring-inset ring-white/[0.08] rounded-3xl pointer-events-none" />
                  </div>
                </div>

                {/* Información editorial del plato */}
                <div
                  className={`md:col-span-6 flex flex-col items-start ${
                    isEven ? 'md:order-2' : 'md:order-1'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#E2C285]">
                      {promo.etiqueta_web || promo.categoria}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onShareProduct(promo);
                      }}
                      aria-label={`Compartir ${promo.nombre}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-[#E2C285] text-xs transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">share</span>
                      <span className="text-[11px] font-medium">Compartir</span>
                    </button>
                  </div>

                  <h3
                    onClick={() => onProductAction(promo)}
                    className="font-['Cormorant_Garamond',Georgia,serif] text-[30px] sm:text-[38px] leading-[1.12] font-semibold text-[#E2C285] hover:text-[#F5F2EB] transition-colors cursor-pointer"
                  >
                    {promo.nombre}
                  </h3>

                  <p className="text-[14px] leading-relaxed text-zinc-300 mt-3 max-w-md">
                    {resumenReal}
                  </p>

                  <div className="flex items-center gap-5 mt-6 flex-wrap">
                    <span className="text-[22px] font-semibold text-[#F5F2EB] tabular-nums">
                      S/ {Number(promo.precio).toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onProductAction(promo)}
                      className="px-6 py-2.5 rounded-full bg-[#D91A2A] hover:bg-[#B91C1C] text-white text-[13px] font-semibold shadow-[0_4px_16px_rgba(217,26,42,0.3)] transition-all cursor-pointer"
                    >
                      {promo.nombre.toLowerCase().includes('barco')
                        ? 'Armar Barco'
                        : tieneEleccion
                        ? 'Elegir Sabores'
                        : 'Agregar al Pedido'}
                    </button>
                  </div>
                </div>
              </RevealBox>
            );
          })}
        </div>
      </section>

      {/* ── MICRO-INTERLUDIO POÉTICO NIKKEI (GUIÑO MAIDO #FILOSOFIA) ── */}
      <RevealBox
        as="section"
        id="filosofia"
        className="py-16 sm:py-24 border-y border-white/[0.05] text-center max-w-3xl mx-auto px-6 my-8"
      >
        <div className="w-10 h-[2px] bg-[#840828] mx-auto mb-6" />
        <p className="font-['Cormorant_Garamond',Georgia,serif] italic text-[26px] sm:text-[34px] text-[#F5F2EB] leading-snug">
          &ldquo;La precisión japonesa encuentra el fuego peruano.&rdquo;
        </p>
        <p className="text-[13px] sm:text-[14px] text-zinc-400 mt-4 leading-relaxed max-w-xl mx-auto font-normal">
          Cortes preparados al instante y salsas artesanales en Salaverry — pensados para sorprender desde el primer bocado.
        </p>
      </RevealBox>
    </>
  );
};
