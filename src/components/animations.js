import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export function animate() {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 861px) and (prefers-reduced-motion: no-preference)', () => {
    const track = document.getElementById('track'), dist = () => Math.max(0, track.scrollWidth - track.clientWidth);
    document.getElementById('gallery').classList.add('horizontal');
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } });
    return () => document.getElementById('gallery').classList.remove('horizontal');
  });
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const h1 = document.querySelector('.hero h1'), word = h1.textContent;
    h1.setAttribute('aria-label', word);
    h1.innerHTML = [...word].map(c => `<span aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    gsap.timeline({ delay: 1.6 }).from('.hero figure', { scale: 1.25, duration: 2.2, ease: 'power3.out' })
      .from('.hero h1 span', { yPercent: 110, autoAlpha: 0, stagger: .05, duration: 1, ease: 'power4.out' }, .2)
      .from('.hero p,.hero .btn,.cue,header', { autoAlpha: 0, stagger: .15 }, .9);
    gsap.to('.hero figure', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.utils.toArray('section h2, #about p').forEach(t => gsap.from(t, { y: 60, autoAlpha: 0, duration: 1, scrollTrigger: { trigger: t, start: 'top 90%' } }));
    gsap.utils.toArray('.card').forEach(c => {
      const st = { trigger: c, start: 'top 80%' };
      gsap.from(c.querySelector('figure'), { clipPath: 'inset(0 100% 0 0)', duration: 1.3, ease: 'power4.inOut', scrollTrigger: st });
      gsap.from(c.querySelectorAll('h3,p'), { y: 30, autoAlpha: 0, stagger: .15, delay: .5, scrollTrigger: st });
      gsap.fromTo(c.querySelector('figure'), { scale: .9 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'center center', scrub: true } });
    });
    return () => { h1.textContent = word; };
  });
  document.querySelectorAll('section[id]').forEach(s => ScrollTrigger.create({ trigger: s, start: 'top center', end: 'bottom center',
    onToggle: t => document.querySelector(`nav a[href="#${s.id}"]`)?.classList.toggle('on', t.isActive) }));
  ScrollTrigger.sort(); ScrollTrigger.refresh();
}
