import React from 'react';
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
}) => {
  return (
    <>
      {/* ── TOP HEADER (MAIDO × AKARI: TRANSPARENTE EN REPOSO, SÓLIDO EN SCROLL) ── */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#09090B]/95 backdrop-blur-md border-b border-white/[0.06] shadow-[0_4px_24px_rgba(0,0,0,0.7)]'
            : 'bg-gradient-to-b from-[#09090B]/80 via-[#09090B]/40 to-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto h-18 sm:h-20 px-5 sm:px-8 flex items-center justify-between gap-4">
          {/* Izquierda: Hamburguesa Maido + Emblema Ensō UMASHI */}
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onOpenNavDrawer}
              aria-label="Abrir menú de navegación"
              className="p-2 -ml-2 rounded-xl text-zinc-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[24px]">menu</span>
            </button>

            <a
              href="#"
              className="flex items-center gap-2.5 text-left group cursor-pointer"
            >
              <div className="relative flex items-center justify-center">
                {/* Anillo ensō estilizado en borgoña Maido */}
                <div className="absolute inset-0 -m-1 rounded-full border border-[#840828]/70 pointer-events-none" />
                <img
                  alt="UMASHI Logo"
                  className="h-8 w-8 rounded-full object-contain bg-[#111217] p-0.5"
                  src={UMASHI_IMAGES.logo}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/umashi-app-icon-192.png';
                  }}
                />
              </div>
              <div className="flex flex-col">
                <span className="font-['Cormorant_Garamond',Georgia,serif] text-[22px] font-semibold tracking-tight text-[#F5F2EB] leading-none">
                  UMASHI
                </span>
                <span className="text-[10px] text-zinc-400 tracking-[0.18em] uppercase leading-none mt-1 font-medium">
                  Maki Bar · Salaverry
                </span>
              </div>
            </a>
          </div>

          {/* Centro: Enlaces limpios Desktop */}
          <nav className="hidden lg:flex items-center gap-8">
            <a
              href="#promociones"
              className="text-[13px] font-medium text-zinc-300 hover:text-white transition-colors tracking-wide"
            >
              Imperdibles
            </a>
            <a
              href="#catalogo-carta"
              className="text-[13px] font-medium text-zinc-300 hover:text-white transition-colors tracking-wide"
            >
              Nuestra Carta
            </a>
            <a
              href="#filosofia"
              className="text-[13px] font-medium text-zinc-300 hover:text-white transition-colors tracking-wide"
            >
              Filosofía
            </a>
            <a
              href="#ubicacion-footer"
              className="text-[13px] font-medium text-zinc-300 hover:text-white transition-colors tracking-wide"
            >
              Ubicación
            </a>
            <button
              type="button"
              onClick={onOpenReservaModal}
              className="text-[13px] font-medium text-[#E2C285] hover:text-[#F5F2EB] transition-colors tracking-wide flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">calendar_month</span>
              <span>Reservas</span>
            </button>
          </nav>

          {/* Derecha: Pill vivo de estado + Horario sereno + Botón Bolsa minimal */}
          <div className="flex items-center gap-3">
            <div className="hidden md:inline-flex items-center gap-2 text-xs text-zinc-400 font-medium">
              <span
                className={`w-2 h-2 rounded-full ${
                  estadoLocal.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span>{estadoLocal.etiqueta} · {estadoLocal.isOpen ? `Cierra ${estadoLocal.cierreFmt}` : `Abre ${estadoLocal.aperturaFmt}`}</span>
            </div>

            <button
              type="button"
              aria-label="Ver pedido"
              onClick={onOpenCartDrawer}
              className={`relative h-10 w-10 sm:w-auto sm:px-3.5 rounded-full border flex items-center justify-center sm:gap-2 text-zinc-200 hover:text-white transition-all cursor-pointer ${
                totalCartItems > 0
                  ? 'bg-[#14161D] border-[#D91A2A]/50 shadow-sm'
                  : 'bg-[#111217] hover:bg-[#14161D] border-white/[0.08]'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
              {totalCartItems > 0 && (
                <>
                  <span className="hidden sm:inline text-[12px] font-semibold text-[#E2C285] tabular-nums">
                    S/ {subtotalCart.toFixed(2)}
                  </span>
                  <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#D91A2A] text-white text-[11px] flex items-center justify-center font-bold shadow-md">
                    {totalCartItems}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ── MENÚ LATERAL TEXTURA PAPEL WASHI (MAIDO.PE SIGNATURE DRAWER) ── */}
      {isNavDrawerOpen && (
        <>
          <div
            onClick={onCloseNavDrawer}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 nikkei-backdrop-enter"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Menú de Navegación"
            className="fixed inset-y-0 left-0 z-50 w-[86vw] max-w-[360px] bg-[#F4F1EA] text-[#141414] shadow-2xl flex flex-col justify-between p-5 sm:p-6 nikkei-drawer-left-enter"
            style={{
              backgroundImage: 'radial-gradient(#dedbd3 1px, transparent 0)',
              backgroundSize: '20px 20px',
            }}
          >
            <div className="overflow-y-auto custom-scrollbar pr-1">
              {/* Header Drawer */}
              <div className="flex items-center justify-between pb-3.5 border-b border-black/15">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full border border-[#840828] flex items-center justify-center">
                    <span className="font-['Cormorant_Garamond',Georgia,serif] text-base font-bold text-[#840828]">U</span>
                  </div>
                  <span className="font-['Cormorant_Garamond',Georgia,serif] text-[20px] font-semibold tracking-tight text-[#141414]">
                    UMASHI
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCloseNavDrawer}
                  aria-label="Cerrar menú"
                  className="w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-[#141414] transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-xl">close</span>
                </button>
              </div>

              {/* Botón Principal: ORDENAR EN LÍNEA */}
              <div className="py-3.5 border-b border-black/15">
                <button
                  type="button"
                  onClick={() => {
                    onCloseNavDrawer();
                    document.getElementById('catalogo-carta')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full text-left font-['Cormorant_Garamond',Georgia,serif] text-[21px] font-bold text-[#D91A2A] hover:text-[#840828] transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>ORDENAR EN LÍNEA</span>
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </button>
              </div>

              {/* Enlaces principales editoriales */}
              <nav className="py-3.5 space-y-2 border-b border-black/15">
                <a
                  href="#promociones"
                  onClick={onCloseNavDrawer}
                  className="block font-['Cormorant_Garamond',Georgia,serif] text-[18px] font-semibold text-[#141414] hover:text-[#D91A2A] transition-colors"
                >
                  IMPERDIBLES DEL CHEF
                </a>
                <a
                  href="#catalogo-carta"
                  onClick={onCloseNavDrawer}
                  className="block font-['Cormorant_Garamond',Georgia,serif] text-[18px] font-semibold text-[#141414] hover:text-[#D91A2A] transition-colors"
                >
                  NUESTRA CARTA
                </a>
                <a
                  href="#filosofia"
                  onClick={onCloseNavDrawer}
                  className="block font-['Cormorant_Garamond',Georgia,serif] text-[18px] font-semibold text-[#141414] hover:text-[#D91A2A] transition-colors"
                >
                  ESPÍRITU NIKKEI
                </a>
                <a
                  href="#ubicacion-footer"
                  onClick={onCloseNavDrawer}
                  className="block font-['Cormorant_Garamond',Georgia,serif] text-[18px] font-semibold text-[#141414] hover:text-[#D91A2A] transition-colors"
                >
                  UBÍCANOS EN SALAVERRY
                </a>

                {/* Botón Reservas y Eventos */}
                <button
                  type="button"
                  onClick={() => {
                    onCloseNavDrawer();
                    onOpenReservaModal();
                  }}
                  className="w-full text-left block font-['Cormorant_Garamond',Georgia,serif] text-[18px] font-semibold text-[#840828] hover:text-[#D91A2A] transition-colors cursor-pointer"
                >
                  RESERVAS Y EVENTOS GRUPALES
                </button>
              </nav>

              {/* Subsección: Explorar por categoría */}
              <div className="py-3.5">
                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-black/50 block mb-2.5">
                  EXPLORAR POR CATEGORÍA
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {filterPills.map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => {
                        onSelectCategory(pill.id);
                        onCloseNavDrawer();
                        document.getElementById('catalogo-carta')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                        activeCategory === pill.id
                          ? 'bg-[#141414] text-white font-semibold'
                          : 'bg-black/5 hover:bg-black/10 text-[#141414]'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Pie del Drawer */}
            <div className="pt-4 border-t border-black/15 text-[11px] text-black/70 space-y-2 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-[#840828]">location_on</span>
                <span>{config.direccion_texto || UMASHI_GOOGLE_MAPS.address}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-[#840828]">schedule</span>
                <span>{config.horario_texto || DEFAULT_CONFIG_WEB.horario_texto}</span>
              </div>
              {/* Redes Sociales Verificadas en Washi Drawer */}
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[10px] font-bold text-black/50 uppercase tracking-wider">Redes:</span>
                <div className="flex items-center gap-1.5">
                  <a
                    href="https://www.facebook.com/share/1NpZXErynj/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook Umashi Makibar"
                    className="p-1.5 rounded-lg bg-black/5 hover:bg-black/10 text-[#141414] hover:text-[#1877F2] transition-colors"
                  >
                    <svg aria-hidden="true" className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </a>
                  <a
                    href="https://www.instagram.com/umashi.makibar?psln=MTJpNHgwN2QzMGx6ZA=="
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram Umashi Makibar"
                    className="p-1.5 rounded-lg bg-black/5 hover:bg-black/10 text-[#141414] hover:text-[#E1306C] transition-colors"
                  >
                    <svg aria-hidden="true" className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </a>
                  <a
                    href="https://www.tiktok.com/@umashi.makibar?_r=1&_t=ZS-9BNWWK1KAnH"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="TikTok Umashi Makibar"
                    className="p-1.5 rounded-lg bg-black/5 hover:bg-black/10 text-[#141414] hover:text-black transition-colors"
                  >
                    <svg aria-hidden="true" className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                    </svg>
                  </a>
                </div>
              </div>
              {/* Botón Acceso Rápido a Libro de Reclamaciones */}
              <button
                type="button"
                onClick={() => {
                  onCloseNavDrawer();
                  onOpenLegal('libro-reclamaciones');
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-black/5 hover:bg-black/10 text-[#141414] font-semibold text-xs flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#840828]">menu_book</span>
                  <span>Libro de reclamaciones</span>
                </div>
                <span className="text-[10px] uppercase font-bold text-black/50">Oficial</span>
              </button>
              <a
                href={`https://wa.me/${(config.whatsapp_numero || '51917001876').replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 w-full py-2.5 px-3 rounded-xl bg-[#141414] hover:bg-[#840828] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Atención directa por WhatsApp</span>
                <span className="material-symbols-outlined text-sm">open_in_new</span>
              </a>
            </div>
          </aside>
        </>
      )}
    </>
  );
};
