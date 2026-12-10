import type { ConfiguracionWeb, Producto } from '../types/landing';
import { DEFAULT_DELIVERY_ZONAS_CONFIG } from '../utils/deliveryZones';

export const UMASHI_IMAGES = {
  logo: '/umashi-logo-oficial.png?v=4',
  hero: '/images/hero-nikkei.jpg',
  comboAntojo: '/images/combo-nikkei.jpg',
  barco32: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDC3qRxgfEYQBuWhZiDcREvUAjAXfu6sAykN4R30SKDtClugI-Rq5VulLImUHB0aa1TuzUztDs6irbjTn_0cn6IKAhD8M_QOug9PLdHdHZPrHmO365jn1_3oTvcTkF1UK7D-M7RfVArzPwbV_dDZWnxwkZxZm94vRM3M_7xlOnEZC0ikW-Jc8t5ayp8PWy9FuixCzVhL6AFd0BqovgId_x07FtW0ivuypSHDl2uIuc',
  barco45: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAfdKqvfLaffN5w5LxyKnOEzl8MnJ2xfU0VYmIXie5AOpJqlK8YfqOXilelKRmNkvjb3K5CFE4K-vwgaXhcI9RzI7T1C1N5TCx_OAgcckPLABgeOQl3UMd1xF_wRa4fVdXk4uSjlsNT_OlQIIiaIpecd7fJtW6BHq737f7VGnAiM-W_Z18ly4qTlanT_pgI0aNX7Vy8oWwQeD4fCasuIqrVJKvvjesn5WbUO9UXECg',
  makiAcevichado: '/images/acevichado-nikkei.jpg',
  makiFuray: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBik2a_knttDotRq29xpUhnbdYjHNGR0Dz6hVjpsj1FGn242gioBnJds_Yk5SBSW8_UODVZ5zAGsfiNp2DkSzO3fHVCs_EtYPRb7eN6t0A107NFQ-7cVoQKH0uw3IVqI0hFJ8mrtMPOzKkn-muWsfz9gbviBnlJhWUrYIKDWZA3y1F-Fg2M0tiC_6HLlvMGkwvvnYDF1RyVAlCoTGtZEhyCRqwchRdJmWaYqGNgL74',
  makiCalifornia: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAO4SoapPY3w8cdr6yC7-eYN9rIqHn81E_vI6AQ_lAJ-B1i-TkiFqvCgZRxvw-wyvzVAjfZTmVextNhg6L3T13Tx-z0_LVqMig_w6Frh7dPKDhwTgtqIbqF3CrMVW5l-DA6K5NAryE_gC2-hTLXC6hfenezVHyhyNzgCLPNeBcqQaAt9knqgheH8PnnC-bvSEkgZqcN1u_lRIEA5bK88hAaGk5vnf1pL5A2EUAz3sY',
  makiMaracuya: 'https://lh3.googleusercontent.com/aida-public/AB6AXuASkBkMwPov-HCflQMAbA9Qg0a3Tx20zpMMZcoause8dC1ankxqejFxwVrUUmIzY1BFHCit95Zur4vhN4nQabtIPw9wmbofxSheoWttw67ArZy9BJ32HsuAHrCxuosLGMoEqDxmRtYk3vuNM42MNWNheRGvUnKpOABcP5bVA0s2OYgHmzIYk1MfXoCC34rR2Il0IL0kvmwzB6n7N9FMODp63qj9cUhrLRXmOxy-DJM',
  makiLomo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBRks2S7E8_eAa58LHMLM28B7eN64payge2wIeLSxqgsL9oQ0jm7i6YjofspIEaDoFDee7u4AEvgQeNDGpTF70jRx2KCkXAxy6CXun-0DToBqJWRV5PAg_fKub0iTWR_3U4JctYdh-IYC05EIhGPUlsw0j6qrPKi2FcVp9ZP1PZb7KWofnmf8JFzgiTDEyGkIzbDub7lwkp68AsnBNzULh9ZPYXLt41ANEUr_9T1KM',
  makiTartar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBNRGTNpVVS1bJKK2L9pwsNRMe_4be5Vi3WRB-lJs-t08nM64g3hbVmQcAjouSUOJzhBk0rc-2fo4AlCvtut4xun-Hjv0b9hKRot8L58XKjA9t4hXqRc8H80ntkbSL-hvQdt2IhYZyacsGAG9y6tgEV-wh7AdQTliJXvjC1vFw2nzc_TEv0M1sJIpAT3gFyhv_5xirHAHN7k1jyhe92RIzrmYhOm3GHQB8LN_bNTag',
  makiPlatter: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCzeqGdyQPQkbpEBPSTLlFhh0ElmINV7FC6n8lsCrBO5Gahkuo5ngFf8VnEZy-YfqI-4K1stYNnrWXIa3zAP8igteFyx3WSVbovAej_BJLmhsbhnprXXteLP_NHlMcjBpXlQPrj0ZZnR302jjQlCXUm39VzZ_5lIJay447T0Z0vF313mRSNgl7C0reV7jRtcIC8cMo4b8eEQ0Lma1aHbB-Cap2h5V9bNdQrx_5MSdM',
  alitasMango: 'https://lh3.googleusercontent.com/aida-public/AB6AXuASVeoQc77tCQKIyjp72OrnCSeJ14kYemp7tKZytzeuGCU05qDRUrTpaTL9bEsFR_dE4jmijdbL_RkRpG0QXP1Ju2_bvvJVudIsQCHkn1Eb22mJyAYH2p_hYBLbRf88p0odC2muO-rmOi5kMpOWHU3g_SWHgJM_BD111Lu3RNfHY-0nNqFkELjJ9bmYwM5klIhgFci8LmBTuNd_6ZAQ9W_rHX9yQT_bR8ZE87xH4nM',
  alitasBbq: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB2WFC_bmdAA8EtP44Hed2Olld2bJrSs6bOLnH7YJF_V2fhh_RFxjH4jYAF0laq8PxROchbmizyE3f8GYr7z8jhI9EwOaG1HLPvwFLofsnbiWsaoXO6Guk6zGbijRpW4Xo_UKblSQYDvW3ttb4p2JwXHUqAX8SYSc9FowWb1bZQPlHIysh5QUttrdUDEqBROxLUha0uwE-qM77a0s7zIopF2Lp5YJzkpeOuexIlxwI',
  bebidas: '/images/bebidas-nikkei.jpg',
};

