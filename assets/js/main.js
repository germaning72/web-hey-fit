// Punto de entrada: inicializa cada módulo de la página.
import { initProducts } from './products.js?v=13';
import { initQuemacel } from './quemacel.js?v=13';
import { initTicker, initHeader, initReveal, initNewsletter } from './ui.js?v=13';
import { initLocator } from './locator.js?v=13';
import { initEvents } from './events.js?v=13';

initTicker();
initHeader();
initProducts();
initQuemacel();
initLocator();
initEvents();
initNewsletter();
initReveal();
