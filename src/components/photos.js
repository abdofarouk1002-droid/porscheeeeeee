// Real photos from Wikimedia Commons, with author and licence credit.
const cache = new Map();
const text = html => new DOMParser().parseFromString(html || '', 'text/html').body.textContent.trim();
function find(query) {
  if (!cache.has(query)) cache.set(query, fetch('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action:'query', format:'json', origin:'*', generator:'search', gsrsearch:`${query} filetype:bitmap`, gsrnamespace:6, gsrlimit:20,
    prop:'imageinfo', iiprop:'url|size|mime|extmetadata', iiurlwidth:1920 }))
    .then(r => { if (!r.ok) throw Error(r.status); return r.json(); })
    .then(d => Object.values(d.query?.pages || {}).sort((a,b) => a.index-b.index).map(p => p.imageinfo[0])
      .find(i => i.mime === 'image/jpeg' && i.width >= 1600 && i.width > i.height * 1.2)));
  return cache.get(query);
}
export function photo(figure, query) {
  figure.dataset.q = query;
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); load(figure, query); } }, { rootMargin: '500px' });
  io.observe(figure.closest('section, dialog') || figure);
}
async function load(figure, query) {
  figure.textContent = 'Loading photo…';
  try {
    const i = await find(query);
    if (figure.dataset.q !== query) return;
    if (!i) throw Error('none');
    const img = new Image(); img.src = i.thumburl; img.alt = query; img.decoding = 'async';
    const cap = document.createElement('figcaption'), a = document.createElement('a');
    a.href = i.descriptionurl; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = `${text(i.extmetadata.Artist?.value).slice(0,60)}, ${i.extmetadata.LicenseShortName?.value || 'see licence'}`;
    cap.append(a); figure.replaceChildren(img, cap);
  } catch { if (figure.dataset.q === query) figure.textContent = 'Photo unavailable. Check your connection and reload.'; }
}
