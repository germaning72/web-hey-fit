// Contenido de la marca: sabores, formatos, moods del quiz, ingredientes de Quemacel y beneficios.
// Para agregar un sabor nuevo: añade una entrada en FLAVORS y sus imágenes en assets/img/productos/
// con los nombres  can-<id>.webp, bot600-<id>.webp y bot15-<id>.webp.

export const FLAVORS = {
  summer: {
    name: 'Summer Breeze', flavor: 'piña colada', tag: 'Piña + coco',
    tint: '#E2F7F5', circle: '#1DB5AF', accent: '#0B7470',
    desc: 'Piña y coco en una gaseosa tropical y burbujeante. Un día de playa en cada sorbo, sin una gota de azúcar.',
    notes: ['Tropical', 'Refrescante', 'Para el verano']
  },
  tango: {
    name: 'Tango Twist', flavor: 'toronja y camu camu', tag: 'Toronja + camu camu',
    tint: '#FFE8EE', circle: '#EC4D72', accent: '#B4214B',
    desc: 'Un twist cítrico y frutal: la toronja se cruza con el camu camu, la superfruta de nuestra Amazonía.',
    notes: ['Cítrico', 'Atrevido', 'Superfruta peruana']
  },
  golden: {
    name: 'Golden Fizz', flavor: 'hierbaluisa', tag: 'Hierbaluisa',
    tint: '#FFF5D1', circle: '#F7C51C', accent: '#1D47B8',
    desc: 'Inspirada en la hierbaluisa, un sabor fresco y bien peruano que ya conoces, ahora en versión Hey Fit.',
    notes: ['Fresco', 'Clásico peruano', 'Herbal']
  },
  black: {
    name: 'Black Fizz', flavor: 'cola negra', tag: 'Lo nuevo',
    tint: '#FDE6E4', circle: '#D7262E', accent: '#B0141C',
    desc: 'Todo el carácter de una cola negra, con sus burbujas de siempre y sin azúcar ni calorías.',
    notes: ['Intenso', 'Cola negra', 'Para compartir']
  }
};

export const FORMATS = {
  can:    { label: 'Lata 355 mL',    ml: '355', kind: 'mL · lata' },
  bot600: { label: 'Botella 600 mL', ml: '600', kind: 'mL · botella' },
  bot15:  { label: 'Botella 1.5 L',  ml: '1.5', kind: 'litros · botella' }
};

export const MOODS = [
  ['Playa y sol', 'summer'],
  ['Algo atrevido', 'tango'],
  ['Lo clásico', 'golden'],
  ['Antojo de cola', 'black']
];

export const QUEMACEL = [
  { name: 'Té verde', text: 'Extracto natural de hojas de té verde, conocido por sus antioxidantes.', color: '#1DB5AF' },
  { name: 'Café verde', text: 'Extracto de granos de café sin tostar, el toque que te mantiene en movimiento.', color: '#F7C51C' },
  { name: 'L-carnitina', text: 'Nutriente que participa en el metabolismo energético de tu cuerpo.', color: '#EC4D72' },
  { name: 'Fibra soluble', text: 'Sí: tu gaseosa también tiene fibra.', color: '#DDE81F' }
];

export const BENEFITS = ['0% azúcar', '0% calorías', 'Sin aspartame', 'Colorantes naturales', 'Vitaminas B6, B12 y D', 'Con Quemacel'];

export const productImage = (format, flavor) => `assets/img/productos/${format}-${flavor}.webp`;
