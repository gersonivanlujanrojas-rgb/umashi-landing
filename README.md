# 🍣 Umashi Makibar — Carta Online & Landing Web

[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-24%2F7-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://pages.cloudflare.com/)

Aplicación web de producción de **Umashi Makibar** (Salaverry, La Libertad — Perú): experiencia editorial Nikkei orientada a conversión rápida desde móvil, cálculo automático de tarifas de delivery por polígonos GPS y cumplimiento normativo peruano 24/7.

🌐 **Sitio en producción:** [umashimakibar.com](https://umashimakibar.com)

---

## ✨ Funcionalidades Principales

- **Arquitectura Híbrida 24/7 (Instant-Load + Live Sync):** Renderiza de forma inmediata desde un snapshot estático y caché local, mientras sincroniza silenciosamente en segundo plano con la API pública del sistema POS para reflejar precios, platos, banners y horarios en tiempo real sin interrupciones ni errores `502` si el servidor local está desconectado.
- **Motor Geoespacial de Delivery por Zonas:** Solicita geolocalización nativa del navegador (`Permissions-Policy: geolocation=(self)`) y evalúa la ubicación del cliente mediante algoritmos de **Ray Casting** (punto en polígono), **área proyectada (Shoelace)** para priorizar zonas concéntricas y **Haversine** para enrutamiento automático hacia tarifa local o InDrive.
- **Personalizador de Platos y Combos:** Flujo interactivo por pasos para selección de sabores, piezas y notas de cocina, con búsqueda en tiempo real (`debounce`), filtrado por categorías y carrito persistente.
- **Checkout Express (`UMA-...`):** Genera un código compacto codificado con el detalle del pedido, tarifa de envío calculada y enlace directo a Google Maps listo para recepción inmediata por WhatsApp y decodificación en caja.
- **Cumplimiento Legal Perú (24/7):**
  - **Libro de Reclamaciones Virtual** conforme a la Ley N° 29571, D.S. 011-2011-PCM y Ley N° 31435 (cálculo automático de 15 días hábiles).
  - **Canal de Derechos ARCO** conforme a la Ley N° 29733.
  - Registro directo en el buzón oficial cuando el backend está en línea, con respaldo automático offline (folio numerado, constancia `.html` imprimible y envío por correo/WhatsApp).
- **Horarios y Festividades Locales:** Evaluación automática de apertura/cierre en zona horaria `America/Lima` y banners dinámicos de festividades peruanas.

---

## 🏗️ Arquitectura Híbrida

```mermaid
flowchart LR
    U[Cliente Web / Móvil] --> CF[Cloudflare Pages Edge]
    CF --> APP[SPA React + Snapshot Estático]
    APP -->|Carga instantánea 0ms| UI[Carta Online 24/7]
    APP -.->|Sync silencioso en segundo plano| API[API Pública POS]
    API -.->|Online: actualiza catálogo y caché| UI
    API -.->|Offline / Timeout: fallback invisible| UI
```

---

## 📁 Estructura del Proyecto

```text
umashi-landing/
├── public/
│   ├── _headers              # Cabeceras de seguridad HTTP y Permissions-Policy (GPS)
│   ├── _redirects            # Enrutamiento SPA para Cloudflare Pages
│   └── images/               # Activos optimizados de portada y categorías
├── src/
│   ├── components/           # Hero, Catálogo, Personalizador, Carrito, GPS y Modal Legal
│   ├── data/                 # Snapshot estático del catálogo y normalizador tipado
│   ├── hooks/                # useDebounce, useScrollReveal
│   ├── pages/                # Vista principal de Carta Online y rutas legales
│   ├── services/             # Cliente HTTP resiliente con timeout y módulo legal 24/7
│   ├── types/                # Contratos TypeScript de catálogo, zonas y registros legales
│   └── utils/                # Motor geoespacial (Ray Casting/Haversine), códigos UMA y horarios
└── vite.config.ts
```

---

## 🛡️ Seguridad

- **Cero secretos en el cliente:** El repositorio no contiene llaves privadas, credenciales ni lógica interna del POS; cualquier campo sensible es omitido antes de construir el snapshot público.
- **Cabeceras endurecidas (`public/_headers`):** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`.
- **Prevención XSS en constancias:** Todo contenido ingresado por el usuario es saneado antes de generar constancias HTML descargables.
- **Dependencias limpias:** `0` vulnerabilidades en producción (`npm audit --omit=dev`).

---

## 💻 Ejecución Local

```bash
# Clonar el repositorio
git clone https://github.com/gersonivanlujanrojas-rgb/umashi-landing.git
cd umashi-landing

# Instalar dependencias
npm install

# Iniciar entorno de desarrollo
npm run dev

# Verificar tipos y compilar para producción
npm run build
```

> **Variable opcional (`.env`):** `VITE_API_BASE_URL` permite apuntar el sincronizador en vivo a una instancia personalizada del endpoint público (`/api/public/catalogo`). Si no se define, utiliza el endpoint público de producción con fallback estático automático.

---

Desarrollado por **Gerson Luján** para **Umashi Makibar**.
