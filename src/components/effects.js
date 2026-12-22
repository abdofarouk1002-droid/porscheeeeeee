import { gsap } from 'gsap';
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function effects() {
  const loader = document.getElementById('loader'), curtain = document.getElementById('curtain');
  gsap.to(loader, { yPercent: -100, delay: reduced() ? 0 : 1.2, duration: reduced() ? 0 : .8, ease: 'power4.inOut', onComplete: () => loader.remove() });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const target = document.querySelector(a.hash); if (!target) return;
    e.preventDefault();
    const jump = () => { target.scrollIntoView(); history.pushState(null, '', a.hash); };
    if (reduced()) return jump();
    gsap.timeline().fromTo(curtain, { yPercent: 100, display: 'block' }, { yPercent: 0, duration: .4 }).add(jump)
      .to(curtain, { yPercent: -100, duration: .5, delay: .1 }).set(curtain, { display: 'none' });
  });
  if (reduced() || !matchMedia('(pointer: fine)').matches) return;
  const dot = document.getElementById('cursor');
  document.body.classList.add('cursor');
  const x = gsap.quickTo(dot, 'x', { duration: .15 }), y = gsap.quickTo(dot, 'y', { duration: .15 });
  addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); dot.classList.toggle('big', !!e.target.closest('a,button,figure,.btn')); });
  document.querySelectorAll('.btn,#account,.cue').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.x - r.width/2) * .25, y: (e.clientY - r.y - r.height/2) * .35, duration: .3 }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' }));
  });
}
