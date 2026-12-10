import React from 'react';
import { ShareNetwork } from '@phosphor-icons/react';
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

export interface ImperdiblesSectionProps {
  productosDestacados: Producto[];
  onProductAction: (prod: Producto) => void;
  onShareProduct: (prod: Producto) => void;
}

function cleanDescriptionCopy(text: string): string {
  return text.replace(/\s+[—–-]+\s+/g, ', ').trim();
}

export const ImperdiblesSection: React.FC<ImperdiblesSectionProps> = ({
  productosDestacados,
  onProductAction,
  onShareProduct,
}) => {
  if (productosDestacados.length === 0) return null;

  return (
    <section
      id="promociones"
      className="w-full scroll-mt-24 py-16 sm:py-24 px-4 sm:px-8 max-w-7xl mx-auto"
    >
      <RevealBox className="text-center max-w-xl mx-auto mb-14 sm:mb-20">
        <span className="caption-3 uppercase tracking-widest text-[#E2C285] block">
          Selección del chef
        </span>
        <h2 className="heading-4 sm:heading-3 text-white mt-2">
          Nuestros imperdibles
        </h2>
      </RevealBox>

      <div className="flex flex-col gap-12 sm:gap-20">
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
                  className="rounded-3xl bg-[#181818] border border-white/10 p-2 group cursor-pointer"
                >
                  <div
                    className={`rounded-2xl overflow-hidden aspect-[16/10] ${
                      isDefaultImg ? 'bg-[#E51B1B]' : 'bg-[#000000]'
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={promo.nombre}
                      className={`w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isDefaultImg
                          ? 'object-contain group-hover:scale-[1.03]'
                          : 'object-cover scale-[1.03] group-hover:scale-[1.07]'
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
              </div>

              {/* Información editorial del plato */}
              <div
                className={`md:col-span-6 flex flex-col items-start ${
                  isEven ? 'md:order-2' : 'md:order-1'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-2 gap-3">
                  <span className="caption-3 uppercase tracking-widest text-[#E2C285]">
                    {promo.etiqueta_web || promo.categoria}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onShareProduct(promo);
                    }}
                    aria-label={`Compartir ${promo.nombre}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#181818] hover:bg-[#1F1F1F] border border-white/10 hover:border-white/20 text-zinc-400 hover:text-[#E2C285] caption-3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                  >
                    <ShareNetwork size={14} weight="bold" />
                    <span>Compartir</span>
                  </button>
                </div>

                <h3
                  onClick={() => onProductAction(promo)}
                  className="heading-5 sm:heading-4 text-white hover:text-[#E2C285] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                >
                  {promo.nombre}
                </h3>

                <p className="body-3 text-zinc-400 mt-3 max-w-md">
                  {resumenReal}
                </p>

                <div className="flex items-center gap-5 mt-6 flex-wrap">
                  <span className="font-mono-ui title-1 font-semibold text-[#E2C285]">
                    S/ {Number(promo.precio).toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onProductAction(promo)}
                    className="rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white button-sm px-6 py-3 active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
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
              </div>
            </RevealBox>
          );
        })}
      </div>
    </section>
  );
};