export function getProductoImagen(p: {
  id?: string | number;
  nombre: string;
  categoria?: string;
  categoria_id?: string | number;
  imagen_url?: string | null;
}): string {
  if (p.imagen_url && p.imagen_url.trim()) {
    return p.imagen_url.trim();
  }
  const n = p.nombre.toLowerCase();
  const cat = (p.categoria || '').toUpperCase();

  if (n.includes('combo')) return UMASHI_IMAGES.comboAntojo;
  if (n.includes('barco') && n.includes('alita')) return UMASHI_IMAGES.alitasMango;
  if (n.includes('barco 45') || n.includes('barco 90') || n.includes('barco 120')) return UMASHI_IMAGES.barco45;
  if (n.includes('barco')) return UMASHI_IMAGES.barco32;

  if (cat.includes('ALITA') || n.includes('alita') || n.includes('sabor ')) {
    if (n.includes('bbq') || n.includes('chimichurri') || n.includes('olivo') || n.includes('tocino')) {
      return UMASHI_IMAGES.alitasBbq;
    }
    return UMASHI_IMAGES.alitasMango;
  }

  if (
    cat.includes('JUGO') ||
    cat.includes('BEBIDA') ||
    cat.includes('GASEOSA') ||
    cat.includes('COCTEL') ||
    cat.includes('ALCOHOL') ||
    n.includes('coca') ||
    n.includes('inka') ||
    n.includes('fanta') ||
    n.includes('sprite') ||
    n.includes('agua') ||
    (!cat.includes('MAKI') && (n.includes('chicha') || n.includes('maracuy') || n.includes('limonada'))) ||
    n.includes('chilcano') ||
    n.includes('sour') ||
    n.includes('cerveza')
  ) {
    return UMASHI_IMAGES.bebidas;
  }
  if (n.includes('maki') && n.includes('maracuy')) {
    return UMASHI_IMAGES.makiMaracuya;
  }
  if (n.includes('balls') || cat.includes('EXTRA')) {
    return UMASHI_IMAGES.makiAcevichado;
  }
  if (n.includes('furay') || n.includes('chicken') || n.includes('crispy') || n.includes('tequeño')) {
    return UMASHI_IMAGES.makiFuray;
  }
  if (n.includes('california') || n.includes('saiji') || n.includes('kazami')) {
    return UMASHI_IMAGES.makiCalifornia;
  }
  if (n.includes('lomo') || n.includes('parrillero') || n.includes('pobre') || n.includes('pulpo')) {
    return UMASHI_IMAGES.makiLomo;
  }
  if (n.includes('tartar') || n.includes('chalaquita') || n.includes('picante') || n.includes('umashi') || n.includes('republic')) {
    return UMASHI_IMAGES.makiTartar;
  }
  if (cat.includes('POKE') || n.includes('poke')) {
    return UMASHI_IMAGES.makiPlatter;
  }

  return UMASHI_IMAGES.makiAcevichado;
}

