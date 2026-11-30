import React from 'react';
import {
  ShoppingBag,
  ArrowRight,
  CalendarBlank,
  MapPin,
  Clock,
  BookOpen,
  ArrowSquareOut,
  X,
} from '@phosphor-icons/react';
import type { ConfiguracionWeb, LegalTopicId } from '../types/landing';
import { UMASHI_IMAGES, UMASHI_GOOGLE_MAPS, DEFAULT_CONFIG_WEB } from '../data/umashiImagenes';
import type { EstadoLocalLima } from './cartaTypes';

export interface PublicHeaderDrawerProps {
  isScrolled: boolean;
  isNavDrawerOpen: boolean;
  onOpenNavDrawer: () => void;
  onCloseNavDrawer: () => void;
  totalCartItems: number;
  subtotalCart: number;
  onOpenCartDrawer: () => void;
  config: ConfiguracionWeb;
  estadoLocal: EstadoLocalLima;
  filterPills: { id: string; label: string; matchCategorias: string[] }[];
  activeCategory: string;
  onSelectCategory: (catId: string) => void;
  onOpenLegal: (topic: LegalTopicId) => void;
  onOpenReservaModal: () => void;
  activeSection?: string;
}

const DESKTOP_NAV_LINKS = [
  { id: 'promociones', href: '#promociones', label: 'Imperdibles' },
  { id: 'como-funciona', href: '#como-funciona', label: 'Cómo pedir' },
  { id: 'catalogo-carta', href: '#catalogo-carta', label: 'Nuestra carta' },
  { id: 'preguntas-frecuentes', href: '#preguntas-frecuentes', label: 'Preguntas' },
  { id: 'ubicacion-footer', href: '#ubicacion-footer', label: 'Ubicación' },
];

const MOBILE_NAV_LINKS = [
  { id: 'catalogo-carta-cta', href: '#catalogo-carta', label: 'Ordenar ahora', isPrimary: true },
  { id: 'promociones', href: '#promociones', label: 'Imperdibles', isPrimary: false },
  { id: 'como-funciona', href: '#como-funciona', label: 'Cómo pedir', isPrimary: false },
  { id: 'catalogo-carta', href: '#catalogo-carta', label: 'Nuestra carta', isPrimary: false },
  { id: 'preguntas-frecuentes', href: '#preguntas-frecuentes', label: 'Preguntas frecuentes', isPrimary: false },
  { id: 'ubicacion-footer', href: '#ubicacion-footer', label: 'Ubicación', isPrimary: false },
];

function cleanAddressText(value: string): string {
  return value.replace(/\s*[—–-]+\s*/g, ', ').trim();
}

function cleanScheduleText(value: string): string {
  return value.replace(/\s*[—–-]+\s*/g, ' a ').trim();
}

