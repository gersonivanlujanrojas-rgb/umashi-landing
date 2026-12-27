import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin, type ResolvedConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

interface RawOption {
  id?: number | string;
  nombre_grupo?: string | null;
  cantidad_max?: number | string | null;
  es_fijo?: boolean;
  producto_nombre?: string | null;
}

interface RawProduct {
  id: number | string;
  nombre: string;
  descripcion?: string | null;
  precio: number | string;
  categoria?: string | null;
  activo?: boolean;
  opciones?: RawOption[];
}

interface RawConfig {
  direccion_texto?: string | null;
  horario_texto?: string | null;
  whatsapp_numero?: string | null;
  tiempo_entrega_texto?: string | null;
  google_maps_place_url?: string | null;
}

interface RawCartaJson {
  config?: RawConfig;
  productos?: RawProduct[];
}

interface NormalizedProduct {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoriaUpper: string;
  opciones: RawOption[];
}

function normalizeText(value?: string | null): string {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeCategory(value?: string | null): string {
  return normalizeText(value).toUpperCase();
}

function isInternalCourtesy(value?: string | null): boolean {
  const norm = normalizeText(value);
  return norm.includes('cortesia') || norm.includes('cumpleano');
}

function toPrice(value: number | string | null | undefined): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function formatPrice(value: number): string {
  return `S/ ${value.toFixed(2)}`;
}

function formatPriceRange(prices: number[], separator = ' a '): string {
  if (prices.length === 0) return '';
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (min === max) return formatPrice(min);
  return `${formatPrice(min)}${separator}${formatPrice(max)}`;
}

function formatSpanishList(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} y ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatWhatsappPretty(digits: string): string {
  const clean = digits.replace(/\D/g, '');
  if (clean.length === 11 && clean.startsWith('51')) {
    return `+51 ${clean.slice(2, 5)} ${clean.slice(5, 8)} ${clean.slice(8)}`;
  }
  return clean ? `+${clean}` : '+51 917 001 876';
}

function getComboDescription(prod: NormalizedProduct): string {
  if (prod.descripcion) {
    return prod.descripcion.replace(/\+(\d)/g, '+ $1');
  }
  if (Number(prod.id) === 583 || normalizeText(prod.nombre) === 'combo antojo') {
    return '10 cortes de makis + 8 alitas (2 sabores) + 1 porción de papas + 1L de maracuyá';
  }
  const parts: string[] = [];
  for (const op of prod.opciones) {
    if (op.es_fijo && op.producto_nombre) {
      const qty = Number(op.cantidad_max) || 1;
      parts.push(qty > 1 ? `${qty}x ${op.producto_nombre.trim()}` : op.producto_nombre.trim());
    } else if (op.nombre_grupo) {
      parts.push(op.nombre_grupo.trim());
    }
  }
  return parts.join(' + ');
}

function hasChoiceGroups(prod: NormalizedProduct): boolean {
  return prod.opciones.some((op) => !op.es_fijo && Number(op.cantidad_max) > 0);
}

function extractNumberFromName(name: string): number | null {
  const match = name.match(/(\d+)/);
  return match ? Number(match[1]) : null;
}

interface CatalogSeoContent {
  heroSummaryHtml: string;
  specialtiesHtml: string;
  llmsMarkdown: string;
}

function buildCatalogSeoContent(rootDir: string): CatalogSeoContent | null {
  const jsonPath = path.resolve(rootDir, 'src/data/cartaPublica.json');
  if (!fs.existsSync(jsonPath)) return null;

  const rawText = fs.readFileSync(jsonPath, 'utf8');
  const parsed = JSON.parse(rawText) as RawCartaJson;
  const config = parsed.config || {};
  const rawProducts = Array.isArray(parsed.productos) ? parsed.productos : [];

  const productos: NormalizedProduct[] = rawProducts
    .filter(
      (p) =>
        p &&
        Boolean(p.activo) &&
        !isInternalCourtesy(p.nombre) &&
        !isInternalCourtesy(p.categoria)
    )
    .map((p) => ({
      id: String(p.id),
      nombre: String(p.nombre || '').trim(),
      descripcion: String(p.descripcion || '').trim(),
      precio: toPrice(p.precio),
      categoriaUpper: normalizeCategory(p.categoria),
      opciones: Array.isArray(p.opciones) ? p.opciones : [],
    }));

  const byCat = (cat: string): NormalizedProduct[] =>
    productos.filter((p) => p.categoriaUpper === cat);

  const makis = byCat('MAKIS');
  const makisCount = makis.length;
  const makisPrices = makis.map((p) => p.precio);
  const makisMinPrice = makisPrices.length > 0 ? Math.min(...makisPrices) : 0;
  const makisClasicos = makis.filter((p) => p.precio === makisMinPrice);
  const makisEspeciales = makis
    .filter((p) => p.precio > makisMinPrice)
    .sort((a, b) => a.precio - b.precio);

  const saboresAlitasRaw = byCat('SABORES DE ALITAS');
  const seenWingFlavors = new Set<string>();
  const wingFlavors: string[] = [];
  for (const p of saboresAlitasRaw) {
    const clean = p.nombre.replace(/^Sabor\s+/i, '').trim();
    const norm = normalizeText(clean);
    if (clean && !seenWingFlavors.has(norm)) {
      seenWingFlavors.add(norm);
      wingFlavors.push(clean);
    }
  }
  const alitasFlavorsCount = wingFlavors.length;
  const alitasFlavorsList = formatSpanishList(wingFlavors);

  const alitasAll = byCat('ALITAS');
  const alitasPersonales = alitasAll.filter((p) => !hasChoiceGroups(p));
  const alitasPacks = alitasAll
    .filter((p) => hasChoiceGroups(p))
    .sort((a, b) => a.precio - b.precio);
  const alitasPersonalesRange = formatPriceRange(alitasPersonales.map((p) => p.precio));

  const combimakis = byCat('COMBIMAKIS').sort((a, b) => a.precio - b.precio);
  const combimakisRange = formatPriceRange(combimakis.map((p) => p.precio));

  const barcosMakis = byCat('BARCOS DE MAKIS').sort((a, b) => a.precio - b.precio);
  const barcosMakisCounts = barcosMakis
    .map((p) => extractNumberFromName(p.nombre))
    .filter((n): n is number => n !== null);
  const barcosMakisRange = formatPriceRange(barcosMakis.map((p) => p.precio));

  const barcosAlitas = byCat('BARCOS DE ALITAS').sort((a, b) => a.precio - b.precio);
  const barcosAlitasCounts = barcosAlitas
    .map((p) => extractNumberFromName(p.nombre))
    .filter((n): n is number => n !== null);
  const barcosAlitasRange = formatPriceRange(barcosAlitas.map((p) => p.precio));

  const combos = byCat('COMBOS').sort((a, b) => a.precio - b.precio);
  const pokes = byCat('POKES').sort((a, b) => a.precio - b.precio);
  const extras = byCat('EXTRAS').sort((a, b) => a.precio - b.precio);
  const jugos = byCat('JUGOS');
  const gaseosas = byCat('GASEOSAS');
  const bebidasSinAlcohol = byCat('BEBIDAS SIN ALCOHOL');
  const bebidasConAlcohol = byCat('BEBIDAS CON ALCOHOL');

  const direccion = String(config.direccion_texto || 'Calle Gamarra 358, Salaverry').trim();
  const horario = String(config.horario_texto || 'Todos los días: 7:00 PM - 11:00 PM').trim();
  const whatsappDigits =
    String(config.whatsapp_numero || '51917001876').replace(/\D/g, '') || '51917001876';
  const whatsappPretty = formatWhatsappPretty(whatsappDigits);
  const tiempoEntrega = String(config.tiempo_entrega_texto || '25 - 35 min').trim();
  const mapsUrl = String(
    config.google_maps_place_url || 'https://maps.app.goo.gl/aNkhpq57Tc1vkRUy5'
  ).trim();

  const heroSummaryText = `${makisCount} sabores de makis, ${alitasFlavorsCount} salsas de alitas y barcos hechos al instante. Pide por WhatsApp para consumo en salón, recojo en local o delivery con mapa GPS. ${horario} · ${direccion}.`;
  const heroSummaryHtml = `<p>${escapeHtml(heroSummaryText)}</p>`;

  const makisBarcosSpan =
    barcosMakisCounts.length >= 2
      ? `barcos de ${Math.min(...barcosMakisCounts)} hasta ${Math.max(...barcosMakisCounts)} cortes (${barcosMakisRange})`
      : `${barcosMakis.length} barcos de makis (${barcosMakisRange})`;
  const makisHtmlText = `${makisCount} sabores preparados al instante en tablas de 10 cortes (${formatPriceRange(
    makisPrices
  )})${
    combimakis.length > 0 ? `, combimakis (${combimakisRange})` : ''
  } y ${makisBarcosSpan}.`;

  const packShortNames = alitasPacks.map((p) =>
    p.nombre
      .replace(/^Alitas\s+/i, '')
      .replace(/\s*\([^)]*\)/g, '')
      .trim()
  );
  const barcosAlitasSpan =
    barcosAlitasCounts.length >= 2
      ? `barcos de ${Math.min(...barcosAlitasCounts)} hasta ${Math.max(...barcosAlitasCounts)} alitas (${barcosAlitasRange})`
      : `${barcosAlitas.length} barcos de alitas (${barcosAlitasRange})`;
  const alitasHtmlText = `${alitasFlavorsCount} sabores (${alitasFlavorsList}). Porciones personales (${alitasPersonalesRange})${
    packShortNames.length > 0 ? `, ${packShortNames.join(', ')}` : ''
  } y ${barcosAlitasSpan}.`;

  const combosSummaryList = combos.map((c) => {
    const desc = getComboDescription(c);
    return desc
      ? `${c.nombre} (${formatPrice(c.precio)}: ${desc})`
      : `${c.nombre} (${formatPrice(c.precio)})`;
  });
  const combosHtmlText = `${formatSpanishList(combosSummaryList)}.`;

  const pokesRange = formatPriceRange(pokes.map((p) => p.precio));
  const jugosRange = formatPriceRange(jugos.map((p) => p.precio), ' – ');
  const pokesExtrasHtmlText = `Pokes (${pokesRange}), ${extras
    .slice(0, 4)
    .map((e) => e.nombre)
    .join(', ')}, jugos naturales o frozen (${jugosRange}), gaseosas, cervezas y coctelería.`;

  const specialtiesHtml = [
    '<ul>',
    `              <li><strong>Makis y Barcos:</strong> ${escapeHtml(makisHtmlText)}</li>`,
    `              <li><strong>Alitas en salsas de la casa:</strong> ${escapeHtml(alitasHtmlText)}</li>`,
    `              <li><strong>Combos:</strong> ${escapeHtml(combosHtmlText)}</li>`,
    `              <li><strong>Pokes, extras y bebidas:</strong> ${escapeHtml(pokesExtrasHtmlText)}</li>`,
    '            </ul>',
  ].join('\n');

  const makisClasicosLine =
    makisClasicos.length > 0
      ? `- Clásicos (${formatPrice(makisMinPrice)}): ${makisClasicos.map((m) => m.nombre).join(', ')}.`
      : '';
  const makisEspecialesLine =
    makisEspeciales.length > 0
      ? `- Especiales (${formatPriceRange(
          makisEspeciales.map((m) => m.precio),
          ' – '
        )}): ${makisEspeciales.map((m) => `${m.nombre} (${formatPrice(m.precio)})`).join(', ')}.`
      : '';

  const alitasPorcionesItems: string[] = [];
  if (alitasPersonales.length > 0) {
    alitasPorcionesItems.push(`Personales (${alitasPersonalesRange})`);
  }
  for (const pack of alitasPacks) {
    alitasPorcionesItems.push(`${pack.nombre} (${formatPrice(pack.precio)})`);
  }

  const barcosMakisLlms = barcosMakis
    .map((b) => {
      const count = extractNumberFromName(b.nombre);
      return `${count ? `${count} cortes` : b.nombre} (${formatPrice(b.precio)})`;
    })
    .join(', ');

  const barcosAlitasLlms = barcosAlitas
    .map((b) => {
      const count = extractNumberFromName(b.nombre);
      return `${count ? `${count} alitas` : b.nombre} (${formatPrice(b.precio)})`;
    })
    .join(', ');

  const gaseosasRange = formatPriceRange(gaseosas.map((g) => g.precio), ' – ');
  const sinAlcoholRange = formatPriceRange(bebidasSinAlcohol.map((b) => b.precio), ' – ');
  const conAlcoholRange = formatPriceRange(bebidasConAlcohol.map((b) => b.precio), ' – ');

  const llmsLines: string[] = [
    '# Umashi Makibar',
    '',
    '> Restaurante de makis, alitas en salsas de la casa, combos, barcos y pokes preparados al momento en Salaverry, La Libertad, Perú.',
    '',
    '## Información del local',
    '- **Nombre comercial:** Umashi Makibar (UMĀSHI)',
    '- **Sitio web oficial:** https://umashimakibar.com/',
    `- **Dirección:** ${direccion}`,
    `- **Google Maps:** ${mapsUrl}`,
    `- **Horario de atención:** ${horario} (hora de Perú)`,
    `- **Pedidos y reservas por WhatsApp:** ${whatsappPretty} (https://wa.me/${whatsappDigits})`,
    '- **Instagram:** https://www.instagram.com/umashi.makibar',
    '- **TikTok:** https://www.tiktok.com/@umashi.makibar',
    '- **Facebook:** https://www.facebook.com/share/1NpZXErynj/',
    '',
    '## Modalidades de atención y medios de pago',
    `- **Consumo en salón:** Atención en ${direccion}. Reservas disponibles para grupos y cumpleaños por WhatsApp.`,
    '- **Recojo en local:** Pide desde la carta online y recoge sin colas.',
    '- **Delivery con mapa GPS:** Cálculo automático de tarifa local dentro de Salaverry y coordinación vía InDrive fuera de cobertura.',
    `- **Tiempo estimado:** ${tiempoEntrega} (siempre se confirma el tiempo exacto por WhatsApp).`,
    '- **Medios de pago:** Yape, tarjeta de débito o crédito y efectivo.',
    '',
    '## Carta y precios referenciales (en soles peruanos S/)',
    '',
    '### Combos destacados',
    ...combos.map((c) => {
      const desc = getComboDescription(c).replace(/\.+$/, '');
      return desc
        ? `- **${c.nombre} (${formatPrice(c.precio)}):** ${desc}.`
        : `- **${c.nombre} (${formatPrice(c.precio)})**`;
    }),
    '',
    `### Makis (${makisCount} sabores en tablas de 10 cortes, desde ${formatPrice(makisMinPrice)} hasta ${formatPrice(
      Math.max(...makisPrices, 0)
    )})`,
    ...(makisClasicosLine ? [makisClasicosLine] : []),
    ...(makisEspecialesLine ? [makisEspecialesLine] : []),
    '',
    '### Combimakis (5 + 5 cortes)',
    ...combimakis.map((c) => `- ${c.nombre} (${formatPrice(c.precio)})`),
    '',
    '### Alitas y salsas de la casa',
    `- **${alitasFlavorsCount} sabores disponibles:** ${alitasFlavorsList}.`,
    `- **Porciones:** ${alitasPorcionesItems.join(', ')}.`,
    '',
    '### Barcos para compartir',
    `- **Barcos de Makis:** ${barcosMakisLlms}.`,
    `- **Barcos de Alitas:** ${barcosAlitasLlms}.`,
    '',
    '### Pokes, extras y bebidas',
    `- **Pokes (${pokesRange}):** ${pokes.map((p) => p.nombre).join(', ')}.`,
    `- **Extras:** ${extras.map((e) => `${e.nombre} (${formatPrice(e.precio)})`).join(', ')}.`,
    `- **Bebidas:** Jugos naturales y frozen (${jugosRange}), gaseosas (${gaseosasRange}), aguas y bebidas sin alcohol (${sinAlcoholRange}), cervezas y coctelería (${conAlcoholRange}).`,
    '',
    '## Enlaces principales',
    '- [Carta Online y Pedidos](https://umashimakibar.com/)',
    '- [Libro de Reclamaciones](https://umashimakibar.com/libro-reclamaciones)',
    '- [Política de Privacidad](https://umashimakibar.com/politica-de-privacidad)',
    '',
  ];

  return {
    heroSummaryHtml,
    specialtiesHtml,
    llmsMarkdown: llmsLines.join('\n'),
  };
}

