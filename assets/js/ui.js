// Comportamientos generales: franja de beneficios, sombra del header, animación al hacer scroll y formularios.
import { BENEFITS } from './data.js';

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function initTicker() {
  const el = document.getElementById('tick');
  if (!el) return;
  const items = [...BENEFITS, ...BENEFITS, ...BENEFITS, ...BENEFITS];
  el.innerHTML = items.map((t) => `<span>${t}</span><span>✦</span>`).join('');
}

export function initHeader() {
  const header = document.getElementById('top');
  if (!header) return;
  addEventListener('scroll', () => header.classList.toggle('sh', scrollY > 10), { passive: true });
}

export function initReveal() {
  const els = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  els.forEach((el) => observer.observe(el));
}

// Buscador de tiendas: por ahora solo muestra un mensaje. Conectar aquí la API o el listado real de puntos de venta.
export function initStoreFinder() {
  const form = document.getElementById('ff');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const district = document.getElementById('dist').value.trim();
    const channel = document.getElementById('canal').value.toLowerCase();
    document.getElementById('res').innerHTML = district
      ? `Pronto verás aquí las tiendas de <b>${escapeHtml(district)}</b> (${escapeHtml(channel)}).`
      : 'Escribe tu distrito para buscar.';
  });
}

// Newsletter: conectar aquí el servicio de correo o CRM de la marca.
export function initNewsletter() {
  const form = document.getElementById('nl');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('nlr').textContent = '¡Gracias! Te avisaremos de los próximos lanzamientos.';
    form.reset();
  });
}
