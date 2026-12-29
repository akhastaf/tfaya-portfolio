// Shutters: closed until you reach them, then they swing open once.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(list => list.filter(e => e.isIntersecting).forEach((e, i) => {
    seen.unobserve(e.target);
    setTimeout(() => e.target.classList.remove('shut'), 150 + i * 220);
  }), { threshold: 0.35 });
  document.querySelectorAll('.window').forEach(w => { w.classList.add('shut'); seen.observe(w); });
}

// Pictures open full size in the colour of their page.
const box = document.querySelector('dialog');
if (box) {
  const links = [...document.querySelectorAll('.gallery a')], pic = box.querySelector('img'), cap = box.querySelector('p');
  let at = 0;
  const show = i => {
    at = (i + links.length) % links.length;
    const from = links[at].querySelector('img');
    pic.src = links[at].href; pic.alt = from.alt;
    cap.textContent = from.alt;
  };
  links.forEach((a, i) => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); show(i); box.showModal();
  }));
  box.querySelector('.prev').onclick = () => show(at - 1);
  box.querySelector('.next').onclick = () => show(at + 1);
  box.querySelector('.close').onclick = () => box.close();
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => links[at].focus());
  let x0 = null;
  box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1)); });
}
