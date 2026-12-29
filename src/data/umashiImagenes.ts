import type { ConfiguracionWeb, Producto } from '../types/landing';
import { DEFAULT_DELIVERY_ZONAS_CONFIG } from '../utils/deliveryZones';

export const UMASHI_IMAGES = {
  logo: '/umashi-logo-oficial.png?v=4',
  logoRed: '/umashi-logo-red.png?v=1',
  hero: '/images/hero-nikkei.jpg',
  productoDefault: '/images/umashi-producto-default.png?v=2',
};

const INVALID_PRODUCT_IMAGE_PATTERNS = [
  'instagram.com/p/',
  'instagram.com/reel/',
  'instagram.com/tv/',
  'facebook.com/share/',
  'tiktok.com/@',
  'youtube.com/watch',
];

export function isValidProductImageUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  const lower = trimmed.toLowerCase();
  if (INVALID_PRODUCT_IMAGE_PATTERNS.some((pattern) => lower.includes(pattern))) {
    return false;
  }

  return (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    trimmed.startsWith('/') ||
    lower.startsWith('data:image/')
  );
}

export function isDefaultProductImage(url?: string | null): boolean {
  if (!url || !url.trim()) return true;
  return url.trim() === UMASHI_IMAGES.productoDefault;
}

export const OFFICIAL_PRODUCT_PHOTOS: Record<string, string> = {
  'maki a lo pobre': '/images/productos/maki-a-lo-pobre.webp',
  'maki kazami': '/images/productos/maki-kazami.webp',
  'maki ika roll': '/images/productos/maki-ika-roll.webp',
  'ika roll': '/images/productos/maki-ika-roll.webp',
  'pulpo al olivo': '/images/productos/pulpo-al-olivo.webp',
  'tartar de langostinos': '/images/productos/tartar-de-langostinos.webp',
  'tataki de ajo': '/images/productos/tataki-de-ajo.webp',
  'umashi roll': '/images/productos/umashi-roll.webp',
  'poke chicken': '/images/productos/poke-chicken.webp',
  'hand roll': '/images/productos/hand-roll.webp',
  'hand roll mini': '/images/productos/hand-roll.webp',
  tequenos: '/images/productos/tequenos.webp',
  'umai club': '/images/productos/umai-club.webp',
  daiquiri: '/images/productos/daiquiri.webp',
  'mojito clasico': '/images/productos/mojito-clasico.webp',
  'mojito de maracuya': '/images/productos/mojito-de-maracuya.webp',
  '500ml maracuya frozen': '/images/productos/maracuya-500ml-frozen.webp?v=2',
  'maracuya frozen 500ml': '/images/productos/maracuya-500ml-frozen.webp?v=2',
  '500ml limonada frozen': '/images/productos/limonada-500ml-frozen.webp?v=2',
  'limonada frozen 500ml': '/images/productos/limonada-500ml-frozen.webp?v=2',
  'agua mineral': '/images/productos/agua-mineral.webp?v=2',
  'agua mineral 500ml': '/images/productos/agua-mineral.webp?v=2',
  'agua con gas': '/images/productos/agua-con-gas.webp?v=2',
  'agua con gas 500ml': '/images/productos/agua-con-gas.webp?v=2',
  aloe: '/images/productos/aloe.webp?v=2',
  'cerveza budweiser': '/images/productos/cerveza-budweiser.webp?v=2',
  'cerveza corona': '/images/productos/cerveza-corona.webp?v=2',
  chilcano: '/images/productos/chilcano.webp?v=2',
  'shot de tequila': '/images/productos/shot-de-tequila.webp',
  '1.5 l coca cola': '/images/productos/coca-cola-1-5l.webp?v=2',
  'coca-cola 1.5l': '/images/productos/coca-cola-1-5l.webp?v=2',
  'coca cola 1.5l': '/images/productos/coca-cola-1-5l.webp?v=2',
  '500 ml coca cola': '/images/productos/coca-cola-500ml.webp?v=2',
  'coca-cola 500ml': '/images/productos/coca-cola-500ml.webp?v=2',
  'coca cola 500ml': '/images/productos/coca-cola-500ml.webp?v=2',
  '500 ml fanta': '/images/productos/fanta-500ml.webp?v=4',
  'fanta 500ml': '/images/productos/fanta-500ml.webp?v=4',
  '1.5 l inca kola': '/images/productos/inka-kola-1-5l.webp?v=3',
  'inca kola 1.5l': '/images/productos/inka-kola-1-5l.webp?v=3',
  '500 ml inca kola': '/images/productos/inka-kola-500ml.webp?v=3',
  'inca kola 500ml': '/images/productos/inka-kola-500ml.webp?v=3',
  '1l limonada': '/images/productos/limonada-1l.webp?v=3',
  'limonada 1l': '/images/productos/limonada-1l.webp?v=3',
  '500ml limonada': '/images/productos/limonada-500ml.webp?v=2',
  'limonada 500ml': '/images/productos/limonada-500ml.webp?v=2',
  '1l limonada frozen': '/images/productos/limonada-1l-frozen.webp?v=2',
  'limonada frozen 1l': '/images/productos/limonada-1l-frozen.webp?v=2',
  '1l maracuya': '/images/productos/maracuya-1l.webp?v=3',
  'maracuya 1l': '/images/productos/maracuya-1l.webp?v=3',
  '500ml maracuya': '/images/productos/maracuya-500ml.webp?v=2',
  'maracuya 500ml': '/images/productos/maracuya-500ml.webp?v=2',
  '1l maracuya frozen': '/images/productos/maracuya-1l-frozen.webp?v=2',
  'maracuya frozen 1l': '/images/productos/maracuya-1l-frozen.webp?v=2',
  'umai roll': '/images/productos/umai-roll.webp',
  'maki acevichado': '/images/productos/maki-acevichado.webp',
  'maki acevichado palteado': '/images/productos/maki-acevichado-palteado.webp',
  'maki california': '/images/productos/maki-california.webp',
  'chicken roll': '/images/productos/chicken-roll.webp',
  'pulpo parrillero': '/images/productos/pulpo-parrillero.webp?v=2',
  'republic roll': '/images/productos/republic-roll.webp',
  'maki furay': '/images/productos/maki-furay.webp',
  'alitas bbq': '/images/productos/alitas-bbq.webp',
  'sabor bbq': '/images/productos/alitas-bbq.webp',
  bbq: '/images/productos/alitas-bbq.webp',
  'combo umashi': '/images/productos/combo-umashi.webp?v=2',
  'combo antojo': '/images/productos/combo-antojo.webp',
  'salsa chimichurri': '/images/productos/salsa-chimichurri.webp',
  'salsa aceituna': '/images/productos/salsa-aceituna.webp',
  'salsa de aceituna': '/images/productos/salsa-aceituna.webp',
  mayonesa: '/images/productos/mayonesa.webp',
  'salsa mayonesa': '/images/productos/mayonesa.webp',
  ketchup: '/images/productos/ketchup.webp',
  'salsa ketchup': '/images/productos/ketchup.webp',
};

