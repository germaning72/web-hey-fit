// Punto de entrada: inicializa cada módulo de la página.
import { initProducts } from './products.js';
import { initQuemacel } from './quemacel.js';
import { initTicker, initHeader, initReveal, initNewsletter } from './ui.js';
import { initLocator } from './locator.js';
import { initEvents } from './events.js';

initTicker();
initHeader();
initProducts();
initQuemacel();
initLocator();
initEvents();
initNewsletter();
initReveal();
