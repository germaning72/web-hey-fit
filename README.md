# Hey Fit Perú — Página web promocional

Sitio web promocional de **Hey Fit**, la gaseosa funcional de AJE: 0% azúcar, 0% calorías y con Quemacel (té verde, café verde, L-carnitina y fibra soluble).

> Propuesta de sitio web (versión de demostración). El logo, las fotos de eventos y las de merchandising son espacios por reemplazar con el material oficial de la marca.

## Módulos

| # | Sección | Ancla | Descripción |
|---|---------|-------|-------------|
| 0 | Inicio | `#inicio` | Menú fijo, titular, sellos 0% azúcar / 0% calorías / Quemacel, foto de campaña y franja de beneficios |
| 1 | Productos | `#productos` | **Interactivo**: selector de sabor (cambia colores y producto), selector de formato (lata 355 mL, botella 600 mL, botella 1.5 L) y quiz "¿Cuál es tu mood hoy?" |
| 2 | Quiénes somos | `#nosotros` | Marca, historia (línea de tiempo 2026), misión, visión, cultura y público |
| 3 | Lo que nos diferencia | `#diferencia` | **Interactivo**: tarjetas de ingredientes de Quemacel, beneficios y "lo que representamos" |
| 4 | Formatos | `#formatos` | Unidades, packs de latas y botellas, presentaciones especiales y merchandising |
| 5 | Disponibilidad y eventos | `#donde` / `#eventos` | **Interactivo**: buscador de tiendas cercanas con mapa (tu ubicación o distrito, filtros por tipo de tienda, cadena y distancia, vista Google Maps y ruta "Cómo llegar"). Eventos con video y galería |
| 6 | Comunidad + footer | `#contacto` | Feed de Instagram, enlaces, newsletter y legales |

## Estructura del proyecto

```
.
├── index.html               # Página (todas las secciones)
├── netlify.toml             # Configuración de despliegue y cabeceras
├── assets/
│   ├── css/
│   │   ├── base.css         # Variables de marca, reset, tipografía, utilidades
│   │   └── sections.css     # Estilos de cada sección
│   ├── js/
│   │   ├── main.js          # Punto de entrada
│   │   ├── data.js          # Contenido: sabores, formatos, moods, ingredientes
│   │   ├── products.js      # Selector de sabor/formato y quiz
│   │   ├── quemacel.js      # Tarjetas de ingredientes
│   │   ├── locator.js       # Buscador de tiendas cercanas + mapa
│   │   ├── events.js        # Videos y galería de eventos
│   │   └── ui.js            # Franja, header, animaciones, formularios
│   └── img/
│       ├── productos/       # Latas y botellas por sabor (can-, bot600-, bot15-<sabor>.webp)
│       ├── packs/           # 4 Pack y Six Pack
│       ├── lifestyle/       # Fotos de campaña e Instagram
│       ├── eventos/         # Portadas y galería de eventos
│       ├── marcas/          # Logos de cadenas para el mapa + pin de "tu ubicación"
│       ├── merch/           # Kit Hey Fit, tomatodo y colección
│       └── favicon.svg
│   ├── video/               # Videos propios (MP4)
│   └── data/
│       └── tiendas-lima.json # Directorio de tiendas de Lima y Callao (OpenStreetMap)
└── docs/
    └── analisis-y-modulos.md
```

No necesita instalación ni paso de build: es HTML, CSS y JavaScript (módulos ES) sin dependencias.

## Ver en local

Los módulos JavaScript necesitan servirse por HTTP (no funcionan abriendo el archivo con doble clic):

```bash
# Opción 1: Python
python -m http.server 8080
# Opción 2: Node
npx serve .
```

Luego abre `http://localhost:8080`. En VS Code también funciona la extensión **Live Server**.

## Despliegue

Netlify está conectado a este repositorio: cada `git push` a `main` publica una nueva versión automáticamente (configuración en `netlify.toml`).

## Cómo editar el contenido

- **Sabores, textos de producto, moods del quiz, ingredientes y beneficios**: `assets/js/data.js`.
- **Nuevo sabor**: agrega la entrada en `FLAVORS` y sus 3 imágenes en `assets/img/productos/`.
- **Colores y tipografías de marca**: variables al inicio de `assets/css/base.css`.
- **Buscador de tiendas**: `assets/js/locator.js`. Usa datos abiertos de OpenStreetMap (Overpass API) y Nominatim, sin API key ni costo. Cadenas del filtro en `BRANDS`, tipos de tienda en `CATEGORIES`. La pestaña "Google Maps" usa el mapa embebido de Google (sin API key) y cada tienda abre la ruta en Google Maps. Para Lima y Callao usa el directorio local `assets/data/tiendas-lima.json` (4,330 tiendas, búsqueda instantánea); fuera de Lima consulta en vivo. Para actualizar el directorio, repetir la consulta Overpass del área y regenerar el archivo con el mismo formato `[lat, lon, nombre, marca, categoría (s/c/m/f), dirección]`. Si la marca entrega su listado real de puntos de venta, puede reemplazar este archivo.
- **Eventos**: tarjetas en `index.html` (sección `#eventos`) y visor en `assets/js/events.js`. Video de Facebook incrustado con su reproductor oficial; video de Guayaquil alojado en `assets/video/`.
- **Newsletter**: `assets/js/ui.js` (`initNewsletter`), listo para conectar a un CRM.

## Créditos de contenido

Logos de cadenas (Tambo, Oxxo, Mass, Plaza Vea, Tottus, Metro, Wong, Listo!, Repsol, Primax): sitios oficiales de cada marca y Wikimedia Commons; se usan solo para identificar los puntos de venta en el mapa. Para agregar una cadena: sumarla en `BRANDS` (`assets/js/locator.js`) y poner su logo como `assets/img/marcas/<id>.webp`.


Fotografías de producto y de campaña: material público de la marca Hey Fit (catálogo de retail e Instagram [@heyfit.pe](https://www.instagram.com/heyfit.pe/)). Tipografías: Abril Fatface y Outfit (Google Fonts).
