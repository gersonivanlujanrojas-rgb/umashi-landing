import type { FestividadPublica } from '../types/landing';

/**
 * Obtiene la festividad pública actual según la fecha oficial en hora de Perú (America/Lima).
 * Soporta Aniversario Umashi (1-22 jul), Temporada Navideña (1 nov - 25 dic) y Año Nuevo (26-31 dic).
 */
export function obtenerFestividadPublicaPeru(fechaInput?: Date | string | number): FestividadPublica | null {
  let date: Date;

  if (fechaInput instanceof Date && !isNaN(fechaInput.getTime())) {
    date = fechaInput;
  } else if (typeof fechaInput === 'string' || typeof fechaInput === 'number') {
    const parsed = new Date(fechaInput);
    date = !isNaN(parsed.getTime()) ? parsed : new Date();
  } else {
    date = new Date();
  }

  // Extraemos año, mes y día en hora oficial de Perú (America/Lima)
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const parts = formatter.format(date).split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]); // 1..12
  const day = Number(parts[2]); // 1..31

  // 1. Del 1 al 22 de julio: Aniversario Umashi
  if (month === 7 && day <= 22) {
    const diasFaltantes = 22 - day;

    if (diasFaltantes === 0) {
      return {
        festividad: 'ANIVERSARIO',
        diasFaltantes: 0,
        titulo: '¡HOY CELEBRAMOS NUESTRO ANIVERSARIO UMASHI!',
        subtitulo: 'Gracias por ser parte de nuestra historia',
      };
    }

    if (diasFaltantes === 1) {
      return {
        festividad: 'ANIVERSARIO',
        diasFaltantes: 1,
        titulo: '¡FALTA 1 DÍA PARA NUESTRO ANIVERSARIO!',
        subtitulo: '22 de julio · Umashi Makibar',
      };
    }

    return {
      festividad: 'ANIVERSARIO',
      diasFaltantes,
      titulo: `¡FALTAN ${diasFaltantes} DÍAS PARA NUESTRO ANIVERSARIO!`,
      subtitulo: '22 de julio · Umashi Makibar',
    };
  }

  // 2. Del 1 nov al 25 dic: Temporada Navideña
  if (month === 11 || (month === 12 && day <= 25)) {
    const diasFaltantes = Math.round(
      (Date.UTC(year, 11, 25) - Date.UTC(year, month - 1, day)) / 86_400_000
    );

    if (diasFaltantes === 0) {
      return {
        festividad: 'NAVIDAD',
        diasFaltantes: 0,
        titulo: '¡FELIZ NAVIDAD!',
        subtitulo: 'Te desea la familia Umashi Makibar',
      };
    }

    if (diasFaltantes === 1) {
      return {
        festividad: 'NAVIDAD',
        diasFaltantes: 1,
        titulo: '¡FALTA 1 DÍA PARA NAVIDAD!',
        subtitulo: 'Celebra estas fiestas con nuestros makis y alitas',
      };
    }

    return {
      festividad: 'NAVIDAD',
      diasFaltantes,
      titulo: `¡FALTAN ${diasFaltantes} DÍAS PARA NAVIDAD!`,
      subtitulo: 'Celebra estas fiestas con nuestros makis y alitas',
    };
  }

  // 3. Del 26 al 31 dic: Temporada Fin de Año
  if (month === 12 && day >= 26) {
    const diasFaltantes = 32 - day;

    if (diasFaltantes === 1) {
      return {
        festividad: 'ANO_NUEVO',
        diasFaltantes: 1,
        titulo: '¡FALTA 1 DÍA PARA EL AÑO NUEVO!',
        subtitulo: 'Recibe el nuevo año con tus makis y alitas favoritos',
      };
    }

    return {
      festividad: 'ANO_NUEVO',
      diasFaltantes,
      titulo: `¡FALTAN ${diasFaltantes} DÍAS PARA EL AÑO NUEVO!`,
      subtitulo: 'Recibe el nuevo año con tus makis y alitas favoritos',
    };
  }

  // Fuera de temporada
  return null;
}
