// Módulo "Eventos Hey Fit": video incrustado (Facebook), galería de fotos (Instagram) y video propio (Guayaquil).
// Todo se abre en un único visor (<dialog id="evdlg">).

export function initEvents() {
  const dlg = document.getElementById('evdlg');
  const body = document.getElementById('evbody');
  if (!dlg || !body) return;

  const open = (html) => {
    body.innerHTML = html;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  };
  const close = () => { body.innerHTML = ''; dlg.close?.(); dlg.removeAttribute('open'); };
  dlg.addEventListener('close', () => { body.innerHTML = ''; });
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) close(); });

  // Videos (Facebook embed o MP4 propio)
  document.querySelectorAll('.evm').forEach((btn) => btn.addEventListener('click', () => {
    const { kind, src, title } = btn.dataset;
    if (kind === 'fb') {
      open(`<iframe class="vfb" src="${src}" title="${title}" allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe>`);
    } else {
      open(`<video class="vmp4" src="${src}" controls autoplay playsinline></video>`);
    }
  }));

  // Galería de fotos
  document.querySelectorAll('.gal').forEach((gal) => {
    const imgs = [...gal.querySelectorAll('.thumbs img')];
    const main = gal.querySelector('.main img');
    let idx = 0;
    const show = (i) => {
      idx = (i + imgs.length) % imgs.length;
      main.src = imgs[idx].src; main.alt = imgs[idx].alt;
      imgs.forEach((im, k) => im.parentElement.setAttribute('aria-current', k === idx));
    };
    gal.querySelector('.prev').addEventListener('click', () => show(idx - 1));
    gal.querySelector('.next').addEventListener('click', () => show(idx + 1));
    imgs.forEach((im, k) => im.parentElement.addEventListener('click', () => show(k)));
    gal.querySelector('.main').addEventListener('click', () => openLightbox(imgs, idx));
    show(0);
  });

  function openLightbox(imgs, start) {
    let i = start;
    open(`<figure class="lb"><img alt=""><figcaption></figcaption>
      <button type="button" class="lbp" aria-label="Foto anterior">‹</button>
      <button type="button" class="lbn" aria-label="Foto siguiente">›</button></figure>`);
    const im = body.querySelector('img'), cap = body.querySelector('figcaption');
    const show = () => { im.src = imgs[i].src; im.alt = imgs[i].alt; cap.textContent = `${i + 1} / ${imgs.length}`; };
    body.querySelector('.lbp').addEventListener('click', () => { i = (i - 1 + imgs.length) % imgs.length; show(); });
    body.querySelector('.lbn').addEventListener('click', () => { i = (i + 1) % imgs.length; show(); });
    show();
  }

  // Video de vista previa: se descarga y reproduce solo cuando la tarjeta es visible
  // (ahorra datos en celular) y se pausa al salir de pantalla.
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lazy = document.querySelectorAll('.evc video[data-lazy]');
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else { v.pause(); }
    }), { rootMargin: '200px 0px' });
    lazy.forEach((v) => io.observe(v));
  }
}
