# Umashi Makibar — Carta Online & Landing Híbrida 24/7

Landing page y Carta Online de producción de **Umashi Makibar** (`umashimakibar.com`, Salaverry — Perú). Diseñada con estética editorial Nikkei (AKARI × Maido) sobre arquitectura **Híbrida 24/7 (Sincronización en vivo + Respaldo Estático)** desplegada en Cloudflare Pages.

---

## 🚀 Características Principales

1. **Arquitectura Híbrida 24/7 (Alta Disponibilidad):**
   - Abre al instante desde el catálogo estático (`src/data/cartaPublica.json`) + caché local, garantizando disponibilidad 24/7 sin errores `502`.
   - Sincroniza automáticamente en segundo plano con la API pública del sistema POS cuando está en línea para reflejar precios, platos, banners y horarios en tiempo real.
2. **Cálculo Automático de Delivery por Zonas GPS:**
   - Solicita geolocalización nativa del navegador (`Permissions-Policy: geolocation=(self)`) para evaluar polígonos tarifarios (Ray Casting + Haversine) y asignar tarifa local o ruta InDrive automáticamente.
3. **Módulo Legal & Libro de Reclamaciones (Perú):**
   - Cumplimiento de la Ley N° 29571, D.S. 011-2011-PCM y Ley N° 31435 (plazo legal de 15 días hábiles) + Derechos ARCO (Ley N° 29733).
   - Registro directo al buzón oficial del POS cuando está en línea, con respaldo automático 24/7 (folio oficial, constancia HTML saneada imprimible, Web3Forms y WhatsApp).
4. **Checkout Express por WhatsApp (`UMA-...`):**
   - Generador de código compacto con detalle del pedido, tarifa de delivery y enlace directo a Google Maps para recepción inmediata en caja y cocina.
5. **Seguridad y Hardening Frontend:**
   - Cero credenciales o llaves privadas en el repositorio, cabeceras de seguridad en `public/_headers` (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`) y `0` vulnerabilidades en dependencias de producción (`npm audit`).

---

## 🛠️ Tecnologías

- **React 19** + **TypeScript**
- **Vite 8** (Compilador ESM ultrarrápido)
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **React Router 7**
- **React Hot Toast**

---

## 💻 Desarrollo Local

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev

# 3. Compilar para producción (Type-check + Vite build)
npm run build

# 4. Previsualizar la compilación de producción
npm run preview
```

---

## 🌐 Despliegue en Cloudflare Pages

### Paso 1: Subir a GitHub

```bash
git remote add origin https://github.com/TU_USUARIO/umashi-landing.git
git branch -M main
git push -u origin main
```

### Paso 2: Conectar en Cloudflare Pages

1. Inicia sesión en el panel de **Cloudflare**.
2. Dirígete a **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
3. Selecciona el repositorio `umashi-landing`.
4. Configura los parámetros de compilación:
   - **Framework preset**: `Vite` (o `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node.js version**: `20` o superior (en Environment Variables: `NODE_VERSION = 20`)
5. Haz clic en **Save and Deploy**.

### Paso 3: Configurar Dominio Personalizado

- En la pestaña **Custom domains** de tu proyecto en Cloudflare Pages, agrega `umashimakibar.com` y `www.umashimakibar.com`.
- Cloudflare gestionará automáticamente los certificados SSL/TLS y el enrutamiento estático mediante los archivos `public/_redirects` y `public/_headers` ya incluidos en el proyecto.
