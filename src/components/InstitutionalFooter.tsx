import React from 'react';
import {
  MapPin,
  Phone,
  Clock,
  Globe,
  QrCode,
  CreditCard,
  Money,
  ArrowSquareOut,
  CalendarBlank,
  BookOpen,
  Code,
  WhatsappLogo,
} from '@phosphor-icons/react';
import type { ConfiguracionWeb, LegalTopicId } from '../types/landing';
import { UMASHI_IMAGES, UMASHI_GOOGLE_MAPS, DEFAULT_CONFIG_WEB } from '../data/umashiImagenes';
import { RevealBox } from '../hooks/useScrollReveal';

export interface InstitutionalFooterProps {
  config: ConfiguracionWeb;
  onOpenLegal: (topic: LegalTopicId) => void;
  onOpenReservaModal: () => void;
  hideMapIframe?: boolean;
}

function cleanAddressText(value: string): string {
  return value.replace(/\s*[—–-]+\s*/g, ', ').trim();
}

function cleanScheduleText(value: string): string {
  return value.replace(/\s*[—–-]+\s*/g, ' a ').trim();
}

function resolveCleanEmbedUrl(raw?: string | null): string {
  const trimmed = raw?.trim();
  if (
    !trimmed ||
    trimmed.includes('0x91ad19005c950a2b') ||
    trimmed.includes('UMAI%20MAKIS')
  ) {
    return UMASHI_GOOGLE_MAPS.embedUrl;
  }
  return trimmed;
}