export function getOfficialProductPhoto(
  nombre?: string | null,
  categoria?: string | null
): string | null {
  if (!nombre) return null;
  const key = nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  if (!key) return null;

  if (OFFICIAL_PRODUCT_PHOTOS[key]) {
    return OFFICIAL_PRODUCT_PHOTOS[key];
  }

  const sinSabor = key.replace(/^sabor\s+/, '').trim();
  const sinAlitas = key.replace(/^alitas\s+/, '').trim();
  const sinMaki = key.replace(/^maki\s+/, '').trim();

  if (sinSabor && OFFICIAL_PRODUCT_PHOTOS[sinSabor]) {
    return OFFICIAL_PRODUCT_PHOTOS[sinSabor];
  }
  if (sinSabor && OFFICIAL_PRODUCT_PHOTOS[`alitas ${sinSabor}`]) {
    return OFFICIAL_PRODUCT_PHOTOS[`alitas ${sinSabor}`];
  }
  if (sinAlitas && OFFICIAL_PRODUCT_PHOTOS[sinAlitas]) {
    return OFFICIAL_PRODUCT_PHOTOS[sinAlitas];
  }
  if (sinAlitas && OFFICIAL_PRODUCT_PHOTOS[`sabor ${sinAlitas}`]) {
    return OFFICIAL_PRODUCT_PHOTOS[`sabor ${sinAlitas}`];
  }

  const cat = (categoria || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();

  if (cat === 'SABORES DE ALITAS' || cat === 'ALITAS') {
    if (OFFICIAL_PRODUCT_PHOTOS[`alitas ${key}`]) {
      return OFFICIAL_PRODUCT_PHOTOS[`alitas ${key}`];
    }
    if (OFFICIAL_PRODUCT_PHOTOS[`sabor ${key}`]) {
      return OFFICIAL_PRODUCT_PHOTOS[`sabor ${key}`];
    }
  }

  if (cat === 'MAKIS') {
    if (OFFICIAL_PRODUCT_PHOTOS[`maki ${key}`]) {
      return OFFICIAL_PRODUCT_PHOTOS[`maki ${key}`];
    }
    if (sinMaki && OFFICIAL_PRODUCT_PHOTOS[sinMaki]) {
      return OFFICIAL_PRODUCT_PHOTOS[sinMaki];
    }
  }

  return null;
}

export function getProductoImagen(p: {
  id?: string | number;
  nombre: string;
  categoria?: string;
  categoria_id?: string | number;
  imagen_url?: string | null;
}): string {
  if (isValidProductImageUrl(p.imagen_url) && !isDefaultProductImage(p.imagen_url)) {
    return p.imagen_url!.trim();
  }
  const officialPhoto = getOfficialProductPhoto(p.nombre, p.categoria);
  if (officialPhoto) {
    return officialPhoto;
  }
  return UMASHI_IMAGES.productoDefault;
}

export const DEFAULT_CONFIG_WEB: ConfiguracionWeb = {
  id: 1,
  abierto_manual: null,
  horario_texto: 'TODOS LOS DÍAS: 7:00 PM - 11:00 PM',
  whatsapp_numero: '51917001876',
  direccion_texto: 'Calle Gamarra 358 - Salaverry',
  hero_titulo: 'Los mejores Makis y Alitas en Salaverry',
  hero_subtitulo:
    '20 sabores de makis, 12 salsas de alitas y barcos hechos al instante. Pide por WhatsApp para salón, recojo o delivery.',
  hero_imagen_url: UMASHI_IMAGES.hero,
  google_maps_place_url: 'https://maps.app.goo.gl/aNkhpq57Tc1vkRUy5',
  google_maps_embed_url:
    'https://maps.google.com/maps?q=-8.222884,-78.976367+(Umashi+Makibar)&hl=es&z=17&output=embed',
  razon_social: 'UMASHI MAKIBAR',
  ruc: 'Por configurar en Admin',
  correo_legal: 'contacto@umashimakibar.com',
  videovigilancia_activa: true,
  videovigilancia_dias: 30,
  banner_activo: true,
  banner_texto: null,
  tiempo_entrega_texto: '25 - 35 min',
  hora_apertura: '19:00',
  hora_cierre: '23:00',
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
        const qty = Math.max(1, Number(op.cantidad_max) || 1);
        const rawLabel = cleanOptionGroupLabel(
          op.nombre_grupo,
          op.categoria_nombre,
          qty
        );
        if (/^elige/i.test(rawLabel) || /\d/.test(rawLabel)) {
          partes.push(rawLabel);
        } else if (
          /alitas/i.test(rawLabel) ||
          /SABORES DE ALITAS/i.test(op.categoria_nombre || '')
        ) {
          partes.push(`Elige ${qty} ${qty === 1 ? 'sabor' : 'sabores'} de alitas`);
        } else if (
          /makis?/i.test(rawLabel) ||
          /^MAKIS$/i.test(op.categoria_nombre || '')
        ) {
          partes.push(`Elige ${qty} ${qty === 1 ? 'sabor' : 'sabores'} de makis`);
        } else if (
          /salsas?/i.test(rawLabel) ||
          /SALSAS/i.test(op.categoria_nombre || '')
        ) {
          partes.push(`Elige ${qty} ${qty === 1 ? 'salsa' : 'salsas'}`);
        } else if (/^sabor(es)?$/i.test(rawLabel)) {
          partes.push(`Elige ${qty} ${qty === 1 ? 'sabor' : 'sabores'}`);
        } else {
          partes.push(`Elige ${qty} · ${rawLabel}`);
        }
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
  if (cat === 'POKES') return 'Bowl fresco preparado al momento.';
  if (cat === 'JUGOS') return 'Bebida natural refrescante.';
  if (cat === 'BEBIDAS CON ALCOHOL') return 'Coctelería de la casa.';
  if (cat === 'SABORES Y SALSAS ADICIONALES') return 'Adicional de salsa artesanal.';

  return producto.categoria;
}

export const UMASHI_GOOGLE_MAPS = {
  placeName: 'UMAI MAKIS (makis y alitas)',
  address: 'Calle Gamarra 358, Salaverry 13611',
  embedUrl:
    'https://maps.google.com/maps?q=-8.222884,-78.976367+(Umashi+Makibar)&hl=es&z=17&output=embed',
  placeUrl: 'https://maps.app.goo.gl/aNkhpq57Tc1vkRUy5',
};
