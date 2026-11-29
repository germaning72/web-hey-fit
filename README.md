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
| 5 | Disponibilidad y eventos | `#donde` / `#eventos` | Buscador de tiendas, canales de venta y eventos de la marca |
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
│   │   └── ui.js            # Franja, header, animaciones, formularios
│   └── img/
│       ├── productos/       # Latas y botellas por sabor (can-, bot600-, bot15-<sabor>.webp)
│       ├── packs/           # 4 Pack y Six Pack
│       ├── lifestyle/       # Fotos de campaña e Instagram
│       └── favicon.svg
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
- **Buscador de tiendas y newsletter**: `assets/js/ui.js` (`initStoreFinder`, `initNewsletter`), listos para conectar a una API o CRM.

## Créditos de contenido

Fotografías de producto y de campaña: material público de la marca Hey Fit (catálogo de retail e Instagram [@heyfit.pe](https://www.instagram.com/heyfit.pe/)). Tipografías: Abril Fatface y Outfit (Google Fonts).
