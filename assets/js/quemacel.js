// Módulo "Lo que nos diferencia": tarjetas de ingredientes de Quemacel que se abren al tocarlas.
import { QUEMACEL } from './data.js';

export function initQuemacel() {
  const colA = document.getElementById('qa');
  const colB = document.getElementById('qb');
  if (!colA || !colB) return;

  const card = (q, i) => `<button type="button" class="qc" data-i="${i}" data-c="${q.color}" aria-expanded="false"><span>Toca para ver</span><strong>${q.name}</strong><p>${q.text}</p></button>`;
  colA.innerHTML = QUEMACEL.slice(0, 2).map((q, i) => card(q, i)).join('');
  colB.innerHTML = QUEMACEL.slice(2).map((q, i) => card(q, i + 2)).join('');

  const cards = [...document.querySelectorAll('.qc')];
  function open(i) {
    cards.forEach((c) => {
      const on = +c.dataset.i === i && c.getAttribute('aria-expanded') !== 'true';
      c.setAttribute('aria-expanded', on);
      c.style.background = on ? c.dataset.c : '#16306B';
      c.querySelector('span').textContent = on ? 'Quemacel' : 'Toca para ver';
    });
  }
  cards.forEach((c) => c.addEventListener('click', () => open(+c.dataset.i)));
  open(0);
}
