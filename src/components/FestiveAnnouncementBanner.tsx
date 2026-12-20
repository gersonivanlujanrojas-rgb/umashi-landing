import React from 'react';
import { X } from '@phosphor-icons/react';
import type { ConfiguracionWeb, FestividadPublica } from '../types/landing';
import { obtenerFestividadPublicaPeru } from '../utils/festividadPublica';

export interface FestiveAnnouncementBannerProps {
  config: ConfiguracionWeb;
  festividadActual?: FestividadPublica | null;
  dismissed?: boolean;
  onDismiss?: () => void;
}

function cleanBannerCopy(text?: string | null): string {
  if (!text) return '';
  return text.replace(/\s*[—–-]+\s*/g, ' ').trim();
}

export const FestiveAnnouncementBanner: React.FC<FestiveAnnouncementBannerProps> = ({
  config,
  festividadActual,
  dismissed = false,
  onDismiss,
}) => {
  if (config.banner_activo === false || dismissed) {
    return null;
  }

  const customText = config.banner_texto?.trim();
  const festivo = !customText ? (festividadActual ?? obtenerFestividadPublicaPeru()) : null;

  if (!customText && !festivo) {
    return null;
  }

  const isCustom = Boolean(customText);
  const badgeLabel = isCustom
    ? 'Aviso'
    : festivo?.festividad === 'ANIVERSARIO'
    ? 'Aniversario'
    : festivo?.festividad === 'NAVIDAD'
    ? 'Navidad'
    : 'Fin de año';

  const titulo = cleanBannerCopy(isCustom ? customText : festivo?.titulo);

  return (
    <div className="pointer-events-none absolute top-[124px] sm:top-[136px] inset-x-0 z-20 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto flex justify-start">
        <div
          role="status"
          className="pointer-events-auto inline-flex items-center gap-2 max-w-full rounded-full bg-[#0D0D0D]/60 backdrop-blur-md border border-white/15 pl-3.5 pr-1.5 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.35)] nikkei-float-pill-enter"
        >
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full bg-[#E51B1B] shrink-0"
          />
          <span className="hidden sm:inline font-mono-ui text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E51B1B] shrink-0">
            {badgeLabel}
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-white/30 text-xs shrink-0">
            ·
          </span>
          <span className="text-xs font-medium text-[#F4EFE6] truncate">
            {titulo}
          </span>
          <button
            type="button"
            onClick={() => onDismiss?.()}
            aria-label="Ocultar anuncio"
            className="w-6 h-6 rounded-full hover:bg-white/12 text-white/60 hover:text-white flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0 ml-0.5"
          >
            <X size={13} weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
};