export const InstitutionalFooter: React.FC<InstitutionalFooterProps> = ({
  config,
  onOpenLegal,
  onOpenReservaModal,
  hideMapIframe = false,
}) => {
  const googlePlaceUrl =
    config.google_maps_place_url?.trim() || UMASHI_GOOGLE_MAPS.placeUrl;
  const googleEmbedUrl = resolveCleanEmbedUrl(config.google_maps_embed_url);

  const direccionLimpia = cleanAddressText(
    config.direccion_texto || UMASHI_GOOGLE_MAPS.address
  );
  const horarioLimpio = cleanScheduleText(
    config.horario_texto || DEFAULT_CONFIG_WEB.horario_texto
  );

  const footerNavLinks = [
    { href: '#promociones', label: 'Imperdibles del chef' },
    { href: '#como-funciona', label: 'Cómo pedir' },
    { href: '#catalogo-carta', label: 'Nuestra carta' },
    { href: '#preguntas-frecuentes', label: 'Preguntas frecuentes' },
    { href: '#filosofia', label: 'Espíritu nikkei' },
    { href: '#ubicacion-footer', label: 'Ubícanos en Salaverry' },
  ];

  return (
    <footer
      id="ubicacion-footer"
      className="relative z-0 w-full scroll-mt-24 px-4 sm:px-8 pt-14 pb-28 lg:pb-16 bg-[#131209] border-t border-white/10 flex flex-col gap-10 mt-16"
    >
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-stretch">
        {/* Columna Izquierda: Información de Contacto y Marca */}
        <RevealBox delay={0} className="lg:col-span-6 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <img
                src={UMASHI_IMAGES.logo}
                alt="UMĀSHI Maki Bar"
                className="h-11 sm:h-12 w-auto rounded-xl object-contain bg-[#E51B1B] ring-1 ring-white/15 shadow-md shadow-red-600/20"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/umashi-logo.jpg';
                }}
              />
              <span className="px-2.5 py-0.5 rounded-full bg-[#181818] border border-white/10 text-zinc-300 caption-3 uppercase">
                Salaverry
              </span>
            </div>
            <p className="body-6 text-zinc-400 max-w-lg">
              Makis nikkei, alitas crocantes, barcos imperiales y pokes en Salaverry, Perú. Disfruta en nuestro salón, recoge en local o pide por delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-[#181818] border border-white/10 p-4 flex items-start gap-3">
              <MapPin size={20} weight="duotone" className="text-[#D91A2A] mt-0.5 shrink-0" />
              <div className="flex flex-col">
                <span className="caption-3 text-zinc-400 uppercase tracking-wider">
                  Dirección
                </span>
                <span className="body-5 text-white mt-0.5">
                  {direccionLimpia}
                </span>
              </div>
            </div>

            <a
              href={`https://wa.me/${(config.whatsapp_numero || '51917001876').replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl bg-[#181818] hover:bg-[#1F1F1F] border border-white/10 hover:border-emerald-500/40 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] p-4 flex items-start gap-3 group"
            >
              <Phone size={20} weight="duotone" className="text-emerald-400 mt-0.5 shrink-0" />
              <div className="flex flex-col">
                <span className="caption-3 text-zinc-400 uppercase tracking-wider">
                  Pedidos por WhatsApp
                </span>
                <span className="font-mono-ui body-4 text-emerald-400 tracking-wide group-hover:underline mt-0.5">
                  917 001 876
                </span>
              </div>
            </a>

            <div className="rounded-2xl bg-[#181818] border border-white/10 p-4 flex items-start gap-3">
              <Clock size={20} weight="duotone" className="text-[#E2C285] mt-0.5 shrink-0" />
              <div className="flex flex-col">
                <span className="caption-3 text-zinc-400 uppercase tracking-wider">
                  Horario de atención
                </span>
                <span className="body-5 text-white mt-0.5">
                  {horarioLimpio}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#181818] border border-white/10 p-4 flex flex-col gap-2.5">
              <div className="flex items-center gap-2">
                <Globe size={20} weight="duotone" className="text-[#E2C285] shrink-0" />
                <span className="caption-3 text-zinc-400 uppercase tracking-wider">
                  Síguenos
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://www.facebook.com/share/1NpZXErynj/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#313131] text-zinc-200 hover:text-white border border-white/10 hover:border-white/20 button-xsm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer group"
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#313131] text-zinc-200 hover:text-white border border-white/10 hover:border-white/20 button-xsm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer group"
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#313131] text-zinc-200 hover:text-white border border-white/10 hover:border-white/20 button-xsm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer group"
                >
                  <svg aria-hidden="true" className="w-3.5 h-3.5 fill-zinc-400 group-hover:fill-white transition-colors shrink-0" viewBox="0 0 24 24">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                  </svg>
                  <span>TikTok</span>
                </a>
              </div>
            </div>
          </div>

          {/* Medios de Pago */}
          <div className="flex flex-col gap-2.5 pt-1">
            <span className="caption-3 text-zinc-400 uppercase tracking-wider">
              Medios de pago aceptados
            </span>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1.5 rounded-xl bg-[#181818] border border-white/10 text-zinc-200 caption-3 flex items-center gap-1.5">
                <QrCode size={16} weight="duotone" className="text-[#E2C285]" />
                <span>Yape</span>
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[#181818] border border-white/10 text-zinc-200 caption-3 flex items-center gap-1.5">
                <CreditCard size={16} weight="duotone" className="text-[#E2C285]" />
                <span>Tarjeta débito o crédito</span>
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[#181818] border border-white/10 text-zinc-200 caption-3 flex items-center gap-1.5">
                <Money size={16} weight="duotone" className="text-[#E2C285]" />
                <span>Efectivo</span>
              </span>
            </div>
          </div>
        </RevealBox>

        {/* Columna Derecha: Tarjeta Google Maps (outer 24px - p-4 16px = 8px rounded-lg) */}
        <div className="lg:col-span-6 flex flex-col min-w-0">
          <div className="rounded-3xl bg-[#181818] border border-white/10 p-4 flex flex-col gap-3 h-full">
            <div className="flex items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2 min-w-0">
                <MapPin size={18} weight="duotone" className="text-[#D91A2A] shrink-0" />
                <span className="caption-3 uppercase tracking-wider text-zinc-200 truncate">
                  Cómo llegar · {direccionLimpia}
                </span>
              </div>
              <a
                href={googlePlaceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#313131] border border-white/10 hover:border-white/20 text-[#E2C285] caption-3 uppercase tracking-wider transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer shrink-0"
              >
                <span>Abrir en Maps</span>
                <ArrowSquareOut size={13} weight="bold" />
              </a>
            </div>

            <div className="relative w-full h-[300px] sm:h-[340px] lg:flex-1 lg:min-h-[320px] rounded-lg overflow-hidden isolate border border-white/10 bg-[#000000]">
              {!hideMapIframe && (
                <iframe
                  title="Ubicación de Umashi Makibar en Google Maps"
                  src={googleEmbedUrl}
                  className="absolute inset-0 w-full h-full border-0"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Franja Institucional: 2 Columnas */}
      <RevealBox delay={110} className="max-w-7xl mx-auto w-full pt-10 border-t border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16">
          {/* Columna 1: Acerca de Umashi */}
          <div className="flex flex-col gap-4">
            <span className="title-3 tracking-widest uppercase font-semibold text-[#E2C285]">
              Acerca de Umashi
            </span>
            <nav className="flex flex-col gap-2.5 caption-4 text-zinc-400">
              {footerNavLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="hover:text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center gap-2 group w-fit cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D91A2A] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="tracking-wider uppercase font-semibold">{item.label}</span>
                </a>
              ))}
              <button
                type="button"
                onClick={onOpenReservaModal}
                className="hover:text-emerald-400 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] flex items-center gap-2 group w-fit cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 opacity-80 group-hover:opacity-100 transition-opacity duration-300" />
                <span className="tracking-wider uppercase font-semibold text-emerald-400/90 group-hover:text-emerald-400">
                  Eventos o grupos (reservas)
                </span>
                <CalendarBlank size={14} weight="bold" className="text-emerald-400" />
              </button>
            </nav>
          </div>

          {/* Columna 2: Más información y Cumplimiento Legal */}
          <div className="flex flex-col gap-4">
            <span className="title-3 tracking-widest uppercase font-semibold text-[#E2C285]">
              Más información
            </span>

            <div className="flex flex-col gap-3">
              {/* Botón Emblema Libro de Reclamaciones */}
              <button
                type="button"
                onClick={() => onOpenLegal('libro-reclamaciones')}
                className="inline-flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#181818] hover:bg-[#1F1F1F] border border-white/10 hover:border-[#E2C285]/40 text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] group w-fit cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-[#272727] border border-white/10 flex items-center justify-center shrink-0">
                  <BookOpen size={18} weight="duotone" className="text-[#E2C285]" />
                </div>
                <div className="flex flex-col">
                  <span className="text-white button-xsm group-hover:text-[#E2C285] transition-colors duration-300">
                    Libro de reclamaciones
                  </span>
                  <span className="caption-5 text-zinc-400">Hoja virtual INDECOPI</span>
                </div>
              </button>

              <nav className="flex flex-col gap-2 caption-4 text-zinc-400">
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacidad-web')}
                  className="text-left hover:text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] w-fit cursor-pointer tracking-wider"
                >
                  Política de privacidad del sitio web
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('derechos-arco')}
                  className="text-left hover:text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] w-fit cursor-pointer tracking-wider"
                >
                  Derechos ARCO
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacidad-redes')}
                  className="text-left hover:text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] w-fit cursor-pointer tracking-wider"
                >
                  Política de privacidad redes sociales
                </button>
                {config.videovigilancia_activa !== false && (
                  <button
                    type="button"
                    onClick={() => onOpenLegal('videovigilancia')}
                    className="text-left hover:text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] w-fit cursor-pointer tracking-wider"
                  >
                    Política de videovigilancia
                  </button>
                )}
              </nav>
            </div>
          </div>
        </div>
      </RevealBox>

      {/* Copyright Institucional y Crédito GerLabs */}
      <div className="pt-6 border-t border-white/10 max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <span className="caption-5 text-zinc-500">
          © 2026 {config.razon_social || 'UMASHI MAKIBAR'}
          {config.ruc && !config.ruc.toLowerCase().includes('configurar') ? ` · RUC ${config.ruc}` : ''} · Salaverry, Perú. Todos los derechos reservados.
        </span>

        <a
          href={`https://api.whatsapp.com/send?phone=51969530731&text=${encodeURIComponent(
            'Hola GerLabs, vi la web de Umashi Makibar y me gustaría cotizar una página web o sistema para mi negocio.'
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#181818] hover:bg-[#1F1F1F] border border-white/10 hover:border-[#E2C285]/40 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] group"
        >
          <Code size={15} weight="bold" className="text-[#E2C285] shrink-0" />
          <span className="caption-5 text-zinc-400">
            Sistema y web por{' '}
            <strong className="text-white font-semibold group-hover:text-[#E2C285] transition-colors duration-300">
              GerLabs
            </strong>
          </span>
          <span className="text-zinc-600">·</span>
          <span className="inline-flex items-center gap-1 font-mono-ui caption-3 text-emerald-400">
            <WhatsappLogo size={14} weight="fill" className="shrink-0" />
            <span>969 530 731</span>
          </span>
        </a>
      </div>
    </footer>
  );
};
