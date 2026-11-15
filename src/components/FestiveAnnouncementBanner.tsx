import React from 'react';
import type { ConfiguracionWeb, FestividadPublica } from '../types/landing';
import { obtenerFestividadPublicaPeru } from '../utils/festividadPublica';

export interface FestiveAnnouncementBannerProps {
  config: ConfiguracionWeb;
  festividadActual?: FestividadPublica | null;
  dismissed?: boolean;
  onDismiss?: () => void;
}

export const FestiveAnnouncementBanner: React.FC<FestiveAnnouncementBannerProps> = ({
  config,
  festividadActual,
  dismissed = false,
  onDismiss,
}) => {
  // Si el banner está desactivado manualmente o descartado en sesión
  if (config.banner_activo === false || dismissed) {
    return null;
  }

  const customText = config.banner_texto?.trim();
  const festivo = !customText ? (festividadActual ?? obtenerFestividadPublicaPeru()) : null;

  // Si no hay texto personalizado ni festividad vigente
  if (!customText && !festivo) {
    return null;
  }

  const isCustom = Boolean(customText);
  const badgeLabel = isCustom
    ? 'Aviso Oficial'
    : festivo?.festividad === 'ANIVERSARIO'
    ? 'Aniversario Umashi'
    : festivo?.festividad === 'NAVIDAD'
    ? 'Temporada Navideña'
    : 'Fin de Año';

  const titulo = isCustom ? customText : festivo?.titulo;
  const subtitulo = isCustom ? null : festivo?.subtitulo;

  return (
    <div className="pt-20 sm:pt-22 px-4 sm:px-8 max-w-7xl mx-auto w-full">
      <div className="relative rounded-2xl border border-[#E2C285]/35 bg-gradient-to-r from-[#14161D] via-[#211419] to-[#14161D] px-4 py-3 sm:px-6 sm:py-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.6)] flex items-center justify-between gap-3 text-left overflow-hidden">
        {/* Adorno sutil ensō */}
        <div className="absolute -left-10 -top-10 w-28 h-28 rounded-full border border-[#D91A2A]/20 pointer-events-none" />

        <div className="flex items-center gap-3 sm:gap-4 min-w-0 z-10 flex-1">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#09090B] border border-[#E2C285]/30 flex items-center justify-center shrink-0 shadow-inner">
            <span className="material-symbols-outlined text-[#E2C285] text-lg sm:text-xl">
              {isCustom ? 'campaign' : 'celebration'}
            </span>
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-full bg-[#D91A2A]/20 border border-[#D91A2A]/40 text-[#E2C285] text-[10px] font-bold uppercase tracking-wider">
                {badgeLabel}
              </span>
              <span className="text-[12px] sm:text-[13px] font-bold text-[#F5F2EB] leading-snug tracking-tight">
                {titulo}
              </span>
            </div>
            {subtitulo && (
              <p className="text-[11px] sm:text-xs text-zinc-300 mt-0.5 line-clamp-2 sm:line-clamp-1 font-normal">
                {subtitulo}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDismiss?.()}
          aria-label="Ocultar anuncio"
          className="z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-base">close</span>
        </button>
      </div>
    </div>
  );
};
