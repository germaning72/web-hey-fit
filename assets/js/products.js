// Módulo Productos: selector de sabor, selector de formato y quiz "¿Cuál es tu mood hoy?".
import { FLAVORS, FORMATS, MOODS, productImage } from './data.js?v=10';

export function initProducts() {
  const $ = (id) => document.getElementById(id);
  const section = $('productos');
  if (!section) return;

  const seg = $('seg'), flv = $('flv'), moods = $('moods');
  const state = { flavor: 'summer', format: 'can' };

  seg.innerHTML = Object.entries(FORMATS)
    .map(([k, v]) => `<button type="button" data-fm="${k}">${v.label}</button>`).join('');
  flv.innerHTML = Object.entries(FLAVORS)
    .map(([k, v]) => `<button type="button" data-fl="${k}"><span class="th" style="background:${v.circle}"><img src="${productImage('can', k)}" alt=""></span><span><b style="color:${v.accent}">${v.name}</b><small>${v.flavor}</small></span></button>`).join('');
  moods.innerHTML = MOODS
    .map(([label, k]) => `<button type="button" data-fl="${k}">${label}</button>`).join('');

  // Precarga de imágenes para que el cambio de sabor/formato sea instantáneo
  Object.keys(FLAVORS).forEach((fl) => Object.keys(FORMATS).forEach((fm) => { new Image().src = productImage(fm, fl); }));

  function render(animate) {
    const f = FLAVORS[state.flavor], m = FORMATS[state.format];
    section.style.background = f.tint;
    $('disc').style.background = f.circle;
    $('b1').style.borderColor = f.circle;
    $('b2').style.borderColor = f.circle;

    const img = $('pimg');
    img.src = productImage(state.format, state.flavor);
    img.alt = `Hey Fit ${f.name} en ${m.label}`;
    if (animate) { img.classList.remove('swap'); void img.offsetWidth; img.classList.add('swap'); }

    $('ptag').textContent = f.tag; $('ptag').style.color = f.accent;
    $('pe').style.color = f.accent;
    $('pname').textContent = f.name; $('pname').style.color = f.accent;
    $('pfl').textContent = 'Sabor ' + f.flavor;
    $('pdesc').textContent = f.desc;
    $('pnotes').innerHTML = f.notes.map((n) => `<span class="pill">${n}</span>`).join('');
    $('pml').textContent = m.ml; $('pkind').textContent = m.kind;
    section.querySelectorAll('.acc').forEach((e) => { e.style.color = f.accent; });
    $('pcta').style.background = f.accent;
    $('pcta2').style.cssText = `border-color:${f.accent};color:${f.accent}`;

    seg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.fm === state.format));
    flv.querySelectorAll('button').forEach((b) => {
      const on = b.dataset.fl === state.flavor;
      b.setAttribute('aria-pressed', on);
      b.style.borderColor = on ? FLAVORS[b.dataset.fl].accent : '#fff';
    });
    moods.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.fl === state.flavor));
  }

  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    state.format = b.dataset.fm; render(true);
  });
  [flv, moods].forEach((group) => group.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    state.flavor = b.dataset.fl; render(true);
  }));

  render(false);
}
