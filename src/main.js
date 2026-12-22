import { createIcons, Menu, User } from 'lucide';
import { photo } from './components/photos.js';
import { vehicles } from './components/data.js';
import { initForms } from './components/forms.js';
import { showroom } from './components/showroom.js';
import { gsap } from 'gsap';
import { effects, reduced } from './components/effects.js';
import { animate } from './components/animations.js';
const $ = s => document.querySelector(s);
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text ?? '' });
createIcons({ icons: { Menu, User } });
const nav = $('nav'), menu = $('#menu');
const toggle = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => toggle(!nav.classList.contains('open'));
nav.onclick = e => { if (e.target.closest('a,button')) toggle(false); };
initForms();
document.querySelectorAll('[data-photo]').forEach(f => photo(f, f.dataset.photo));
showroom($('#three'));
const list = await vehicles();
$('#cards').textContent = '';
const max = k => Math.max(...list.map(v => parseFloat(v[k])));
for (const v of list) {
  const card = el('article'), fig = el('figure'), info = el('div'), tab = el('button', v.name);
  card.className = 'card'; info.append(el('h3', v.name), el('p', v.summary)); card.append(fig, info); $('#cards').append(card);
  photo(fig, v.photo_query);
  tab.onclick = () => {
    document.querySelectorAll('#performance .tabs button').forEach(b => b.setAttribute('aria-pressed', b === tab));
    specs(v);
  };
  $('#performance .tabs').append(tab);
}
function specs(v) {
  $('#specs').replaceChildren(...[['Power','power'],['0–100 km/h (shorter is quicker)','acceleration'],['Top speed','top_speed']].map(([label,k]) => {
    const row = el('div'), bar = el('i'); row.append(el('dt', label), el('dd', v[k]), bar);
    gsap.fromTo(bar, { scaleX: 0 }, { scaleX: parseFloat(v[k]) / max(k), duration: reduced() ? 0 : 1, ease: 'power3.out' });
    return row;
  }));
}
$('#performance .tabs button')?.click();
const light = $('#light');
for (const q of [...list.map(v => v.photo_query), 'Porsche 911 interior', 'Porsche Taycan rear']) {
  const item = el('div'), fig = el('figure'), open = el('button', `Enlarge: ${q}`);
  item.append(fig, open); $('#track').append(item); photo(fig, q);
  const show = e => {
    if (e.target.closest('a') || !fig.querySelector('img')) return;
    light.querySelector('figure').replaceChildren(...[...fig.children].map(c => c.cloneNode(true))); light.showModal();
  };
  open.onclick = fig.onclick = show;
}
light.querySelector('button').onclick = () => light.close();
effects();
animate();