export const DEFAULT_CONFIG_WEB: ConfiguracionWeb = {
  id: 1,
  abierto_manual: null,
  horario_texto: 'TODOS LOS DÍAS: 7:00 PM - 11:00 PM',
  whatsapp_numero: '51917001876',
  direccion_texto: 'Calle Gamarra 358 - Salaverry',
  hero_titulo: 'Los mejores Makis y Alitas en Salaverry',
  hero_subtitulo: 'Arma tu pedido en segundos, genera tu código rápido y envíalo directo a nuestro WhatsApp sin esperas.',
  hero_imagen_url: UMASHI_IMAGES.hero,
  google_maps_place_url: 'https://maps.app.goo.gl/aNkhpq57Tc1vkRUy5',
  google_maps_embed_url:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3948.7997395180696!2d-78.97636659999999!3d-8.222884!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x91ad19005c950a2b%3A0xe69be745eb09479b!2sUMAI%20MAKIS%20(makis%20y%20alitas)!5e0!3m2!1ses-419!2spe!4v1794583402631!5m2!1ses-419!2spe',
  razon_social: 'UMASHI MAKIBAR',
  ruc: 'Por configurar en Admin',
  correo_legal: 'contacto@umashimakibar.com',
  videovigilancia_activa: true,
  videovigilancia_dias: 30,
  banner_activo: true,
  banner_texto: null,
  tiempo_entrega_texto: '25 - 35 min',
  hora_apertura: '19:00',
  hora_cierre: '23:15',
  web3forms_access_key: null,
  delivery_zonas_config: DEFAULT_DELIVERY_ZONAS_CONFIG,
};

const OPTION_GROUP_LOWER_WORDS = new Set(['de', 'y', 'con', 'sin', 'del', 'la', 'el', 'los', 'las']);

