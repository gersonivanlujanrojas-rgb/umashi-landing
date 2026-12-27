import React from 'react';
import {
  MapPin,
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

const ALLOWED_GOOGLE_MAPS_HOSTS = new Set([
  'www.google.com',
  'maps.google.com',
  'google.com',
  'maps.app.goo.gl',
  'goo.gl',
]);

function sanitizeGoogleMapsUrl(
  raw: string | null | undefined,
  fallback: string
): string {
  const trimmed = raw?.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return fallback;
    if (!ALLOWED_GOOGLE_MAPS_HOSTS.has(parsed.hostname.toLowerCase())) {
      return fallback;
    }
    return parsed.toString();
  } catch {
    return fallback;
  }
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
  return sanitizeGoogleMapsUrl(trimmed, UMASHI_GOOGLE_MAPS.embedUrl);
}

export const InstitutionalFooter: React.FC<InstitutionalFooterProps> = ({
  config,
  onOpenLegal,
  onOpenReservaModal,
  hideMapIframe = false,
}) => {
  const googlePlaceUrl = sanitizeGoogleMapsUrl(
    config.google_maps_place_url,
    UMASHI_GOOGLE_MAPS.placeUrl
  );
  const googleEmbedUrl = resolveCleanEmbedUrl(config.google_maps_embed_url);

  const direccionLimpia = cleanAddressText(
    config.direccion_texto || UMASHI_GOOGLE_MAPS.address
  );
  const horarioLimpio = cleanScheduleText(
    config.horario_texto || DEFAULT_CONFIG_WEB.horario_texto
  );

  const footerNavLinks = [
    { href: '#promociones', label: 'Imperdibles' },
    { href: '#catalogo-carta', label: 'Nuestra carta' },
    { href: '#preguntas-frecuentes', label: 'Preguntas frecuentes' },
  ];

  return (
    <footer
      id="ubicacion-footer"
      className="nikkei-defer-section relative z-0 w-full scroll-mt-[116px] sm:scroll-mt-[128px] px-4 sm:px-8 pt-14 pb-8 lg:pb-10 bg-[#0D0D0D] border-t border-white/10 flex flex-col gap-10"
    >
      {/* Bloque superior: Contacto editorial + Mapa oscuro */}
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Columna izquierda */}
        <RevealBox variant="left" delay={0} className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center">
              <img
                src={UMASHI_IMAGES.logoRed}
                alt="UMĀSHI Maki Bar"
                className="h-12 sm:h-14 w-auto object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = UMASHI_IMAGES.logo;
                }}
              />
            </div>
            <p className="body-6 text-[#A8A29E] max-w-md">
              Makis, alitas crocantes y barcos preparados al momento en Salaverry.
            </p>
          </div>

          <dl className="border-y border-white/10 divide-y divide-white/10">
            <div className="py-3 flex items-baseline justify-between gap-4">
              <dt className="text-xs uppercase tracking-[0.14em] text-[#A8A29E] shrink-0">
                Dirección
              </dt>
              <dd className="text-sm text-[#F4EFE6] text-right">
                {direccionLimpia}
              </dd>
            </div>

            <div className="py-3 flex items-baseline justify-between gap-4">
              <dt className="text-xs uppercase tracking-[0.14em] text-[#A8A29E] shrink-0">
                Horario
              </dt>
              <dd className="text-sm text-[#F4EFE6] text-right">
                {horarioLimpio}
              </dd>
            </div>

            <div className="py-3 flex items-baseline justify-between gap-4">
              <dt className="text-xs uppercase tracking-[0.14em] text-[#A8A29E] shrink-0">
                WhatsApp
              </dt>
              <dd className="text-right">
                <a
                  href={`https://wa.me/${(config.whatsapp_numero || '51917001876').replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono-ui text-sm text-[#F4EFE6] hover:text-[#E51B1B] transition-colors inline-flex items-center gap-1.5"
                >
                  <WhatsappLogo size={15} weight="fill" className="text-[#E51B1B] shrink-0" />
                  <span>917 001 876</span>
                </a>
              </dd>
            </div>

            <div className="py-3 flex items-baseline justify-between gap-4">
              <dt className="text-xs uppercase tracking-[0.14em] text-[#A8A29E] shrink-0">
                Medios de pago
              </dt>
              <dd className="text-sm text-[#F4EFE6] text-right">
                Yape · Tarjeta · Efectivo
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <a
                href="https://www.facebook.com/share/1NpZXErynj/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Umashi Makibar"
                className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-[#E51B1B] border border-white/12 hover:border-[#E51B1B] text-[#F4EFE6] hover:text-white flex items-center justify-center transition-all duration-300 hover:-translate-y-0.5"
              >
                <svg aria-hidden="true" className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/umashi.makibar?psln=MTJpNHgwN2QzMGx6ZA=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Umashi Makibar"
                className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-[#E51B1B] border border-white/12 hover:border-[#E51B1B] text-[#F4EFE6] hover:text-white flex items-center justify-center transition-all duration-300 hover:-translate-y-0.5"
              >
                <svg aria-hidden="true" className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a
                href="https://www.tiktok.com/@umashi.makibar?_r=1&_t=ZS-9BNWWK1KAnH"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok Umashi Makibar"
                className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-[#E51B1B] border border-white/12 hover:border-[#E51B1B] text-[#F4EFE6] hover:text-white flex items-center justify-center transition-all duration-300 hover:-translate-y-0.5"
              >
                <svg aria-hidden="true" className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                </svg>
              </a>
            </div>

            <button
              type="button"
              onClick={onOpenReservaModal}
              className="rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2 hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
            >
              <CalendarBlank size={15} weight="bold" />
              <span>Reservar mesa</span>
            </button>
          </div>
        </RevealBox>

        {/* Columna derecha: Mapa oscuro integrado (pin fijo sin clics a locales cercanos) */}
        <RevealBox variant="right" delay={120} className="lg:col-span-7 flex flex-col min-w-0">
          <div className="relative w-full h-[300px] sm:h-[360px] lg:h-full lg:min-h-[380px] rounded-xl overflow-hidden isolate border border-white/12 bg-[#141414] group">
            {!hideMapIframe && (
              <iframe
                title="Ubicación de Umashi Makibar en Google Maps"
                src={googleEmbedUrl}
                tabIndex={-1}
                sandbox="allow-scripts allow-same-origin allow-popups"
                className="absolute inset-0 w-full h-full border-0 pointer-events-none select-none invert-[0.9] hue-rotate-180 brightness-[0.92] contrast-[0.95] saturate-[0.75]"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            )}

            <a
              href={googlePlaceUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Abrir ubicación de Umashi Makibar (${direccionLimpia}) en Google Maps`}
              className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E51B1B]"
            >
              <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E51B1B] group-hover:bg-[#C41414] text-white text-xs font-semibold shadow-lg transition-all duration-300 group-hover:-translate-y-0.5">
                <span>Cómo llegar</span>
                <ArrowSquareOut size={13} weight="bold" />
              </span>

              <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0D0D0D]/90 backdrop-blur-md border border-white/15 text-xs text-[#F4EFE6] max-w-[calc(100%-1.5rem)]">
                <MapPin size={14} weight="fill" className="text-[#E51B1B] shrink-0" />
                <span className="truncate">{direccionLimpia}</span>
              </span>
            </a>
          </div>
        </RevealBox>
      </div>

      {/* Franja institucional balanceada en 3 columnas */}
      <RevealBox
        delay={110}
        className="max-w-7xl mx-auto w-full pt-10 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8"
      >
        {/* Columna 1: Navegación */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          <span className="font-display text-xs tracking-[0.16em] uppercase font-semibold text-[#F4EFE6]">
            Navegación
          </span>
          <nav className="flex flex-col gap-2.5">
            {footerNavLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm text-[#A8A29E] hover:text-white transition-colors duration-200 flex items-center gap-2 group w-fit cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#E51B1B] opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                <span>{item.label}</span>
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenReservaModal}
              className="text-sm text-[#A8A29E] hover:text-white transition-colors duration-200 flex items-center gap-2 group w-fit cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#E51B1B] opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              <span>Reservas y eventos</span>
            </button>
          </nav>
        </div>

        {/* Columna 2: Legal y privacidad */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          <span className="font-display text-xs tracking-[0.16em] uppercase font-semibold text-[#F4EFE6]">
            Legal y privacidad
          </span>
          <nav className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => onOpenLegal('privacidad-web')}
              className="text-left text-sm text-[#A8A29E] hover:text-white transition-colors duration-200 w-fit cursor-pointer"
            >
              Política de privacidad
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('derechos-arco')}
              className="text-left text-sm text-[#A8A29E] hover:text-white transition-colors duration-200 w-fit cursor-pointer"
            >
              Derechos ARCO
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('privacidad-redes')}
              className="text-left text-sm text-[#A8A29E] hover:text-white transition-colors duration-200 w-fit cursor-pointer"
            >
              Privacidad redes sociales
            </button>
            {config.videovigilancia_activa !== false && (
              <button
                type="button"
                onClick={() => onOpenLegal('videovigilancia')}
                className="text-left text-sm text-[#A8A29E] hover:text-white transition-colors duration-200 w-fit cursor-pointer"
              >
                Política de videovigilancia
              </button>
            )}
          </nav>
        </div>

        {/* Columna 3: Atención al consumidor */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          <span className="font-display text-xs tracking-[0.16em] uppercase font-semibold text-[#F4EFE6]">
            Atención al consumidor
          </span>
          <button
            type="button"
            onClick={() => onOpenLegal('libro-reclamaciones')}
            className="rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/12 hover:border-[#E51B1B]/60 p-4 flex items-center gap-3.5 w-full sm:w-fit text-left transition-all hover:-translate-y-0.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-lg bg-[#161616] border border-white/10 flex items-center justify-center shrink-0">
              <BookOpen size={18} weight="duotone" className="text-[#E51B1B]" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-[#F4EFE6] group-hover:text-white transition-colors">
                Libro de reclamaciones
              </span>
              <span className="text-xs text-[#A8A29E]">Hoja virtual INDECOPI</span>
            </div>
          </button>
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
          className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-white/25 hover:-translate-y-0.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] group"
        >
          <Code size={15} weight="bold" className="text-[#E51B1B] shrink-0" />
          <span className="caption-5 text-[#A8A29E]">
            Sistema y web por{' '}
            <strong className="text-[#F4EFE6] font-semibold group-hover:text-white transition-colors duration-300">
              GerLabs
            </strong>
          </span>
          <span className="text-zinc-600">·</span>
          <span className="inline-flex items-center gap-1 font-mono-ui caption-3 text-[#F4EFE6] group-hover:text-[#E51B1B] transition-colors duration-300">
            <WhatsappLogo size={14} weight="fill" className="text-[#E51B1B] shrink-0" />
            <span>969 530 731</span>
          </span>
        </a>
      </div>

      {/* Firma tipográfica monumental */}
      <div
        aria-hidden="true"
        className="w-full max-w-7xl mx-auto overflow-clip select-none pointer-events-none pt-2 -mb-6 sm:-mb-10"
      >
        <p className="font-display font-black uppercase text-center leading-[0.82] tracking-[-0.04em] text-white/[0.045] text-[clamp(4.2rem,18vw,13.5rem)] whitespace-nowrap">
          UMĀSHI
        </p>
      </div>
    </footer>
  );
};
