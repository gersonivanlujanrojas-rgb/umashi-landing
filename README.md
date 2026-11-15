# Umashi Makibar — Carta Online & Landing 24/7 (Standalone)

Repositorio estático, ultraligero e independiente de la Carta Online y presencia institucional de **Umashi Makibar** (Salaverry, Perú). Diseñado con arquitectura Jamstack editorial (AKARI × Maido), cero dependencias del servidor POS y operatividad 24/7 de alta resiliencia.

---

## 🚀 Características Principales

1. **Cero Conexión al Servidor POS (100% Standalone 24/7):**
   - No depende de APIs backend ni sockets del sistema operativo del restaurante.
   - Si el POS se apaga, reinicia o desconecta, la carta y los pedidos siguen funcionando de forma ininterrumpida.
2. **Fuente Única de Datos Estática:**
   - Lee directamente el catálogo estructurado desde `src/data/cartaPublica.json` con optimizador automático de imágenes fallback en `src/data/cartaPublicaLoader.ts`.
3. **Módulo Legal & Libro de Reclamaciones 24/7:**
   - Cumplimiento estricto de la Ley N° 29571, D.S. 011-2011-PCM y Ley N° 31435 (plazo legal máximo de 15 días hábiles improrrogables).
   - Generación de folios oficiales numerados (`LR-YYYYMMDD-XXXX` y `ARCO-YYYYMMDD-XXXX`).
   - Envío serverless vía Web3Forms (si está configurada la llave de acceso) + respaldo automático en `localStorage`.
   - Generador y descarga instantánea de constancia en archivo `.html` interactivo e imprimible, envío por correo (`mailto:`) y envío por WhatsApp.
4. **Checkout por WhatsApp con Código Rápido (`UMA-...`):**
   - Generador de código compacto para atención express en caja o salón.
   - Soporte para modalidades Delivery, Recojo en local y Consumo en mesa.
   - Cálculo dinámico de horario de atención oficial de Lima (America/Lima) y festividades peruanas.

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
