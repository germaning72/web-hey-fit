// Punto de entrada: inicializa cada módulo de la página.
import { initProducts } from './products.js';
import { initQuemacel } from './quemacel.js';
import { initTicker, initHeader, initReveal, initStoreFinder, initNewsletter } from './ui.js';

initTicker();
initHeader();
initProducts();
initQuemacel();
initStoreFinder();
initNewsletter();
initReveal();
