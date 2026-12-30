import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import { ShoppingBag, ArrowRight, ArrowUp, CalendarBlank, X } from '@phosphor-icons/react';
import type {
  Producto,
  Categoria,
  ConfiguracionWeb,
  OpcionProducto,
  TipoServicio,
  LegalTopicId,
  FestividadPublica,
  DeliveryLatLng,
} from '../types/landing';
import {
  CARTA_PUBLICA,
  isInternalCourtesyItem,
  parseCartaPublicaPayload,
  type CartaPublicaPayload,
} from '../data/cartaPublicaLoader';
import { fetchLivePublicCatalogo, registerShortWebOrder } from '../services/publicApi';
import { encodeUmashiOrderCode } from '../utils/umashiOrderCode';
import {
  buildGoogleMapsUrl,
  evaluateDeliveryLocation,
  normalizeDeliveryZonasConfig,
} from '../utils/deliveryZones';
import { useDebounce } from '../hooks/useDebounce';
import { useActionCooldown, useSubmitCooldown } from '../hooks/useActionLock';
import { obtenerFestividadPublicaPeru } from '../utils/festividadPublica';
import { searchAndRankProducts } from '../utils/productSearch';

import type { WebCartItem, OrderMode, LastConfirmedOrder } from '../components/cartaTypes';
import {
  getChoiceGroups,
  getFixedOptions,
  cleanFlavorDisplayName,
  getEstadoLocalLima,
  getBeverageTempRequirement,
  parseBeverageTempsFromNote,
  formatNoteWithBeverageTemps,
  isDineInOnlyProduct,
  type BeverageTemp,
  type BeverageTempRequirement,
} from '../components/cartaUtils';

import { FestiveAnnouncementBanner } from '../components/FestiveAnnouncementBanner';
import { PublicHeaderDrawer } from '../components/PublicHeaderDrawer';
import { HeroSection } from '../components/HeroSection';
import { ImperdiblesSection } from '../components/ImperdiblesSection';
import { CatalogoSection } from '../components/CatalogoSection';
import { FaqAndFinalCtaSection } from '../components/FaqAndFinalCtaSection';
import { ProductCustomizerModal } from '../components/ProductCustomizerModal';
import { CartCheckoutDrawer } from '../components/CartCheckoutDrawer';
import {
  ReservaEventosModal,
  createDefaultReservaDraft,
  type ReservaDraft,
} from '../components/ReservaEventosModal';
import { InstitutionalFooter } from '../components/InstitutionalFooter';
import { LegalComplianceModal } from '../components/LegalComplianceModal';

function validateContactPhone(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Ingresa tu número de contacto para coordinar el pedido.';
  }
  const digits = trimmed.replace(/\D/g, '');
  const normalizedDigits =
    digits.length === 11 && digits.startsWith('51') ? digits.slice(2) : digits;
  if (normalizedDigits.length !== 9) {
    return 'Ingresa un número válido de 9 dígitos (ej. 987 654 321).';
  }
  return '';
}

const CACHE_KEY_CART = 'umashi_web_cart_v2';
const CACHE_KEY_CATALOGO = 'umashi_landing_catalogo_cache_v1';
const CACHE_KEY_LAST_ORDER = 'umashi_web_last_order_v1';

const NEW_FEATURED_IDS = [663, 564, 583, 670];
const NEW_FEATURED_LABELS: Record<number, string> = {
  663: 'COMBO · MAKIS + ALITAS',
  564: 'MAKI DE LA CASA · 10 CORTES',
  583: 'MÁS PEDIDO · MAKIS + ALITAS',
  670: 'ALITAS · SALSA DE LA CASA',
};
const LEGACY_FEATURED_IDS = [570, 571, 583];

const LEGACY_HASH_MAP: Record<string, string> = {
  '#promociones': 'imperdibles',
  '#catalogo-carta': 'carta',
  '#preguntas-frecuentes': 'preguntas',
  '#ubicacion-footer': 'ubicacion',
};
const VALID_SECTION_IDS = ['imperdibles', 'carta', 'preguntas', 'ubicacion'] as const;
const SCROLL_SECTION_ORDER = ['ubicacion', 'preguntas', 'carta', 'imperdibles'] as const;

const CATEGORY_TITLE_LOWER_WORDS = new Set(['de', 'y', 'con', 'sin', 'del', 'la', 'el', 'los', 'las']);