function formatCleanCategoryPhrase(raw: string): string {
  const upper = raw.trim().toUpperCase();
  if (upper === 'SABORES DE ALITAS') return 'Sabores de alitas';
  if (upper === 'MAKIS') return 'Sabores de makis';
  if (upper === 'SABORES Y SALSAS ADICIONALES') return 'Salsas';

  return raw
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((word, idx) =>
      idx > 0 && OPTION_GROUP_LOWER_WORDS.has(word)
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(' ');
}

/**
 * Limpia nombres técnicos de grupos de opciones (ej. "Sabores de SABORES DE ALITAS" -> "Sabores de alitas").
 */
export function cleanOptionGroupLabel(
  nombreGrupo?: string | null,
  categoriaNombre?: string | null,
  cantidadMax?: number
): string {
  const rawGroup = (nombreGrupo || '').trim();
  if (rawGroup) {
    if (/^sabores\s+de\s+/i.test(rawGroup)) {
      let rest = rawGroup.replace(/^sabores\s+de\s+/i, '').trim();
      rest = rest.replace(/^sabores\s+de\s+/i, '').trim();
      const restUpper = rest.toUpperCase();
      if (restUpper === 'SABORES Y SALSAS ADICIONALES') {
        return 'Salsas';
      }
      if (restUpper === 'ALITAS' || restUpper === 'SABORES DE ALITAS') {
        return 'Sabores de alitas';
      }
      if (restUpper === 'MAKIS') {
        return 'Sabores de makis';
      }
      return `Sabores de ${rest.toLowerCase()}`;
    }

    const rawUpper = rawGroup.toUpperCase();
    if (
      rawUpper === 'SABORES DE ALITAS' ||
      rawUpper === 'MAKIS' ||
      rawUpper === 'SABORES Y SALSAS ADICIONALES'
    ) {
      return formatCleanCategoryPhrase(rawGroup);
    }

    return rawGroup;
  }

  const rawCat = (categoriaNombre || '').trim();
  if (rawCat) {
    return formatCleanCategoryPhrase(rawCat);
  }

  return `Elige ${cantidadMax || 1} opciones`;
}

/**
 * Genera el subtítulo descriptivo real de un producto basado en su descripción real de BD
 * o en sus reglas de selección reales (sin inventar ingredientes que no existen en el negocio).
 */
export function getProductoResumenReal(producto: Producto): string {
  if (producto.descripcion && producto.descripcion.trim()) {
    return producto.descripcion.trim().replace(/\+(\d)/g, '+ $1');
  }

  if (Number(producto.id) === 583 || producto.nombre.trim().toLowerCase() === 'combo antojo') {
    return '10 cortes de makis + 8 alitas (2 sabores) + 1 porción de papas + 1L de maracuyá';
  }

  const opciones = producto.opciones || [];
  if (opciones.length > 0) {
    const partes: string[] = [];
    const fijos: string[] = [];

    for (const op of opciones) {
      if (op.es_fijo) {
        if (op.producto_nombre) {
          const qty = Number(op.cantidad_max) || 1;
          const name = String(op.producto_nombre).trim();
          fijos.push(qty > 1 ? `${qty}x ${name}` : name);
        }
      } else {
        const label = cleanOptionGroupLabel(
          op.nombre_grupo,
          op.categoria_nombre,
          op.cantidad_max
        );
        partes.push(label);
      }
    }

    if (fijos.length > 0) {
      partes.push(`Incluye: ${fijos.join(' + ')}`);
    }

    if (partes.length > 0) {
      return partes.join(' • ');
    }
  }

  const cat = (producto.categoria || '').toUpperCase();
  if (cat === 'MAKIS') return 'Tabla de 10 cortes preparados al momento.';
  if (cat === 'ALITAS') return 'Porción de alitas preparadas al momento.';
  if (cat === 'POKES') return 'Bowl Nikkei preparado al momento.';
  if (cat === 'JUGOS') return 'Bebida natural refrescante.';
  if (cat === 'BEBIDAS CON ALCOHOL') return 'Coctelería de la casa.';
  if (cat === 'SABORES Y SALSAS ADICIONALES') return 'Adicional de salsa artesanal.';

  return producto.categoria;
}

export const UMASHI_GOOGLE_MAPS = {
  placeName: 'UMAI MAKIS (makis y alitas)',
  address: 'Calle Gamarra 358, Salaverry 13611',
  embedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3948.7997395180696!2d-78.97636659999999!3d-8.222884!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x91ad19005c950a2b%3A0xe69be745eb09479b!2sUMAI%20MAKIS%20(makis%20y%20alitas)!5e0!3m2!1ses-419!2spe!4v1794583402631!5m2!1ses-419!2spe',
  placeUrl: 'https://maps.app.goo.gl/aNkhpq57Tc1vkRUy5',
};
