// Punto de entrada: inicializa cada módulo de la página.
import { initProducts } from './products.js?v=12';
import { initQuemacel } from './quemacel.js?v=12';
import { initTicker, initHeader, initReveal, initNewsletter } from './ui.js?v=12';
import { initLocator } from './locator.js?v=12';
import { initEvents } from './events.js?v=12';

initTicker();
initHeader();
initProducts();
initQuemacel();
initLocator();
initEvents();
initNewsletter();
initReveal();
