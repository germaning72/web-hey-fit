// Comportamientos generales: franja de beneficios, sombra del header, animación al hacer scroll y formularios.
import { BENEFITS } from './data.js?v=12';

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

  // Menú móvil (☰): se abre/cierra con el botón, al elegir una sección, con Escape o al tocar fuera.
  const btn = document.getElementById('menu');
  const nav = document.getElementById('mnav');
  if (!btn || !nav) return;
  const set = (open) => {
    header.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };
  btn.addEventListener('click', () => set(!header.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && header.classList.contains('open')) { set(false); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!header.contains(e.target)) set(false); });
  matchMedia('(min-width: 981px)').addEventListener('change', (m) => { if (m.matches) set(false); });
}

export function initReveal() {
  const els = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  els.forEach((el) => observer.observe(el));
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