function umashiCatalogSeoPlugin(): Plugin {
  let resolvedConfig: ResolvedConfig | null = null;

  return {
    name: 'umashi-catalog-seo-plugin',
    configResolved(config) {
      resolvedConfig = config;
    },
    transformIndexHtml(html) {
      const rootDir = resolvedConfig?.root || process.cwd();
      const seoData = buildCatalogSeoContent(rootDir);
      if (!seoData) return html;

      let updated = html.replace(
        /<!-- CATALOG_HERO_SUMMARY_START -->[\s\S]*?<!-- CATALOG_HERO_SUMMARY_END -->/,
        () =>
          `<!-- CATALOG_HERO_SUMMARY_START -->\n          ${seoData.heroSummaryHtml}\n          <!-- CATALOG_HERO_SUMMARY_END -->`
      );
      updated = updated.replace(
        /<!-- CATALOG_SPECIALTIES_START -->[\s\S]*?<!-- CATALOG_SPECIALTIES_END -->/,
        () =>
          `<!-- CATALOG_SPECIALTIES_START -->\n            ${seoData.specialtiesHtml}\n            <!-- CATALOG_SPECIALTIES_END -->`
      );
      return updated;
    },
    closeBundle() {
      if (!resolvedConfig || resolvedConfig.command !== 'build') return;
      const outDir = path.resolve(resolvedConfig.root, resolvedConfig.build.outDir);
      if (!fs.existsSync(outDir)) return;

      const seoData = buildCatalogSeoContent(resolvedConfig.root);
      if (!seoData) return;

      fs.writeFileSync(path.join(outDir, 'llms.txt'), seoData.llmsMarkdown, 'utf8');
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    umashiCatalogSeoPlugin(),
  ],
});