function formatCategoryPillLabel(rawCategory: string): string {
  return rawCategory
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((word, idx) =>
      idx > 0 && CATEGORY_TITLE_LOWER_WORDS.has(word)
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(' ');
}

const getStaticFreshMs = (): number =>
  Math.max(
    Date.parse(CARTA_PUBLICA.generatedAt || '') || 0,
    Date.parse(CARTA_PUBLICA.config.actualizado_en || '') || 0
  );

export interface CartaOnlinePageProps {
  initialLegalTopic?: LegalTopicId;
}

export const CartaOnlinePage: React.FC<CartaOnlinePageProps> = ({ initialLegalTopic }) => {
  // ── 0. Cumplimiento Legal e Institucional ──
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [selectedLegalTopic, setSelectedLegalTopic] = useState<LegalTopicId>('libro-reclamaciones');
  const [isReservaModalOpen, setIsReservaModalOpen] = useState(false);
  const [reservaDraft, setReservaDraft] = useState<ReservaDraft>(() => createDefaultReservaDraft());
  const [isSelectingForReserva, setIsSelectingForReserva] = useState(false);

  const handleChooseFromMenuForReserva = useCallback(() => {
    setIsReservaModalOpen(false);
    setIsSelectingForReserva(true);
    const cartaEl = document.getElementById('carta');
    if (cartaEl) {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      cartaEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    if (initialLegalTopic) {
      setSelectedLegalTopic(initialLegalTopic);
      setLegalModalOpen(true);
      return;
    }
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const legalParam = params.get('legal') as LegalTopicId | null;
      if (
        legalParam &&
        [
          'libro-reclamaciones',
          'terminos-condiciones',
          'privacidad-web',
          'derechos-arco',
          'privacidad-redes',
          'videovigilancia',
        ].includes(legalParam)
      ) {
        setSelectedLegalTopic(legalParam);
        setLegalModalOpen(true);
      }
    }
  }, [initialLegalTopic]);

  const handleOpenLegal = (topic: LegalTopicId) => {
    setSelectedLegalTopic(topic);
    setLegalModalOpen(true);
  };

  // ── 1. Catálogo Híbrido (Respaldo Estático 24/7 + Sincronización en vivo con POS) ──
  const [catalogo, setCatalogo] = useState<CartaPublicaPayload>(() => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return CARTA_PUBLICA;
      const rawCache = localStorage.getItem(CACHE_KEY_CATALOGO);
      if (!rawCache) return CARTA_PUBLICA;

      const parsed = JSON.parse(rawCache) as Partial<CartaPublicaPayload> & { syncedAt?: string };
      const cachedConfigMs = parsed?.config?.actualizado_en
        ? Date.parse(parsed.config.actualizado_en)
        : NaN;
      const cachedSyncMs = parsed?.syncedAt ? Date.parse(parsed.syncedAt) : NaN;
      const cachedEffectiveMs =
        Number.isFinite(cachedConfigMs) && cachedConfigMs > 0 ? cachedConfigMs : cachedSyncMs;
      const staticFreshMs = getStaticFreshMs();
      const isFresherThanStatic =
        Number.isFinite(cachedEffectiveMs) &&
        (staticFreshMs <= 0 || cachedEffectiveMs > staticFreshMs);

      if (
        isFresherThanStatic &&
        Array.isArray(parsed.productos) &&
        parsed.productos.length > 0 &&
        Array.isArray(parsed.categorias) &&
        parsed.categorias.length > 0
      ) {
        const normalized = parseCartaPublicaPayload(parsed, parsed.syncedAt);
        if (normalized.productos.length > 0 && normalized.categorias.length > 0) {
          return normalized;
        }
      }
    } catch {
      // ignore corrupted cache
    }
    return CARTA_PUBLICA;
  });

  const { config, categorias, productos } = catalogo;
  const [liveFestividad, setLiveFestividad] = useState<FestividadPublica | null>(null);
  const lastSyncAttemptRef = useRef<number>(0);
  const { runWithCooldown } = useActionCooldown();
  const { isLocked: isSendingWhatsApp, trigger: triggerSendWhatsApp } = useSubmitCooldown(2500);

  useEffect(() => {
    let cancelled = false;

    const syncCatalogo = async () => {
      lastSyncAttemptRef.current = Date.now();
      const result = await fetchLivePublicCatalogo(2800);
      if (cancelled || !result) return;

      const liveConfigMs = Date.parse(result.payload.config.actualizado_en || '');
      const staticFreshMs = getStaticFreshMs();
      const isLiveStaleVsStatic =
        Number.isFinite(liveConfigMs) &&
        Number.isFinite(staticFreshMs) &&
        liveConfigMs > 0 &&
        staticFreshMs > 0 &&
        liveConfigMs + 5000 < staticFreshMs;

      if (result.festividadActual !== undefined) {
        setLiveFestividad(result.festividadActual);
      }

      if (isLiveStaleVsStatic) {
        const mergedPayload: CartaPublicaPayload = {
          ...result.payload,
          generatedAt: CARTA_PUBLICA.generatedAt,
          config: CARTA_PUBLICA.config,
          categorias: CARTA_PUBLICA.categorias,
          productos: CARTA_PUBLICA.productos,
        };
        setCatalogo(mergedPayload);
        return;
      }

      setCatalogo(result.payload);

      try {
        localStorage.setItem(
          CACHE_KEY_CATALOGO,
          JSON.stringify({ ...result.payload, syncedAt: result.syncedAt })
        );
      } catch {
        // ignore storage errors
      }
    };

    void syncCatalogo();

    const handleResumeSync = () => {
      if (document.visibilityState === 'hidden') return;
      if (Date.now() - lastSyncAttemptRef.current < 60_000) return;
      void syncCatalogo();
    };

    window.addEventListener('focus', handleResumeSync);
    document.addEventListener('visibilitychange', handleResumeSync);

    return () => {
      cancelled = true;
      window.removeEventListener('focus', handleResumeSync);
      document.removeEventListener('visibilitychange', handleResumeSync);
    };
  }, []);

  // ── 2. Estado del Local y Festividad (recalculado cada 60s en hora de Perú) ──
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const estadoLocal = useMemo(() => getEstadoLocalLima(config, currentTime), [config, currentTime]);
  const festividadActual = useMemo<FestividadPublica | null>(
    () => liveFestividad ?? obtenerFestividadPublicaPeru(currentTime),
    [liveFestividad, currentTime]
  );

  // ── 3. Carrito y Modalidad ──
  const [cart, setCart] = useState<WebCartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CACHE_KEY_CART);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [lastOrder, setLastOrder] = useState<LastConfirmedOrder | null>(() => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return null;
      const saved = localStorage.getItem(CACHE_KEY_LAST_ORDER);
      if (!saved) return null;
      const parsed = JSON.parse(saved) as Partial<LastConfirmedOrder>;
      if (
        parsed &&
        Array.isArray(parsed.items) &&
        parsed.items.length > 0 &&
        typeof parsed.summary === 'string' &&
        typeof parsed.subtotal === 'number'
      ) {
        return {
          savedAt: parsed.savedAt || '',
          items: parsed.items,
          totalItems: Number(parsed.totalItems) || parsed.items.length,
          subtotal: parsed.subtotal,
          summary: parsed.summary,
        };
      }
    } catch {
      // ignore corrupted cache
    }
    return null;
  });
  const [lastOrderDismissed, setLastOrderDismissed] = useState(false);

  const [orderMode, setOrderMode] = useState<OrderMode>('DELIVERY');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [pickupPerson, setPickupPerson] = useState('');
  const [mesaNumeroWeb, setMesaNumeroWeb] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const [serviceError, setServiceError] = useState('');
  const serviceInputRef = useRef<HTMLInputElement>(null);
  const [deliveryCoords, setDeliveryCoords] = useState<DeliveryLatLng | null>(null);
  const [locationError, setLocationError] = useState('');

  const deliveryConfig = useMemo(
    () => normalizeDeliveryZonasConfig(config.delivery_zonas_config),
    [config.delivery_zonas_config]
  );

  const deliveryQuote = useMemo(
    () =>
      orderMode === 'DELIVERY' && deliveryConfig.activo && deliveryCoords
        ? evaluateDeliveryLocation(deliveryCoords, deliveryConfig)
        : null,
    [orderMode, deliveryConfig, deliveryCoords]
  );

  const handleChangeDeliveryCoords = useCallback((next: DeliveryLatLng | null) => {
    setDeliveryCoords(next);
    if (next) {
      setLocationError('');
    }
  }, []);

  const activeServiceType: TipoServicio =
    orderMode === 'DELIVERY' ? 'DELIVERY' : orderMode === 'RECOJO' ? 'TAKEAWAY' : 'LOCAL';
  const activeServiceDetail = (
    orderMode === 'DELIVERY' ? deliveryAddress : orderMode === 'RECOJO' ? pickupPerson : mesaNumeroWeb
  ).trim();

  const [notasCocinaGeneral, setNotasCocinaGeneral] = useState('');
  const [activeCategory, setActiveCategory] = useState('MAKIS');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 250);

  const handleSelectCategory = useCallback((catId: string) => {
    setActiveCategory(catId);
    setSearchQuery((prev) => (prev ? '' : prev));
  }, []);

  const handleJumpToCategory = useCallback(
    (catId: string) => {
      handleSelectCategory(catId);
      setActiveSection('carta');
      if (typeof window !== 'undefined') {
        if (!initialLegalTopic && window.location.hash !== '#carta') {
          window.history.replaceState(
            window.history.state,
            '',
            `${window.location.pathname}${window.location.search}#carta`
          );
        }
        const target = document.getElementById('carta');
        if (target) {
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        }
      }
    },
    [handleSelectCategory, initialLegalTopic]
  );

  // ── 4. Navegación y Sección Activa ──
  const [isScrolled, setIsScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [isNavDrawerOpen, setIsNavDrawerOpen] = useState(false);
  const suppressUrlSyncRef = useRef<boolean>(
    typeof window !== 'undefined' &&
      (Boolean(window.location.hash) ||
        new URLSearchParams(window.location.search).has('producto'))
  );
  const initialLegalTopicRef = useRef(initialLegalTopic);
  initialLegalTopicRef.current = initialLegalTopic;

  // ── 5. Modal Selector de Sabores ──
  const [customizingProduct, setCustomizingProduct] = useState<Producto | null>(null);
  const [editingCartItemId, setEditingCartItemId] = useState<string | null>(null);
  const [activeGroupIdx, setActiveGroupIdx] = useState(0);
  const [groupSelections, setGroupSelections] = useState<Record<number, Record<number, number>>>({});
  const [itemModalNote, setItemModalNote] = useState('');
  const [itemBeverageTemps, setItemBeverageTemps] = useState<(BeverageTemp | null)[]>([]);

  // ── 6. Drawer de Pedido ──
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsError, setTermsError] = useState('');
  const [acceptedAllergyDeclaration, setAcceptedAllergyDeclaration] = useState(false);
  const [allergyError, setAllergyError] = useState('');

  // ── 7. Deep Linking & Highlights ──
  const [highlightedProductId, setHighlightedProductId] = useState<number | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const deepLinkHandledRef = useRef(false);

  // Compatibilidad con hashes antiguos y selección inicial al montar
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const rawHash = window.location.hash;
    const mappedLegacyId = LEGACY_HASH_MAP[rawHash];
    const cleanHash = rawHash.replace(/^#/, '');
    const isValidHash = (VALID_SECTION_IDS as readonly string[]).includes(cleanHash);
    const hasProductParam = new URLSearchParams(window.location.search).has('producto');

    if (mappedLegacyId) {
      if (!initialLegalTopicRef.current) {
        window.history.replaceState(
          window.history.state,
          '',
          `${window.location.pathname}${window.location.search}#${mappedLegacyId}`
        );
      }
      setActiveSection(mappedLegacyId);
      const target = document.getElementById(mappedLegacyId);
      if (target) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
    } else if (isValidHash) {
      setActiveSection(cleanHash);
      if (!initialLegalTopicRef.current && !hasProductParam && window.scrollY === 0) {
        const target = document.getElementById(cleanHash);
        if (target) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
      }
    }

    if (suppressUrlSyncRef.current) {
      const timerId = window.setTimeout(() => {
        suppressUrlSyncRef.current = false;
      }, 400);
      return () => window.clearTimeout(timerId);
    }
  }, []);

  useEffect(() => {
    let rafId: number | null = null;
    const updateScrolled = () => {
      rafId = null;
      const y = window.scrollY;
      const next = y > 24;
      setIsScrolled((prev) => (prev === next ? prev : next));
      const nextShowTop = y > 450;
      setShowScrollTop((prev) => (prev === nextShowTop ? prev : nextShowTop));

      if (suppressUrlSyncRef.current && y < 160) {
        return;
      }

      let nextSection = '';
      if (y < 160) {
        nextSection = '';
      } else if (window.innerHeight + y >= document.documentElement.scrollHeight - 60) {
        nextSection = 'ubicacion';
      } else {
        for (const id of SCROLL_SECTION_ORDER) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top + y <= y + 180) {
            nextSection = id;
            break;
          }
        }
      }
      setActiveSection((prev) => (prev === nextSection ? prev : nextSection));
    };
    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateScrolled);
    };
    updateScrolled();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Sincronización automática del hash en la barra de direcciones sin ensuciar el historial
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (initialLegalTopic) return;
    if (suppressUrlSyncRef.current) return;

    const desiredHash = activeSection ? `#${activeSection}` : '';
    if (window.location.hash !== desiredHash) {
      window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}${window.location.search}${desiredHash}`
      );
    }
  }, [activeSection, initialLegalTopic]);

  useEffect(() => {
    try {
      localStorage.setItem(CACHE_KEY_CART, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Umashi Makibar | Makis y Alitas en Salaverry';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const productMap = useMemo(() => {
    const map = new Map<number, Producto>();
    for (const p of productos) map.set(Number(p.id), p);
    return map;
  }, [productos]);

  const saboresAlitasNombres = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const p of productos) {
      if (!p.activo || (p.categoria || '').toUpperCase() !== 'SABORES DE ALITAS') continue;
      const cleanName = cleanFlavorDisplayName(p.nombre);
      if (cleanName && !seen.has(cleanName.toLowerCase())) {
        seen.add(cleanName.toLowerCase());
        list.push(cleanName);
      }
    }
    return list;
  }, [productos]);

  const saboresMakisNombres = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const p of productos) {
      if (!p.activo || (p.categoria || '').trim().toUpperCase() !== 'MAKIS') continue;
      const clean = p.nombre.replace(/^Maki\s+/i, '').trim();
      if (!clean) continue;
      const normalized = (clean.charAt(0).toUpperCase() + clean.slice(1)).replace(/\broll\b/g, 'Roll');
      const key = normalized.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(normalized);
      }
    }
    return list;
  }, [productos]);

  const productosCarta = useMemo(() => {
    return productos.filter(
      (p) =>
        p.activo &&
        !p.es_solo_opcion &&
        String(p.categoria_id) !== '81' &&
        (p.categoria || '').toUpperCase() !== 'SABORES DE ALITAS' &&
        !isInternalCourtesyItem(p.nombre) &&
        !isInternalCourtesyItem(p.categoria)
    );
  }, [productos]);

  const productosDestacados = useMemo(() => {
    const applyFeaturedFallback = (p: Producto): Producto => {
      const fallbackLabel = NEW_FEATURED_LABELS[Number(p.id)];
      return p.etiqueta_web || !fallbackLabel ? p : { ...p, etiqueta_web: fallbackLabel };
    };

    const marcados = productosCarta.filter((p) => p.destacado_web);
    const marcadosIds = new Set(marcados.map((p) => Number(p.id)));
    const isLegacyTrio =
      marcados.length === LEGACY_FEATURED_IDS.length &&
      LEGACY_FEATURED_IDS.every((id) => marcadosIds.has(id));

    if (marcados.length === 0 || isLegacyTrio) {
      return NEW_FEATURED_IDS.map((id) =>
        productosCarta.find((p) => Number(p.id) === id)
      )
        .filter((p): p is Producto => Boolean(p))
        .map(applyFeaturedFallback);
    }

    const preferred = NEW_FEATURED_IDS.map((id) =>
      marcados.find((p) => Number(p.id) === id)
    ).filter((p): p is Producto => Boolean(p));
    const preferredSet = new Set(NEW_FEATURED_IDS);
    const rest = marcados.filter((p) => !preferredSet.has(Number(p.id)));

    return [...preferred, ...rest].map(applyFeaturedFallback);
  }, [productosCarta]);

  const filterPills = useMemo(() => {
    const basePills = [
      { id: 'MAKIS', label: 'Makis', matchCategorias: ['MAKIS'] },
      { id: 'ALITAS', label: 'Alitas', matchCategorias: ['ALITAS'] },
      { id: 'COMBIMAKIS', label: 'Combimakis', matchCategorias: ['COMBIMAKIS'] },
      { id: 'POKES', label: 'Pokes', matchCategorias: ['POKES'] },
      { id: 'COMBOS', label: 'Combos', matchCategorias: ['COMBOS'] },
      { id: 'JUGOS', label: 'Jugos y Bebidas', matchCategorias: ['JUGOS', 'BEBIDAS SIN ALCOHOL', 'GASEOSAS'] },
      { id: 'BARCOS_MAKIS', label: 'Barcos de Makis', matchCategorias: ['BARCOS DE MAKIS'] },
      { id: 'BARCOS_ALITAS', label: 'Barcos de Alitas', matchCategorias: ['BARCOS DE ALITAS'] },
      { id: 'EXTRAS', label: 'Extras', matchCategorias: ['EXTRAS'] },
      { id: 'COCTELES', label: 'Cocteles', matchCategorias: ['BEBIDAS CON ALCOHOL'] },
      { id: 'SALSAS', label: 'Salsas', matchCategorias: ['SABORES Y SALSAS ADICIONALES'] },
    ];

    const coveredCategorias = new Set(
      basePills.flatMap((pill) => pill.matchCategorias.map((c) => c.toUpperCase()))
    );
    const categoryCounts = new Map<string, number>();

    for (const prod of productosCarta) {
      const catUpper = (prod.categoria || '').trim().toUpperCase();
      if (!catUpper || catUpper === 'SABORES DE ALITAS') continue;
      categoryCounts.set(catUpper, (categoryCounts.get(catUpper) || 0) + 1);
    }

    const dynamicPills: typeof basePills = [];
    const usedIds = new Set(basePills.map((p) => p.id));
    usedIds.add('TODOS');

    for (const [catUpper, count] of categoryCounts.entries()) {
      if (count > 0 && !coveredCategorias.has(catUpper)) {
        const baseId = catUpper.replace(/\s+/g, '_');
        const pillId = usedIds.has(baseId) ? `CAT_${baseId}` : baseId;
        usedIds.add(pillId);
        dynamicPills.push({
          id: pillId,
          label: formatCategoryPillLabel(catUpper),
          matchCategorias: [catUpper],
        });
      }
    }

    const populatedPills = [...basePills, ...dynamicPills].filter((pill) =>
      pill.matchCategorias.some((cat) => (categoryCounts.get(cat.toUpperCase()) || 0) > 0)
    );

    return [
      ...populatedPills,
      { id: 'TODOS', label: 'Ver todo', matchCategorias: [] },
    ];
  }, [productosCarta]);

  const productosFiltrados = useMemo(() => {
    if (debouncedSearchQuery.trim()) {
      return searchAndRankProducts(productosCarta, debouncedSearchQuery);
    }

    const activePill = filterPills.find((p) => p.id === activeCategory);
    if (!activePill || activePill.id === 'TODOS') {
      return productosCarta;
    }

    return productosCarta.filter((prod) => {
      const catUpper = (prod.categoria || '').toUpperCase();
      return activePill.matchCategorias.includes(catUpper);
    });
  }, [productosCarta, activeCategory, debouncedSearchQuery, filterPills]);

  const cantidadesPorProducto = useMemo(() => {
    const map = new Map<number, number>();
    for (const item of cart) {
      const pid = Number(item.producto.id);
      map.set(pid, (map.get(pid) || 0) + item.cantidad);
    }
    return map;
  }, [cart]);

  const getCandidateProductsForOption = useCallback(
    (op: OpcionProducto): Producto[] => {
      if (Array.isArray(op.productos_permitidos_ids) && op.productos_permitidos_ids.length > 0) {
        const allowedSet = new Set(op.productos_permitidos_ids.map(Number));
        return productos.filter((p) => p.activo && allowedSet.has(Number(p.id)));
      }
      if (op.fuente_categoria_id) {
        return productos.filter((p) => p.activo && Number(p.categoria_id) === Number(op.fuente_categoria_id));
      }
      return [];
    },
    [productos]
  );

  const handleOpenCustomizer = useCallback(
    (producto: Producto, existingCartItem?: WebCartItem) => {
      const choiceGroups = getChoiceGroups(producto);
      const bevReq = getBeverageTempRequirement(producto, productos);
      setCustomizingProduct(producto);
      setEditingCartItemId(existingCartItem ? existingCartItem.cartItemId : null);
      setActiveGroupIdx(0);

      if (existingCartItem) {
        setGroupSelections(
          structuredClone(existingCartItem.seleccionesPorGrupo || {})
        );
        const parsedNote = parseBeverageTempsFromNote(
          existingCartItem.observacion,
          bevReq.count
        );
        setItemBeverageTemps(parsedNote.temps);
        setItemModalNote(parsedNote.cleanNote);
      } else {
        const initialGroups: Record<number, Record<number, number>> = {};
        choiceGroups.forEach((_, idx) => {
          initialGroups[idx] = {};
        });
        setGroupSelections(initialGroups);
        setItemBeverageTemps(Array(bevReq.count).fill(null));
        setItemModalNote('');
      }
    },
    [productos]
  );

  const handleProductAction = useCallback(
    (producto: Producto) => {
      runWithCooldown(`add-${Number(producto.id)}`, 320, () => {
        const choiceGroups = getChoiceGroups(producto);
        const beverageReq = getBeverageTempRequirement(producto, productos);
        if (choiceGroups.length === 0 && !beverageReq.required) {
          const pid = Number(producto.id);
          const fixedList = getFixedOptions(producto);
          setCart((prev) => {
            const existingIdx = prev.findIndex(
              (item) =>
                Number(item.producto.id) === pid &&
                Object.keys(item.saboresCounts).length === 0 &&
                !item.observacion
            );
            if (existingIdx !== -1) {
              return prev.map((item, idx) =>
                idx === existingIdx ? { ...item, cantidad: item.cantidad + 1 } : item
              );
            }
            return [
              ...prev,
              {
                cartItemId: `${pid}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                producto,
                cantidad: 1,
                seleccionesPorGrupo: {},
                saboresCounts: {},
                saboresDetalle: [],
                incluidosFijos: fixedList,
              },
            ];
          });
          return;
        }

        handleOpenCustomizer(producto);
      });
    },
    [productos, handleOpenCustomizer, runWithCooldown]
  );

  const handleUpdateCartQty = (cartItemId: string, delta: number) => {
    runWithCooldown(
      `qty-${cartItemId}-${delta > 0 ? 'inc' : 'dec'}`,
      150,
      () => {
        setCart((prev) =>
          prev
            .map((item) =>
              item.cartItemId === cartItemId
                ? { ...item, cantidad: item.cantidad + delta }
                : item
            )
            .filter((item) => item.cantidad > 0)
        );
      }
    );
  };

  const handleUpdateCartItemNote = (cartItemId: string, note: string) => {
    const clean = note.trim();
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId
          ? { ...item, observacion: clean || undefined }
          : item
      )
    );
  };

  const handleAdjustDirectProductQty = (producto: Producto, delta: number) => {
    const pid = Number(producto.id);
    runWithCooldown(
      `direct-${pid}-${delta > 0 ? 'inc' : 'dec'}`,
      150,
      () => {
        const existingIndex = cart.findIndex(
          (item) =>
            Number(item.producto.id) === pid &&
            Object.keys(item.saboresCounts).length === 0 &&
            !item.observacion
        );
        if (existingIndex !== -1) {
          handleUpdateCartQty(cart[existingIndex].cartItemId, delta);
        } else if (delta < 0) {
          const fallbackIdx = cart.findLastIndex((item) => Number(item.producto.id) === pid);
          if (fallbackIdx !== -1) {
            handleUpdateCartQty(cart[fallbackIdx].cartItemId, delta);
          }
        } else if (delta > 0) {
          handleProductAction(producto);
        }
      }
    );
  };

  const handleEditCartItem = (item: WebCartItem) => {
    const choiceGroups = getChoiceGroups(item.producto);
    const beverageReq = getBeverageTempRequirement(item.producto, productos);
    if (choiceGroups.length === 0 && !beverageReq.required) return;
    handleOpenCustomizer(item.producto, item);
    setIsCartDrawerOpen(false);
  };

  const handleAdjustOptionQty = (
    groupIdx: number,
    optionProdId: number,
    delta: number,
    maxAllowed: number
  ) => {
    runWithCooldown(
      `opt-${groupIdx}-${optionProdId}-${delta > 0 ? 'inc' : 'dec'}`,
      140,
      () => {
        setGroupSelections((prev) => {
          const currentGroup = { ...(prev[groupIdx] || {}) };
          const currentTotal = Object.values(currentGroup).reduce((acc, v) => acc + v, 0);
          const currentVal = currentGroup[optionProdId] || 0;

          if (delta > 0 && currentTotal >= maxAllowed) return prev;
          if (delta < 0 && currentVal <= 0) return prev;

          const nextVal = Math.max(0, currentVal + delta);
          if (nextVal === 0) delete currentGroup[optionProdId];
          else currentGroup[optionProdId] = nextVal;

          const nextState = { ...prev, [groupIdx]: currentGroup };

          if (customizingProduct && delta > 0 && currentTotal + delta === maxAllowed) {
            const groups = getChoiceGroups(customizingProduct);
            const nextIncompleteIdx = groups.findIndex((_g, idx) => {
              if (idx === groupIdx) return false;
              const gMap = nextState[idx] || {};
              const gSum = Object.values(gMap).reduce((a, b) => a + b, 0);
              return gSum < Number(groups[idx].cantidad_max);
            });
            if (nextIncompleteIdx !== -1) {
              setTimeout(() => setActiveGroupIdx(nextIncompleteIdx), 180);
            } else if (customizingBeverageTempReq.required) {
              const bevCount = Math.max(1, customizingBeverageTempReq.count);
              const missingAnyBev = Array.from(
                { length: bevCount },
                (_, i) => itemBeverageTemps[i] ?? null
              ).some((t) => !t);
              if (missingAnyBev) {
                setTimeout(() => setActiveGroupIdx(groups.length), 200);
              }
            }
          }
          return nextState;
        });
      }
    );
  };

  const customizingBeverageTempReq = useMemo<BeverageTempRequirement>(() => {
    if (!customizingProduct) {
      return { required: false, label: '', isCombo: false, count: 0 };
    }
    return getBeverageTempRequirement(customizingProduct, productos);
  }, [customizingProduct, productos]);

  const handleSetBeverageTempAt = (index: number, temp: BeverageTemp) => {
    setItemBeverageTemps((prev) => {
      const next = Array.from(
        { length: Math.max(prev.length, index + 1) },
        (_, i) => prev[i] ?? null
      );
      next[index] = temp;
      return next;
    });
  };

  const handleSetAllBeverageTemps = (temp: BeverageTemp) => {
    const count = Math.max(1, customizingBeverageTempReq.count);
    setItemBeverageTemps(Array(count).fill(temp));
  };

  const modalValidation = useMemo(() => {
    if (!customizingProduct) {
      return {
        isComplete: false,
        totalSelected: 0,
        totalRequired: 0,
        remainingInActive: 0,
        firstIncompleteIdx: 0,
        selectedBeveragesCount: 0,
        requiredBeveragesCount: 0,
      };
    }
    const groups = getChoiceGroups(customizingProduct);
    let totalSelected = 0;
    let totalRequired = 0;
    let firstIncompleteIdx = -1;

    groups.forEach((g, idx) => {
      const max = Number(g.cantidad_max) || 1;
      const gMap = groupSelections[idx] || {};
      const sum = Object.values(gMap).reduce((a, b) => a + b, 0);
      totalSelected += sum;
      totalRequired += max;
      if (sum < max && firstIncompleteIdx === -1) firstIncompleteIdx = idx;
    });

    const activeGroup = groups[activeGroupIdx];
    const activeSum = Object.values(groupSelections[activeGroupIdx] || {}).reduce((a, b) => a + b, 0);
    const remainingInActive = activeGroup ? Math.max(0, Number(activeGroup.cantidad_max) - activeSum) : 0;

    const groupsComplete = totalSelected === totalRequired;
    const bevReqCount = customizingBeverageTempReq.required
      ? customizingBeverageTempReq.count
      : 0;
    const selectedBeveragesCount = itemBeverageTemps
      .slice(0, bevReqCount)
      .filter(Boolean).length;
    const beverageComplete =
      !customizingBeverageTempReq.required || selectedBeveragesCount === bevReqCount;
    const hasAnyRequirement = totalRequired > 0 || customizingBeverageTempReq.required;

    return {
      isComplete: hasAnyRequirement && groupsComplete && beverageComplete,
      totalSelected,
      totalRequired,
      remainingInActive,
      firstIncompleteIdx: firstIncompleteIdx === -1 ? 0 : firstIncompleteIdx,
      selectedBeveragesCount,
      requiredBeveragesCount: bevReqCount,
    };
  }, [
    customizingProduct,
    groupSelections,
    activeGroupIdx,
    customizingBeverageTempReq.required,
    customizingBeverageTempReq.count,
    itemBeverageTemps,
  ]);

  const handleConfirmCustomProduct = () => {
    if (!customizingProduct) return;
    if (!modalValidation.isComplete) {
      if (modalValidation.totalSelected < modalValidation.totalRequired) {
        setActiveGroupIdx(modalValidation.firstIncompleteIdx);
      } else if (
        customizingBeverageTempReq.required &&
        modalValidation.selectedBeveragesCount < modalValidation.requiredBeveragesCount
      ) {
        setActiveGroupIdx(getChoiceGroups(customizingProduct).length);
      }
      return;
    }

    runWithCooldown(`confirm-custom-${Number(customizingProduct.id)}`, 500, () => {
      const combinedCounts: Record<number, number> = {};
      const detalleList: { id: number; nombre: string; count: number }[] = [];

      Object.values(groupSelections).forEach((gMap) => {
        Object.entries(gMap).forEach(([sidStr, count]) => {
          const sid = Number(sidStr);
          if (count > 0) combinedCounts[sid] = (combinedCounts[sid] || 0) + count;
        });
      });

      Object.entries(combinedCounts).forEach(([sidStr, count]) => {
        const sid = Number(sidStr);
        const p = productMap.get(sid);
        if (p && count > 0) {
          detalleList.push({ id: sid, nombre: cleanFlavorDisplayName(p.nombre), count });
        }
      });

      const fixedList = getFixedOptions(customizingProduct);
      const formattedNote = formatNoteWithBeverageTemps(
        customizingBeverageTempReq.required
          ? itemBeverageTemps.slice(0, customizingBeverageTempReq.count)
          : [],
        itemModalNote,
        customizingBeverageTempReq.isCombo
      );
      const cleanNote = formattedNote || undefined;

      if (editingCartItemId) {
        setCart((prev) =>
          prev.map((item) =>
            item.cartItemId === editingCartItemId
              ? {
                  ...item,
                  seleccionesPorGrupo: groupSelections,
                  saboresCounts: combinedCounts,
                  saboresDetalle: detalleList,
                  incluidosFijos: fixedList,
                  observacion: cleanNote,
                }
              : item
          )
        );
        setCustomizingProduct(null);
        setEditingCartItemId(null);
        setItemBeverageTemps([]);
        setIsCartDrawerOpen(true);
      } else {
        const pid = Number(customizingProduct.id);
        const hasChoiceGroups = getChoiceGroups(customizingProduct).length > 0;
        setCart((prev) => {
          if (!hasChoiceGroups) {
            const existingIdx = prev.findIndex(
              (item) =>
                Number(item.producto.id) === pid &&
                Object.keys(item.saboresCounts).length === 0 &&
                (item.observacion || undefined) === cleanNote
            );
            if (existingIdx !== -1) {
              return prev.map((item, idx) =>
                idx === existingIdx ? { ...item, cantidad: item.cantidad + 1 } : item
              );
            }
          }
          return [
            ...prev,
            {
              cartItemId: `${pid}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              producto: customizingProduct,
              cantidad: 1,
              seleccionesPorGrupo: groupSelections,
              saboresCounts: combinedCounts,
              saboresDetalle: detalleList,
              incluidosFijos: fixedList,
              observacion: cleanNote,
            },
          ];
        });
        setCustomizingProduct(null);
        setItemBeverageTemps([]);
      }
    });
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    runWithCooldown(`remove-${cartItemId}`, 300, () => {
      setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
    });
  };

  const handleRemoveDineInOnlyItems = useCallback(() => {
    setCart((prev) => prev.filter((item) => !isDineInOnlyProduct(item.producto)));
    toast.success('Cocteles retirados del pedido.');
  }, []);

  const totalCartItems = useMemo(() => cart.reduce((acc, item) => acc + item.cantidad, 0), [cart]);
  const prevCartItemsRef = useRef<number>(totalCartItems);
  const [isMobileCartPopping, setIsMobileCartPopping] = useState(false);

  useEffect(() => {
    const prev = prevCartItemsRef.current;
    prevCartItemsRef.current = totalCartItems;

    if (totalCartItems > prev) {
      let timerId: number | null = null;
      setIsMobileCartPopping(false);
      const rafId = window.requestAnimationFrame(() => {
        setIsMobileCartPopping(true);
        timerId = window.setTimeout(() => {
          setIsMobileCartPopping(false);
        }, 400);
      });
      return () => {
        window.cancelAnimationFrame(rafId);
        if (timerId !== null) window.clearTimeout(timerId);
      };
    }
  }, [totalCartItems]);

  const subtotalCart = useMemo(
    () =>
      Math.round(
        (cart.reduce((acc, item) => acc + Number(item.producto.precio) * item.cantidad, 0) + Number.EPSILON) * 100
      ) / 100,
    [cart]
  );

  const umashiFastCode = useMemo(() => {
    const cleanContactPhone = contactPhone.trim();
    const detalleServicioForCode =
      cleanContactPhone && activeServiceDetail
        ? `${cleanContactPhone} - ${activeServiceDetail}`
        : cleanContactPhone || activeServiceDetail || (orderMode === 'MESA' ? '' : undefined);

    return encodeUmashiOrderCode(
      cart.map((item) => ({
        producto_id: Number(item.producto.id),
        cantidad: item.cantidad,
        sabores_counts: item.saboresCounts,
        observacion: item.observacion,
      })),
      notasCocinaGeneral,
      {
        tipoServicio: activeServiceType,
        detalleServicio: detalleServicioForCode,
        ...(orderMode === 'DELIVERY' && deliveryQuote
          ? {
              costoEnvio:
                deliveryQuote.modalidad === 'LOCAL'
                  ? deliveryQuote.costoEnvio
                  : 0,
              repartidorTipo: deliveryQuote.modalidad,
            }
          : {}),
      }
    );
  }, [
    cart,
    notasCocinaGeneral,
    activeServiceType,
    activeServiceDetail,
    contactPhone,
    orderMode,
    deliveryQuote,
  ]);

  const handleCopyCode = async () => {
    if (!umashiFastCode || cart.length === 0) return;
    try {
      await navigator.clipboard.writeText(umashiFastCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    } catch {
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    }
  };

  const handleSendWhatsApp = () => {
    triggerSendWhatsApp(() => {
      if (cart.length === 0) return false;

      const dineInItems = cart.filter((item) => isDineInOnlyProduct(item.producto));
      if (dineInItems.length > 0 && orderMode !== 'MESA') {
        toast.error(
          'Los cocteles y shots son solo para consumo en salón. Cambia a Mesa o quítalos del pedido.'
        );
        return false;
      }

      if ((orderMode === 'DELIVERY' || orderMode === 'RECOJO') && !activeServiceDetail) {
        const errMsg =
          orderMode === 'DELIVERY'
            ? 'Ingresa tu dirección y referencia para el delivery.'
            : 'Indica el nombre de quién recoge el pedido.';
        setServiceError(errMsg);
        serviceInputRef.current?.focus();
        return false;
      }

      const pErr = validateContactPhone(contactPhone);
      if (pErr) {
        setPhoneError(pErr);
        phoneInputRef.current?.focus();
        return false;
      }

      if (
        orderMode === 'DELIVERY' &&
        deliveryConfig.activo &&
        deliveryConfig.requerir_ubicacion_mapa &&
        !deliveryCoords
      ) {
        setLocationError(
          'Sin acceso a tu ubicación no podemos calcular el delivery ni procesar tu pedido. Pulsa "Permitir acceso a mi ubicación".'
        );
        return false;
      }

      if (!acceptedTerms) {
        setTermsError('Debes aceptar los Términos y Condiciones para enviar tu pedido.');
        return false;
      }

      if (!acceptedAllergyDeclaration) {
        setAllergyError('Debes confirmar la declaración sobre alergias alimentarias para continuar.');
        return false;
      }

      const rawPhone = (config.whatsapp_numero || '51917001876').replace(/\D/g, '');
      const phone = rawPhone.startsWith('51') ? rawPhone : `51${rawPhone}`;

      const safeWa = (val: string) => val.replace(/\*/g, '').trim();
      const safeDetail = safeWa(activeServiceDetail);
      const safePhone = safeWa(contactPhone);

      const cleanContactPhone = contactPhone.trim();
      const detalleServicioForCode =
        cleanContactPhone && activeServiceDetail
          ? `${cleanContactPhone} - ${activeServiceDetail}`
          : cleanContactPhone || activeServiceDetail || (orderMode === 'MESA' ? '' : undefined);

      const resumenItems = cart
        .map((i) => `${i.cantidad}x ${i.producto.nombre}`)
        .join(', ')
        .slice(0, 380);

      const localDeliveryFee =
        orderMode === 'DELIVERY' &&
        deliveryQuote?.modalidad === 'LOCAL' &&
        typeof deliveryQuote.costoEnvio === 'number'
          ? deliveryQuote.costoEnvio
          : 0;

      const costoEnvioForOrder =
        orderMode === 'DELIVERY' && deliveryQuote ? localDeliveryFee : undefined;

      const estimatedTotal =
        Math.round((subtotalCart + localDeliveryFee + Number.EPSILON) * 100) / 100;

      const modalidadLines: string[] = [];
      if (orderMode === 'DELIVERY') {
        if (deliveryCoords && deliveryQuote) {
          modalidadLines.push(
            `Modalidad: ${
              deliveryQuote.modalidad === 'LOCAL'
                ? 'Delivery a Domicilio (Repartidor Local)'
                : 'Delivery vía InDrive'
            }`
          );
          modalidadLines.push(`Dirección: *${safeDetail}*`);
          modalidadLines.push(`Teléfono de contacto: *${safePhone}*`);
          modalidadLines.push(`Ubicación Google Maps: ${buildGoogleMapsUrl(deliveryCoords)}`);
        } else {
          modalidadLines.push(`Modalidad: Delivery a Domicilio`);
          modalidadLines.push(`Dirección: *${safeDetail}*`);
          modalidadLines.push(`Teléfono de contacto: *${safePhone}*`);
        }
      } else if (orderMode === 'RECOJO') {
        modalidadLines.push(
          `Modalidad: Recojo en Local (${config.direccion_texto || 'Calle Gamarra 358'})`
        );
        modalidadLines.push(`Quién recoge: ${safeDetail}`);
        modalidadLines.push(`Teléfono de contacto: *${safePhone}*`);
      } else {
        modalidadLines.push(`Modalidad: Consumo en mesa (mesa por asignar en local)`);
        if (safeDetail) {
          modalidadLines.push(`A nombre de: ${safeDetail}`);
        }
        modalidadLines.push(`Teléfono de contacto: *${safePhone}*`);
      }

      const cartSnapshot = structuredClone(cart);
      const totalCartItemsSnapshot = totalCartItems;
      const subtotalCartSnapshot = subtotalCart;
      const notasCocinaSnapshot = notasCocinaGeneral.trim();
      const umashiFastCodeSnapshot = umashiFastCode;
      const serviceTypeSnapshot = activeServiceType;
      const repartidorTipoSnapshot =
        orderMode === 'DELIVERY' ? deliveryQuote?.modalidad : undefined;

      const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      const waWindow = !isMobileDevice ? window.open('about:blank', '_blank') : null;
      if (waWindow) {
        try {
          waWindow.document.title = 'Abriendo WhatsApp · Umashi Makibar';
          waWindow.document.body.innerHTML =
            '<div style="font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#111111;color:#F4EFE6;text-align:center;padding:24px;"><div><p style="font-size:16px;font-weight:600;margin:0 0 6px;">Preparando tu pedido...</p><p style="font-size:13px;color:#A8A29E;margin:0;">Redirigiendo a WhatsApp en un instante.</p></div></div>';
          waWindow.opener = null;
        } catch {
          // ignore popup document write errors
        }
      }

      void (async () => {
        const shortResult = await registerShortWebOrder(
          {
            codigo_largo: umashiFastCodeSnapshot,
            tipo_servicio: serviceTypeSnapshot,
            detalle_servicio: detalleServicioForCode,
            repartidor_tipo: repartidorTipoSnapshot,
            costo_envio: costoEnvioForOrder,
            total_estimado: estimatedTotal,
            cantidad_items: totalCartItemsSnapshot,
            resumen_items: resumenItems,
          },
          1500
        );

        const codeForWhatsApp = shortResult?.codigo || umashiFastCodeSnapshot;

        const lines: string[] = [
          `NUEVO PEDIDO - UMASHI MAKIBAR 🍣🔥`,
          `----------------------------------`,
          `Código Rápido: \`${codeForWhatsApp}\``,
          ...modalidadLines,
          `----------------------------------`,
        ];

        cartSnapshot.forEach((item) => {
          const flavorSpecs = item.saboresDetalle.map((s) =>
            s.count > 1 ? `${s.count}x ${s.nombre}` : s.nombre
          );
          const fixedText =
            item.incluidosFijos.length > 0
              ? `Incluye: ${item.incluidosFijos.join(' + ')}`
              : '';
          const specSections = [flavorSpecs.join(', '), fixedText].filter(Boolean);
          const specsStr = specSections.length > 0 ? ` (${specSections.join(' · ')})` : '';
          lines.push(`• ${item.cantidad}x ${item.producto.nombre}${specsStr}`);
          if (item.observacion?.trim()) {
            lines.push(`  Nota: ${safeWa(item.observacion)}`);
          }
        });

        lines.push(`----------------------------------`);
        if (notasCocinaSnapshot) {
          lines.push(`Notas para cocina: ${notasCocinaSnapshot}`);
        }
        lines.push(`Hola Umashi, envío mi pedido con mi código rápido para atención inmediata.`);

        const encodedText = encodeURIComponent(lines.join('\n'));
        const whatsappUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${encodedText}`;

        if (waWindow && !waWindow.closed) {
          try {
            waWindow.opener = null;
          } catch {
            // ignore opener clear errors
          }
          waWindow.location.href = whatsappUrl;
        } else {
          window.location.href = whatsappUrl;
        }

        // Guardar último pedido confirmado para permitir repetir en 1 toque sin cuentas
        const previewLabels = cartSnapshot
          .slice(0, 2)
          .map((item) => `${item.cantidad}× ${item.producto.nombre}`);
        const extraCount = cartSnapshot.length > 2 ? ` +${cartSnapshot.length - 2}` : '';
        const nextLastOrder: LastConfirmedOrder = {
          savedAt: new Date().toISOString(),
          items: cartSnapshot,
          totalItems: totalCartItemsSnapshot,
          subtotal: subtotalCartSnapshot,
          summary: `${previewLabels.join(' + ')}${extraCount}`,
        };
        setLastOrder(nextLastOrder);
        setLastOrderDismissed(false);
        try {
          localStorage.setItem(CACHE_KEY_LAST_ORDER, JSON.stringify(nextLastOrder));
        } catch {
          // ignore storage errors
        }

        // Limpiar carrito y notas al confirmar para que el próximo pedido empiece en limpio
        setCart([]);
        setNotasCocinaGeneral('');
        setAcceptedTerms(false);
        setTermsError('');
        setAcceptedAllergyDeclaration(false);
        setAllergyError('');
        setIsCartDrawerOpen(false);
        try {
          localStorage.removeItem(CACHE_KEY_CART);
        } catch {
          // ignore storage errors
        }
        toast.success('¡Pedido enviado a WhatsApp! Tu carrito quedó listo para un nuevo pedido.');
      })();
    });
  };

  const handleRepeatLastOrder = useCallback(() => {
    runWithCooldown('repeat-last-order', 700, () => {
      if (!lastOrder || lastOrder.items.length === 0) return;

      const liveMap = new Map<number, Producto>();
      for (const p of productosCarta) {
        liveMap.set(Number(p.id), p);
      }

      const validItems: WebCartItem[] = [];
      lastOrder.items.forEach((savedItem, idx) => {
        const liveProd = liveMap.get(Number(savedItem.producto?.id));
        if (!liveProd) return;
        validItems.push({
          cartItemId: `${liveProd.id}-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          producto: liveProd,
          cantidad: Math.max(1, Number(savedItem.cantidad) || 1),
          seleccionesPorGrupo: structuredClone(savedItem.seleccionesPorGrupo || {}),
          saboresCounts: structuredClone(savedItem.saboresCounts || {}),
          saboresDetalle: structuredClone(savedItem.saboresDetalle || []),
          incluidosFijos: structuredClone(savedItem.incluidosFijos || []),
          observacion: savedItem.observacion,
        });
      });

      if (validItems.length > 0) {
        setCart(validItems);
        setIsCartDrawerOpen(true);
        toast.success('Último pedido cargado en tu carrito');
        return;
      }

      setLastOrder(null);
      try {
        localStorage.removeItem(CACHE_KEY_LAST_ORDER);
      } catch {
        // ignore
      }
      toast('Los platos de tu último pedido ya no están disponibles en carta.');
    });
  }, [lastOrder, productosCarta, runWithCooldown]);

  // ── 8. Compartir Producto Directo ──
  const handleShareProduct = useCallback((prod: Producto) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://umashimakibar.com';
    const shareUrl = `${origin}/carta?producto=${prod.id}`;
    const copyToClipboardFallback = () => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(shareUrl)
          .then(() => toast.success(`Enlace de "${prod.nombre}" copiado para compartir`))
          .catch(() => toast(`Comparte este enlace: ${shareUrl}`));
      } else {
        toast(`Comparte este enlace: ${shareUrl}`);
      }
    };

    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator
        .share({
          title: `${prod.nombre} | Umashi Makibar`,
          text: `Pide "${prod.nombre}" en Umashi Makibar Salaverry:`,
          url: shareUrl,
        })
        .catch(() => {
          copyToClipboardFallback();
        });
    } else {
      copyToClipboardFallback();
    }
  }, []);

  // ── 9. Deep Link (?producto=<id>) ──
  useEffect(() => {
    if (productosCarta.length === 0 || deepLinkHandledRef.current) return;
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const prodIdParam = params.get('producto');
    if (!prodIdParam) return;

    const target = productosCarta.find((p) => String(p.id) === String(prodIdParam));
    if (!target) return;

    deepLinkHandledRef.current = true;
    document.title = `${target.nombre} — Umashi Makibar`;

    const choiceGroups = getChoiceGroups(target);
    if (choiceGroups.length > 0) {
      handleProductAction(target);
    } else {
      const prodCatUpper = (target.categoria || '').toUpperCase();
      const matchedPill = filterPills.find(
        (pill) => pill.id !== 'TODOS' && pill.matchCategorias.includes(prodCatUpper)
      );
      setActiveCategory(matchedPill ? matchedPill.id : 'TODOS');
      setTimeout(() => {
        const el = document.querySelector(`[data-product-id="${target.id}"]`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
      setHighlightedProductId(Number(target.id));
      toast.success(`Plato seleccionado: "${target.nombre}"`);
      setTimeout(() => setHighlightedProductId(null), 4000);
    }
  }, [productosCarta, handleProductAction, filterPills]);

  const hasTopBanner =
    !bannerDismissed &&
    config.banner_activo !== false &&
    Boolean(config.banner_texto?.trim() || festividadActual);

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#F4EFE6] flex flex-col selection:bg-[#E51B1B] selection:text-white">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-[#161616] focus:border focus:border-[#E51B1B] focus:px-4 focus:py-2 focus:text-white button-sm"
      >
        Saltar al contenido principal
      </a>

      {/* Header Fijo con Washi Drawer y Acceso a Reservas */}
      <PublicHeaderDrawer
        isScrolled={isScrolled}
        isNavDrawerOpen={isNavDrawerOpen}
        onOpenNavDrawer={() => setIsNavDrawerOpen(true)}
        onCloseNavDrawer={() => setIsNavDrawerOpen(false)}
        totalCartItems={totalCartItems}
        subtotalCart={subtotalCart}
        onOpenCartDrawer={() => setIsCartDrawerOpen(true)}
        config={config}
        estadoLocal={estadoLocal}
        filterPills={filterPills}
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        onJumpToCategory={handleJumpToCategory}
        onOpenLegal={handleOpenLegal}
        onOpenReservaModal={() => setIsReservaModalOpen(true)}
        activeSection={activeSection}
      />

      <main
        id="contenido-principal"
        className={`relative flex-1 w-full flex flex-col ${
          isSelectingForReserva && !isReservaModalOpen
            ? 'pb-24'
            : totalCartItems > 0
            ? 'pb-24 md:pb-0'
            : ''
        }`}
      >
        {/* 1. Banner Festivo Superior */}
        <FestiveAnnouncementBanner
          config={config}
          festividadActual={festividadActual}
          dismissed={bannerDismissed}
          onDismiss={() => setBannerDismissed(true)}
        />

        {/* 2. Hero Editorial */}
        <HeroSection
          config={config}
          estadoLocal={estadoLocal}
          hasTopBanner={hasTopBanner}
          onOpenReservaModal={() => setIsReservaModalOpen(true)}
          onExploreCategory={handleJumpToCategory}
          makisCount={saboresMakisNombres.length}
          alitasCount={saboresAlitasNombres.length}
        />

        {/* 3. Imperdibles del Chef */}
        <ImperdiblesSection
          productosDestacados={productosDestacados}
          onProductAction={handleProductAction}
          onShareProduct={handleShareProduct}
          onExploreCategory={handleJumpToCategory}
          saboresMakis={saboresMakisNombres}
          saboresAlitas={saboresAlitasNombres}
        />

        {/* 4. Catálogo Completo */}
        <CatalogoSection
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filterPills={filterPills}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          productosCarta={productosCarta}
          productosFiltrados={productosFiltrados}
          cantidadesPorProducto={cantidadesPorProducto}
          highlightedProductId={highlightedProductId}
          onProductAction={handleProductAction}
          onAdjustDirectProductQty={handleAdjustDirectProductQty}
          onShareProduct={handleShareProduct}
          lastOrder={!lastOrderDismissed && cart.length === 0 ? lastOrder : null}
          onRepeatLastOrder={handleRepeatLastOrder}
          onDismissLastOrder={() => setLastOrderDismissed(true)}
        />

        {/* 7. Preguntas Frecuentes + CTA Final */}
        <FaqAndFinalCtaSection
          config={config}
          onOpenReservaModal={() => setIsReservaModalOpen(true)}
        />

        {/* 8. Footer Institucional con Google Maps y Legal */}
        <InstitutionalFooter
          config={config}
          onOpenLegal={handleOpenLegal}
          onOpenReservaModal={() => setIsReservaModalOpen(true)}
          hideMapIframe={
            isReservaModalOpen ||
            isCartDrawerOpen ||
            legalModalOpen ||
            Boolean(customizingProduct) ||
            isNavDrawerOpen
          }
        />
      </main>

      {/* Botón Flotante Móvil */}
      {totalCartItems > 0 &&
        !isSelectingForReserva &&
        !isCartDrawerOpen &&
        !customizingProduct &&
        !isNavDrawerOpen &&
        !legalModalOpen &&
        !isReservaModalOpen && (
          <aside className="md:hidden fixed bottom-3 left-3 right-3 z-30 pointer-events-none nikkei-float-pill-enter">
            <button
              type="button"
              data-cart-target="mobile"
              onClick={() => setIsCartDrawerOpen(true)}
              className={`pointer-events-auto w-full max-w-sm mx-auto rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white px-4 py-3 text-xs sm:text-sm font-semibold border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.65)] flex items-center justify-center gap-2.5 whitespace-nowrap active:scale-[0.98] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer font-mono-ui ${
                isMobileCartPopping ? 'nikkei-cart-pop' : ''
              }`}
            >
              <ShoppingBag size={16} weight="bold" className="shrink-0" />
              <span>
                Ver pedido · {totalCartItems} · S/ {subtotalCart.toFixed(2)}
              </span>
              <ArrowRight size={15} weight="bold" className="shrink-0" />
            </button>
          </aside>
        )}

      {/* Barra Flotante Contextual: Armando Reserva */}
      {isSelectingForReserva &&
        !isReservaModalOpen &&
        !isCartDrawerOpen &&
        !customizingProduct &&
        !isNavDrawerOpen &&
        !legalModalOpen && (
          <aside className="fixed bottom-3 left-3 right-3 z-30 pointer-events-none nikkei-float-pill-enter">
            <div className="pointer-events-auto w-full max-w-2xl mx-auto rounded-2xl md:rounded-full bg-[#161616]/95 backdrop-blur-md border border-[#E51B1B]/45 shadow-[0_14px_36px_rgba(0,0,0,0.8)] px-3.5 py-2.5 flex items-center justify-between gap-2.5">
              <div className="min-w-0 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#E51B1B]/15 border border-[#E51B1B]/35 text-[#E51B1B] flex items-center justify-center shrink-0">
                  <CalendarBlank size={16} weight="regular" />
                </div>
                <div className="min-w-0 text-left">
                  <p className="text-xs font-semibold text-[#F4EFE6] truncate">
                    Armando reserva ({reservaDraft.ocasion} · {reservaDraft.hora})
                  </p>
                  <p className="font-mono-ui tabular-nums text-[11px] text-zinc-300 truncate">
                    {totalCartItems > 0
                      ? `${totalCartItems} ${totalCartItems === 1 ? 'ítem' : 'ítems'} · S/ ${subtotalCart.toFixed(2)}`
                      : 'Elige tus platos de la carta'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsReservaModalOpen(true)}
                  className="rounded-full bg-[#E51B1B] hover:bg-[#C41414] text-white px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 shadow-[0_4px_14px_rgba(229,27,27,0.35)] active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap"
                >
                  <span>Volver a mi reserva</span>
                  <ArrowRight size={14} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsSelectingForReserva(false)}
                  aria-label="Salir del modo reserva"
                  title="Salir del modo reserva"
                  className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={15} weight="bold" />
                </button>
              </div>
            </div>
          </aside>
        )}

      {/* Botón Flotante ScrollToTop estilo Desgy */}
      {showScrollTop &&
        !isCartDrawerOpen &&
        !customizingProduct &&
        !isNavDrawerOpen &&
        !legalModalOpen &&
        !isReservaModalOpen && (
          <button
            type="button"
            aria-label="Volver arriba"
            onClick={() => {
              const reduced =
                typeof window !== 'undefined' &&
                window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
            }}
            className={`fixed left-3.5 md:left-auto md:right-6 z-30 ${
              isSelectingForReserva
                ? 'bottom-24 md:bottom-7'
                : totalCartItems > 0
                ? 'bottom-20 md:bottom-7'
                : 'bottom-5 md:bottom-7'
            } w-9 h-9 md:w-11 md:h-11 rounded-full bg-[#111111]/85 backdrop-blur-md hover:bg-[#E51B1B] border border-white/20 hover:border-[#E51B1B] text-[#F4EFE6] hover:text-white shadow-[0_10px_24px_rgba(0,0,0,0.6)] flex items-center justify-center transition-all duration-300 active:scale-95 cursor-pointer nikkei-scroll-top-enter`}
          >
            <ArrowUp size={20} weight="bold" />
          </button>
        )}

      {/* Modal Customizer de Sabores */}
      <ProductCustomizerModal
        customizingProduct={customizingProduct}
        editingCartItemId={editingCartItemId}
        activeGroupIdx={activeGroupIdx}
        setActiveGroupIdx={setActiveGroupIdx}
        groupSelections={groupSelections}
        itemModalNote={itemModalNote}
        setItemModalNote={setItemModalNote}
        beverageTempReq={customizingBeverageTempReq}
        beverageTemps={itemBeverageTemps}
        onSetBeverageTempAt={handleSetBeverageTempAt}
        onSetAllBeverageTemps={handleSetAllBeverageTemps}
        onClose={() => {
          setCustomizingProduct(null);
          setEditingCartItemId(null);
          setItemBeverageTemps([]);
        }}
        onAdjustOptionQty={handleAdjustOptionQty}
        onConfirmCustomProduct={handleConfirmCustomProduct}
        modalValidation={modalValidation}
        getCandidateProductsForOption={getCandidateProductsForOption}
        onShareProduct={handleShareProduct}
      />

      {/* Drawer Carrito / Checkout WhatsApp */}
      <CartCheckoutDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        cart={cart}
        totalCartItems={totalCartItems}
        subtotalCart={subtotalCart}
        orderMode={orderMode}
        setOrderMode={setOrderMode}
        deliveryAddress={deliveryAddress}
        setDeliveryAddress={setDeliveryAddress}
        pickupPerson={pickupPerson}
        setPickupPerson={setPickupPerson}
        mesaNumeroWeb={mesaNumeroWeb}
        setMesaNumeroWeb={setMesaNumeroWeb}
        contactPhone={contactPhone}
        setContactPhone={(val) => {
          setContactPhone(val);
          if (phoneError) setPhoneError('');
        }}
        phoneError={phoneError}
        setPhoneError={setPhoneError}
        onBlurContactPhone={() => {
          if (contactPhone.trim()) {
            setPhoneError(validateContactPhone(contactPhone));
          }
        }}
        phoneInputRef={phoneInputRef}
        serviceError={serviceError}
        setServiceError={setServiceError}
        serviceInputRef={serviceInputRef}
        notasCocinaGeneral={notasCocinaGeneral}
        setNotasCocinaGeneral={setNotasCocinaGeneral}
        umashiFastCode={umashiFastCode}
        codeCopied={codeCopied}
        onCopyCode={handleCopyCode}
        onSendWhatsApp={handleSendWhatsApp}
        isSendingWhatsApp={isSendingWhatsApp}
        onUpdateCartQty={handleUpdateCartQty}
        onUpdateCartItemNote={handleUpdateCartItemNote}
        onRemoveCartItem={handleRemoveCartItem}
        onRemoveDineInOnlyItems={handleRemoveDineInOnlyItems}
        onEditCartItem={handleEditCartItem}
        productosCarta={productosCarta}
        onQuickAddSuggested={handleProductAction}
        config={config}
        estadoLocal={estadoLocal}
        deliveryConfig={deliveryConfig}
        deliveryCoords={deliveryCoords}
        onChangeDeliveryCoords={handleChangeDeliveryCoords}
        deliveryQuote={deliveryQuote}
        locationError={locationError}
        acceptedTerms={acceptedTerms}
        onToggleAcceptedTerms={(next) => {
          setAcceptedTerms(next);
          if (next && termsError) setTermsError('');
        }}
        termsError={termsError}
        acceptedAllergyDeclaration={acceptedAllergyDeclaration}
        onToggleAcceptedAllergyDeclaration={(next) => {
          setAcceptedAllergyDeclaration(next);
          if (next && allergyError) setAllergyError('');
        }}
        allergyError={allergyError}
        onOpenLegal={handleOpenLegal}
      />

      {/* Modal de Reservas y Eventos */}
      <ReservaEventosModal
        isOpen={isReservaModalOpen}
        onClose={() => setIsReservaModalOpen(false)}
        config={config}
        cart={cart}
        cartSubtotal={subtotalCart}
        draft={reservaDraft}
        onChangeDraft={setReservaDraft}
        onChooseFromMenu={handleChooseFromMenuForReserva}
        onUpdateItemQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onReservationSent={() => {
          setIsSelectingForReserva(false);
        }}
      />

      {/* Modal Legal */}
      <LegalComplianceModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTopic={selectedLegalTopic}
        config={config}
      />
    </div>
  );
};
