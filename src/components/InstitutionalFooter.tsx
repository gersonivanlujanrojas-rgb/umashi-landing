import React from 'react';
import type { ConfiguracionWeb, LegalTopicId } from '../types/landing';
import { UMASHI_GOOGLE_MAPS, DEFAULT_CONFIG_WEB } from '../data/umashiImagenes';
import { RevealBox } from '../hooks/useScrollReveal';

export interface InstitutionalFooterProps {
  config: ConfiguracionWeb;
  onOpenLegal: (topic: LegalTopicId) => void;
  onOpenReservaModal: () => void;
}

export const InstitutionalFooter: React.FC<InstitutionalFooterProps> = ({
  config,
  onOpenLegal,
  onOpenReservaModal,
}) => {
  const googlePlaceUrl =
    config.google_maps_place_url?.trim() || UMASHI_GOOGLE_MAPS.placeUrl;
  const googleEmbedUrl =
    config.google_maps_embed_url?.trim() || UMASHI_GOOGLE_MAPS.embedUrl;

  return (
    <footer
      id="ubicacion-footer"
      className="px-5 sm:px-8 pt-12 pb-28 lg:pb-16 bg-[#111217] border-t border-white/[0.08] flex flex-col gap-10 mt-16 shadow-2xl"
    >
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-stretch">
        {/* Columna Izquierda: Información de Contacto y Marca */}
        <RevealBox delay={0} className="lg:col-span-6 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <span className="font-['Cormorant_Garamond',Georgia,serif] text-[26px] sm:text-[30px] text-[#F5F2EB] font-semibold tracking-tight">
                UMASHI MAKIBAR
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-300 text-[10px] uppercase font-semibold">
                Salaverry
              </span>
            </div>
            <p className="text-[13px] text-zinc-400 leading-relaxed max-w-lg">
              Makis nikkei, alitas crocantes, barcos imperiales y pokes en Salaverry, Perú. Disfruta en nuestro local acogedor o pide tu delivery express por WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-[#14161D] border border-white/[0.06] p-4 flex items-start gap-3 shadow-sm">
              <span className="material-symbols-outlined text-[#D91A2A] text-xl mt-0.5">
                location_on
              </span>
              <div className="flex flex-col">
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">
                  Dirección
                </span>
                <span className="text-[13px] text-white font-medium mt-0.5">
                  {config.direccion_texto || UMASHI_GOOGLE_MAPS.address}
                </span>
              </div>
            </div>

            <a
              href={`https://wa.me/${(config.whatsapp_numero || '51917001876').replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl bg-[#14161D] hover:bg-[#181A24] border border-white/[0.06] hover:border-emerald-500/30 transition-all p-4 flex items-start gap-3 shadow-sm group"
            >
              <span className="material-symbols-outlined text-emerald-400 text-xl mt-0.5">call</span>
              <div className="flex flex-col">
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">
                  Delivery WhatsApp
                </span>
                <span className="text-[13px] text-emerald-400 font-semibold tracking-wide group-hover:underline mt-0.5">
                  917 001 876
                </span>
              </div>
            </a>

            <div className="rounded-2xl bg-[#14161D] border border-white/[0.06] p-4 flex items-start gap-3 shadow-sm">
              <span className="material-symbols-outlined text-[#E2C285] text-xl mt-0.5">
                schedule
              </span>
              <div className="flex flex-col">
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">
                  Horario de atención
                </span>
                <span className="text-[13px] text-white font-medium mt-0.5">
                  {config.horario_texto || DEFAULT_CONFIG_WEB.horario_texto}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#14161D] border border-white/[0.06] p-4 flex flex-col gap-2.5 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#E2C285] text-xl">
                  public
                </span>
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">
                  Síguenos
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://www.facebook.com/share/1NpZXErynj/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111217] hover:bg-[#181A24] text-zinc-200 hover:text-white border border-white/[0.08] hover:border-white/20 text-xs font-semibold transition-all cursor-pointer shadow-sm group"
                >
                  <svg aria-hidden="true" className="w-3.5 h-3.5 fill-zinc-400 group-hover:fill-[#1877F2] transition-colors shrink-0" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  <span>Facebook</span>
                </a>
                <a
                  href="https://www.instagram.com/umashi.makibar?psln=MTJpNHgwN2QzMGx6ZA=="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111217] hover:bg-[#181A24] text-zinc-200 hover:text-white border border-white/[0.08] hover:border-white/20 text-xs font-semibold transition-all cursor-pointer shadow-sm group"
                >
                  <svg aria-hidden="true" className="w-3.5 h-3.5 fill-zinc-400 group-hover:fill-[#E1306C] transition-colors shrink-0" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                  <span>Instagram</span>
                </a>
                <a
                  href="https://www.tiktok.com/@umashi.makibar?_r=1&_t=ZS-9BNWWK1KAnH"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111217] hover:bg-[#181A24] text-zinc-200 hover:text-white border border-white/[0.08] hover:border-white/20 text-xs font-semibold transition-all cursor-pointer shadow-sm group"
                >
                  <svg aria-hidden="true" className="w-3.5 h-3.5 fill-zinc-400 group-hover:fill-white transition-colors shrink-0" viewBox="0 0 24 24">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                  </svg>
                  <span>TikTok</span>
                </a>
              </div>
            </div>
          </div>

          {/* Medios de Pago sin emojis */}
          <div className="flex flex-col gap-2 pt-1">
            <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">
              Medios de pago aceptados
            </span>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1.5 rounded-lg bg-[#14161D] border border-white/[0.08] text-zinc-200 text-[11px] font-medium flex items-center gap-1.5 shadow-sm">
                <span className="material-symbols-outlined text-[15px] text-[#E2C285]">qr_code_2</span>
                <span>Solo Yape (No Plin)</span>
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-[#14161D] border border-white/[0.08] text-zinc-200 text-[11px] font-medium flex items-center gap-1.5 shadow-sm">
                <span className="material-symbols-outlined text-[15px] text-[#E2C285]">credit_card</span>
                <span>Tarjeta Débito / Crédito</span>
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-[#14161D] border border-white/[0.08] text-zinc-200 text-[11px] font-medium flex items-center gap-1.5 shadow-sm">
                <span className="material-symbols-outlined text-[15px] text-[#E2C285]">payments</span>
                <span>Efectivo</span>
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Solo aceptamos Yape — no contamos con Plin.
            </p>
          </div>
        </RevealBox>

        {/* Columna Derecha: Tarjeta Obsidian Google Maps */}
        <RevealBox delay={90} className="lg:col-span-6 flex flex-col">
          <div className="rounded-3xl bg-[#14161D] border border-white/[0.08] p-4 flex flex-col gap-3 shadow-xl h-full">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-[#D91A2A] text-lg shrink-0">
                  place
                </span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-200 truncate">
                  Cómo llegar • {config.direccion_texto || UMASHI_GOOGLE_MAPS.address}
                </span>
              </div>
              <a
                href={googlePlaceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#111217] hover:bg-[#181A24] border border-white/[0.08] text-[#E2C285] text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
              >
                <span>Abrir en Maps</span>
                <span className="material-symbols-outlined text-xs">open_in_new</span>
              </a>
            </div>

            <div className="relative w-full flex-1 min-h-[280px] sm:min-h-[320px] rounded-2xl overflow-hidden border border-white/[0.06] bg-[#09090B]">
              <iframe
                title="Ubicación de UMAI MAKIS (makis y alitas) en Google Maps"
                src={googleEmbedUrl}
                className="w-full h-full min-h-[280px] sm:min-h-[320px] border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </RevealBox>
      </div>

      {/* ── FRANJA INSTITUCIONAL MAIDO × UMASHI (2 COLUMNAS BIEN ALINEADAS) ── */}
      <RevealBox delay={110} className="max-w-7xl mx-auto w-full pt-10 border-t border-white/[0.08]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16">
          {/* Columna 1: Acerca de Umashi */}
          <div className="flex flex-col gap-4">
            <span className="font-['Cormorant_Garamond',Georgia,serif] text-base tracking-[0.2em] uppercase font-bold text-[#E2C285]">
              Acerca de Umashi
            </span>
            <nav className="flex flex-col gap-2.5 text-xs text-zinc-400">
              <a
                href="#filosofia"
                className="hover:text-white transition-colors flex items-center gap-2 group w-fit cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#D91A2A] opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="tracking-wider uppercase font-semibold">Espíritu Nikkei</span>
              </a>
              <a
                href="#promociones"
                className="hover:text-white transition-colors flex items-center gap-2 group w-fit cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#D91A2A] opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="tracking-wider uppercase font-semibold">Imperdibles del Chef</span>
              </a>
              <a
                href="#catalogo-carta"
                className="hover:text-white transition-colors flex items-center gap-2 group w-fit cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#D91A2A] opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="tracking-wider uppercase font-semibold">Nuestra Carta</span>
              </a>
              <a
                href="#ubicacion-footer"
                className="hover:text-white transition-colors flex items-center gap-2 group w-fit cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#D91A2A] opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="tracking-wider uppercase font-semibold">Ubícanos en Salaverry</span>
              </a>
              <button
                type="button"
                onClick={onOpenReservaModal}
                className="hover:text-emerald-400 transition-colors flex items-center gap-2 group w-fit cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 opacity-80 group-hover:opacity-100 transition-opacity" />
                <span className="tracking-wider uppercase font-semibold text-emerald-400/90 group-hover:text-emerald-400">
                  Eventos o Grupos (Reservas)
                </span>
                <span className="material-symbols-outlined text-[14px]">calendar_month</span>
              </button>
            </nav>
          </div>

          {/* Columna 2: Más información y Cumplimiento Legal */}
          <div className="flex flex-col gap-4">
            <span className="font-['Cormorant_Garamond',Georgia,serif] text-base tracking-[0.2em] uppercase font-bold text-[#E2C285]">
              Más información
            </span>

            <div className="flex flex-col gap-3">
              {/* Botón Emblema Libro de Reclamaciones */}
              <button
                type="button"
                onClick={() => onOpenLegal('libro-reclamaciones')}
                className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#14161D] hover:bg-[#181A24] border border-white/[0.08] hover:border-[#E2C285]/40 text-left transition-all group w-fit cursor-pointer shadow-sm"
              >
                <div className="w-7 h-7 rounded-lg bg-[#09090B] border border-white/10 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none" stroke="#E2C285" strokeWidth="2">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" strokeLinecap="round" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" strokeLinecap="round" />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span className="text-white text-xs font-bold group-hover:text-[#E2C285] transition-colors">
                    Libro de reclamaciones
                  </span>
                  <span className="text-[10px] text-zinc-400">Hoja Virtual INDECOPI</span>
                </div>
              </button>

              <nav className="flex flex-col gap-2 text-xs text-zinc-400">
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacidad-web')}
                  className="text-left hover:text-white transition-colors w-fit cursor-pointer tracking-wider"
                >
                  Política de privacidad del sitio web
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('derechos-arco')}
                  className="text-left hover:text-white transition-colors w-fit cursor-pointer tracking-wider"
                >
                  Derechos ARCO
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacidad-redes')}
                  className="text-left hover:text-white transition-colors w-fit cursor-pointer tracking-wider"
                >
                  Política de privacidad redes sociales
                </button>
                {config.videovigilancia_activa !== false && (
                  <button
                    type="button"
                    onClick={() => onOpenLegal('videovigilancia')}
                    className="text-left hover:text-white transition-colors w-fit cursor-pointer tracking-wider"
                  >
                    Política de videovigilancia
                  </button>
                )}
              </nav>
            </div>
          </div>
        </div>
      </RevealBox>

      {/* Copyright Institucional con RUC dinámico */}
      <div className="text-center pt-4 border-t border-white/[0.04] max-w-7xl mx-auto w-full">
        <span className="text-[11px] text-zinc-500">
          © 2026 {config.razon_social || 'UMASHI MAKIBAR'}
          {config.ruc && !config.ruc.toLowerCase().includes('configurar') ? ` · RUC ${config.ruc}` : ''} · Salaverry, Perú. Todos los derechos reservados.
        </span>
      </div>
    </footer>
  );
};
