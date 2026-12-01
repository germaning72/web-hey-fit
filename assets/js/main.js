// Punto de entrada: inicializa cada módulo de la página.
import { initProducts } from './products.js?v=10';
import { initQuemacel } from './quemacel.js?v=10';
import { initTicker, initHeader, initReveal, initNewsletter } from './ui.js?v=10';
import { initLocator } from './locator.js?v=10';
import { initEvents } from './events.js?v=10';

initTicker();
initHeader();
initProducts();
initQuemacel();
initLocator();
initEvents();
initNewsletter();
initReveal();
