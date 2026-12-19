import React from 'react';
import { Megaphone, Sparkle, X } from '@phosphor-icons/react';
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
    ? 'Aviso Oficial'
    : festivo?.festividad === 'ANIVERSARIO'
    ? 'Aniversario Umashi'
    : festivo?.festividad === 'NAVIDAD'
    ? 'Temporada Navideña'
    : 'Fin de Año';

  const titulo = cleanBannerCopy(isCustom ? customText : festivo?.titulo);
  const subtitulo = cleanBannerCopy(isCustom ? null : festivo?.subtitulo);

  return (
    <div className="pt-[74px] sm:pt-[86px] pb-3 px-4 sm:px-8 max-w-7xl mx-auto w-full">
      <div className="rounded-xl bg-[#161616] border border-white/10 px-4 py-3 flex items-center justify-between gap-3 text-left">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-lg bg-[#272727] border border-white/10 flex items-center justify-center shrink-0">
            {isCustom ? (
              <Megaphone size={18} weight="fill" className="text-[#E51B1B]" />
            ) : (
              <Sparkle size={18} weight="fill" className="text-[#E51B1B]" />
            )}
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-[#E51B1B]/20 border border-[#E51B1B]/40 text-[#F4EFE6] caption-4 font-semibold uppercase tracking-wider">
                {badgeLabel}
              </span>
              <span className="body-4 font-semibold text-white">
                {titulo}
              </span>
            </div>
            {subtitulo && (
              <p className="caption-3 text-[#A8A29E] mt-0.5 line-clamp-2 sm:line-clamp-1">
                {subtitulo}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDismiss?.()}
          aria-label="Ocultar anuncio"
          className="w-8 h-8 rounded-full bg-[#272727] hover:bg-[#313131] text-zinc-400 hover:text-white flex items-center justify-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer shrink-0"
        >
          <X size={16} weight="bold" />
        </button>
      </div>
    </div>
  );
};