export const PublicHeaderDrawer: React.FC<PublicHeaderDrawerProps> = ({
  isScrolled,
  isNavDrawerOpen,
  onOpenNavDrawer,
  onCloseNavDrawer,
  totalCartItems,
  subtotalCart,
  onOpenCartDrawer,
  config,
  estadoLocal,
  filterPills,
  activeCategory,
  onSelectCategory,
  onOpenLegal,
  onOpenReservaModal,
  activeSection,
}) => {
  const isSectionActive = (id: string) =>
    activeSection === id || activeSection === `#${id}`;

  const direccionLimpia = cleanAddressText(
    config.direccion_texto || UMASHI_GOOGLE_MAPS.address
  );
  const horarioLimpio = cleanScheduleText(
    config.horario_texto || DEFAULT_CONFIG_WEB.horario_texto
  );

  return (
    <>
      {/* Barra de navegación flotante centrada */}
      <header className="fixed top-4 inset-x-0 z-40 px-4 sm:px-6 pointer-events-none">
        <div
          className={`pointer-events-auto mx-auto w-full max-w-5xl rounded-2xl bg-[#181818]/85 backdrop-blur-md border px-4 py-2 flex items-center justify-between gap-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isScrolled
              ? 'border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.65)]'
              : 'border-white/10'
          }`}
        >
          {/* Izquierda: Toggle animado + Marca UMASHI */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => (isNavDrawerOpen ? onCloseNavDrawer() : onOpenNavDrawer())}
              aria-label={isNavDrawerOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
              aria-expanded={isNavDrawerOpen}
              className="lg:hidden w-9 h-9 rounded-xl text-zinc-300 hover:text-white hover:bg-[#272727] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer flex flex-col items-center justify-center gap-1.5"
            >
              <span
                className={`block w-5 h-0.5 rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isNavDrawerOpen ? 'translate-y-1 rotate-45' : ''
                }`}
              />
              <span
                className={`block w-5 h-0.5 rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isNavDrawerOpen ? '-translate-y-1 -rotate-45' : ''
                }`}
              />
            </button>

            <a
              href="#"
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <img
                alt="UMASHI Logo"
                className="h-8 w-8 rounded-full object-contain bg-[#000000] border border-white/10 p-0.5 shrink-0"
                src={UMASHI_IMAGES.logo}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/umashi-app-icon-192.png';
                }}
              />
              <div className="flex flex-col leading-none">
                <span className="title-3 font-semibold text-white tracking-tight">
                  UMASHI
                </span>
                <span className="caption-5 text-zinc-400 mt-0.5">
                  Salaverry
                </span>
              </div>
            </a>
          </div>

          {/* Centro: Enlaces Desktop */}
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-1"
          >
            {DESKTOP_NAV_LINKS.map((link) => {
              const active = isSectionActive(link.id);
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={active ? 'location' : undefined}
                  className={`body-5 font-medium rounded-lg px-3 py-1.5 whitespace-nowrap transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active
                      ? 'text-white bg-[#272727]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={onOpenReservaModal}
              className={`body-5 font-medium rounded-lg px-3 py-1.5 whitespace-nowrap inline-flex items-center gap-1.5 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                isSectionActive('reservas')
                  ? 'text-white bg-[#272727]'
                  : 'text-[#E2C285] hover:text-white'
              }`}
            >
              <CalendarBlank size={15} weight="bold" />
              <span>Reservas</span>
            </button>
          </nav>

          {/* Derecha: Estado abierto/cerrado + Botón bolsa */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:inline-flex items-center gap-2 caption-4 text-zinc-400 font-medium whitespace-nowrap">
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
            </div>

            <button
              type="button"
              aria-label="Ver pedido"
              onClick={onOpenCartDrawer}
              className={`relative h-9 px-3 rounded-xl border flex items-center justify-center gap-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                totalCartItems > 0
                  ? 'bg-[#272727] border-[#D91A2A]/60 text-white'
                  : 'bg-[#1F1F1F] hover:bg-[#272727] border-white/10 text-zinc-200 hover:text-white'
              }`}
            >
              <ShoppingBag size={18} weight={totalCartItems > 0 ? 'fill' : 'regular'} />
              {totalCartItems > 0 && (
                <>
                  <span className="hidden sm:inline font-mono-ui caption-3 text-[#E2C285]">
                    S/ {subtotalCart.toFixed(2)}
                  </span>
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#D91A2A] text-white caption-5 font-bold flex items-center justify-center font-mono-ui">
                    {totalCartItems}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Menú Móvil Full-Height Oscuro con entrada escalonada */}
      {isNavDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menú de Navegación"
          className="fixed inset-0 z-50 bg-[#000000]/95 backdrop-blur-xl flex flex-col justify-between p-6 overflow-y-auto custom-scrollbar"
        >
          <div className="max-w-2xl w-full mx-auto flex flex-col gap-6">
            {/* Cabecera del panel móvil */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <img
                  alt="UMASHI Logo"
                  className="h-8 w-8 rounded-full object-contain bg-[#181818] border border-white/10 p-0.5"
                  src={UMASHI_IMAGES.logo}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/umashi-app-icon-192.png';
                  }}
                />
                <div className="flex flex-col leading-none">
                  <span className="title-3 font-semibold text-white">UMASHI</span>
                  <span className="caption-5 text-zinc-400 mt-0.5">Salaverry</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onCloseNavDrawer}
                aria-label="Cerrar menú"
                className="w-10 h-10 rounded-xl bg-[#181818] hover:bg-[#272727] border border-white/10 text-white flex items-center justify-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
              >
                <X size={20} weight="bold" />
              </button>
            </div>

            {/* Enlaces principales con entrada escalonada */}
            <nav aria-label="Menú móvil" className="flex flex-col gap-2">
              {MOBILE_NAV_LINKS.map((item, index) => {
                const delayMs = Math.min(index * 60, 360);
                const active = !item.isPrimary && isSectionActive(item.id);

                if (item.isPrimary) {
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={onCloseNavDrawer}
                      style={{ '--nav-delay': `${delayMs}ms` } as React.CSSProperties}
                      className="mobile-nav-link-enter w-full rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-white px-4 py-3.5 flex items-center justify-between button-md transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    >
                      <span>{item.label}</span>
                      <ArrowRight size={20} weight="bold" />
                    </a>
                  );
                }

                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={onCloseNavDrawer}
                    style={{ '--nav-delay': `${delayMs}ms` } as React.CSSProperties}
                    className={`mobile-nav-link-enter rounded-xl px-4 py-3 title-2 font-medium flex items-center justify-between transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      active
                        ? 'bg-[#272727] text-white'
                        : 'text-zinc-200 hover:bg-[#181818] hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight size={18} className="text-zinc-500" />
                  </a>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  onCloseNavDrawer();
                  onOpenReservaModal();
                }}
                style={{ '--nav-delay': `${Math.min(MOBILE_NAV_LINKS.length * 60, 360)}ms` } as React.CSSProperties}
                className="mobile-nav-link-enter w-full text-left rounded-xl px-4 py-3 title-2 font-medium text-[#E2C285] hover:bg-[#181818] hover:text-white flex items-center justify-between transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
              >
                <span>Reservas para grupos</span>
                <CalendarBlank size={20} weight="bold" />
              </button>
            </nav>

            {/* Pills de categorías rápidas */}
            <div className="pt-4 border-t border-white/10">
              <span className="caption-4 uppercase tracking-wider text-zinc-400 font-semibold block mb-3">
                Explorar por categoría
              </span>
              <div className="flex flex-wrap gap-2">
                {filterPills.map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(pill.id);
                      onCloseNavDrawer();
                      document.getElementById('catalogo-carta')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`px-3.5 py-1.5 rounded-full caption-3 font-medium transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                      activeCategory === pill.id
                        ? 'bg-[#D91A2A] text-white'
                        : 'bg-[#181818] hover:bg-[#272727] text-zinc-300 border border-white/10'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Pie oscuro consistente del panel móvil */}
          <div className="max-w-2xl w-full mx-auto pt-6 mt-6 border-t border-white/10 space-y-4">
            <div className="space-y-2 caption-3 text-zinc-400">
              <div className="flex items-center gap-2">
                <MapPin size={16} weight="bold" className="text-[#E2C285] shrink-0" />
                <span>{direccionLimpia}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} weight="bold" className="text-[#E2C285] shrink-0" />
                <span>{horarioLimpio}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="caption-4 font-semibold text-zinc-400 uppercase tracking-wider mr-1">
                Redes:
              </span>
              <a
                href="https://www.facebook.com/share/1NpZXErynj/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Umashi Makibar"
                className="p-2 rounded-xl bg-[#181818] hover:bg-[#272727] border border-white/10 text-zinc-300 hover:text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                <svg aria-hidden="true" className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/umashi.makibar?psln=MTJpNHgwN2QzMGx6ZA=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Umashi Makibar"
                className="p-2 rounded-xl bg-[#181818] hover:bg-[#272727] border border-white/10 text-zinc-300 hover:text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                <svg aria-hidden="true" className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a
                href="https://www.tiktok.com/@umashi.makibar?_r=1&_t=ZS-9BNWWK1KAnH"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok Umashi Makibar"
                className="p-2 rounded-xl bg-[#181818] hover:bg-[#272727] border border-white/10 text-zinc-300 hover:text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                <svg aria-hidden="true" className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                </svg>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onCloseNavDrawer();
                  onOpenLegal('libro-reclamaciones');
                }}
                className="w-full py-3 px-4 rounded-xl bg-[#181818] hover:bg-[#272727] border border-white/10 text-zinc-200 hover:text-white button-sm flex items-center justify-between transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen size={16} weight="bold" className="text-[#E2C285]" />
                  <span>Libro de reclamaciones</span>
                </span>
                <span className="caption-5 uppercase font-semibold text-zinc-400">Oficial</span>
              </button>

              <a
                href={`https://wa.me/${(config.whatsapp_numero || '51917001876').replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-[#272727] hover:bg-[#313131] border border-white/10 text-white button-sm flex items-center justify-center gap-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
              >
                <span>Atención directa por WhatsApp</span>
                <ArrowSquareOut size={16} weight="bold" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
