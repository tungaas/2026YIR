(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sections = [...document.querySelectorAll('.story')];
  const links = [...document.querySelectorAll('.number-nav a')];
  const progress = document.querySelector('.progress div');
  const menu = document.querySelector('#contents');
  const toggle = document.querySelector('.menu-toggle');
  let ticking = false;
  const setMenu = open => {menu.hidden = !open; toggle.setAttribute('aria-expanded', String(open));};
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => {if (e.target.closest('a')) setMenu(false);});
  document.addEventListener('click', e => {if (!menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);});
  document.addEventListener('keydown', e => {if (e.key === 'Escape' && !menu.hidden) {setMenu(false);toggle.focus();}});
  const track = () => {
    const denominator = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (denominator > 0 ? Math.min(1, Math.max(0,scrollY/denominator)) : 0) + ')';
    let active = -1;
    sections.forEach((s,i) => {if (s.getBoundingClientRect().top < innerHeight*.5) active = i;});
    links.forEach((link,i) => i===active ? link.setAttribute('aria-current','true') : link.removeAttribute('aria-current'));
    ticking = false;
  };
  const scheduleTrack = () => {if (!ticking) {ticking = true; requestAnimationFrame(track);}};
  addEventListener('scroll',scheduleTrack,{passive:true});
  addEventListener('resize',scheduleTrack);
  track();
  function countUp(el) {
    if (reduced || el.dataset.done) return;
    el.dataset.done = '1';
    const raw = el.dataset.number;
    const final = Number(raw.replace(/,/g,'').replace('−','-'));
    const decimal = raw.includes('.') ? raw.split('.')[1].length : 0;
    if (!Number.isFinite(final)) return;
    const start = performance.now();
    const format = n => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:decimal,maximumFractionDigits:decimal});
    const run = now => {const t=Math.min(1,(now-start)/850);el.textContent=t===1?raw:format(final*(1-Math.pow(1-t,3)));if(t<1) requestAnimationFrame(run);};
    requestAnimationFrame(run);
  }
  if ('IntersectionObserver' in window && !reduced) {
    document.documentElement.classList.add('js');
    const observer = new IntersectionObserver(entries => {for(const entry of entries) if(entry.isIntersecting) {entry.target.classList.add('visible');entry.target.querySelectorAll('.metric-value').forEach(countUp);observer.unobserve(entry.target);}}, {threshold:.13});
    document.querySelectorAll('.reveal').forEach(e => observer.observe(e));
  }
  const dialog = document.querySelector('#viewer');
  const posters = [...document.querySelectorAll('[data-poster]')];
  const image = document.querySelector('#full-image');
  const title = document.querySelector('#viewer-title');
  const count = document.querySelector('#viewer-count');
  const prev = document.querySelector('#prev-poster');
  const next = document.querySelector('#next-poster');
  let current=0, opener=null;
  function show(i) {
    current=Math.max(0,Math.min(posters.length-1,i));
    const poster=posters[current];
    image.src=poster.dataset.poster;
    image.alt=poster.querySelector('img').alt;
    title.textContent=poster.dataset.title;
    count.textContent=(current===0?'Нүүр':current+' / 10');
    prev.disabled=current===0; next.disabled=current===posters.length-1;
  }
  posters.forEach((button,i)=>button.addEventListener('click',()=>{
    if(!dialog.showModal){window.open(button.dataset.poster,'_blank','noopener');return;}
    opener=button;show(i);dialog.showModal();document.body.style.overflow='hidden';dialog.querySelector('.viewer-close').focus();
  }));
  prev.addEventListener('click',()=>show(current-1));
  next.addEventListener('click',()=>show(current+1));
  dialog.querySelector('.viewer-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'&&!prev.disabled)show(current-1);if(e.key==='ArrowRight'&&!next.disabled)show(current+1);});
  dialog.addEventListener('close',()=>{document.body.style.overflow='';if(opener)opener.focus();});
})();
