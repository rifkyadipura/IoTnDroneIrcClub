(function(){
  const THEME_KEY = 'iotndr_theme';
  const root = document.documentElement;
  const segLight = document.getElementById('themeLight');
  const segDark = document.getElementById('themeDark');
  const segIndicator = document.querySelector('.seg-indicator');
  const segGroup = document.querySelector('.theme-segment');

  // helper safe-get
  const $ = sel => document.querySelector(sel);

  // theme init
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const stored = (() => {
    try { return localStorage.getItem(THEME_KEY); } catch(e){ return null; }
  })();
  const initial = stored || (prefersDark ? 'dark' : 'light');

  function setTheme(theme, save=true){
    if(!theme) theme='light';
    root.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';
    if(segLight) segLight.setAttribute('aria-checked', String(!isDark));
    if(segDark) segDark.setAttribute('aria-checked', String(isDark));
    if(save){
      try{ localStorage.setItem(THEME_KEY, theme);}catch(e){}
    }
    updateSegIndicator();
    // apply visual hero adjustments for theme
    applyThemeAdjustments(theme);
  }

  function updateSegIndicator(){
    if(!(segIndicator && segGroup && segLight && segDark)) return;
    const left = segLight.getBoundingClientRect();
    const right = segDark.getBoundingClientRect();
    const parent = segGroup.getBoundingClientRect();
    if(!left.width || !right.width || !parent.width) return;
    const isDark = root.getAttribute('data-theme') === 'dark';
    const target = isDark ? right : left;
    const offset = Math.round(target.left - parent.left);
    segIndicator.style.width = `${Math.round(target.width)}px`;
    segIndicator.style.transform = `translateX(${Math.round(offset)}px)`;
  }

  // init on load
  window.addEventListener('load', ()=> {
    setTheme(initial, false);
    updateSegIndicator();
  });
  if(segGroup){
    try{
      const ro = new ResizeObserver(()=> updateSegIndicator());
      ro.observe(segGroup);
      if(segLight) ro.observe(segLight);
      if(segDark) ro.observe(segDark);
      if(segIndicator) ro.observe(segIndicator);
    }catch(e){}
  }

  // keyboard support for theme radios
  [segLight, segDark].forEach((btn, i, arr) => {
    if(!btn) return;
    btn.addEventListener('keydown', (ev) => {
      if(ev.key === 'ArrowRight' || ev.key === 'ArrowLeft'){
        ev.preventDefault();
        const next = (i === 0 && ev.key === 'ArrowRight') ? arr[1] : (i === 1 && ev.key === 'ArrowLeft') ? arr[0] : null;
        if(next) next.focus();
      }
      if(ev.key === 'Enter' || ev.key === ' '){
        ev.preventDefault();
        btn.click();
      }
    });
  });

  // attach clicks
  segLight && segLight.addEventListener('click', ()=> setTheme('light'));
  segDark && segDark.addEventListener('click', ()=> setTheme('dark'));

  // mobile menu
  const menuBtn = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav ul');
  if(menuBtn && nav){
    menuBtn.addEventListener('click', ()=>{
      const open = getComputedStyle(nav).display === 'flex';
      if(!open){
        nav.style.display = 'flex'; 
        nav.style.flexDirection = 'column';
        nav.style.position = 'absolute'; 
        nav.style.top = '64px'; 
        nav.style.right = '20px';
        nav.style.background = getComputedStyle(document.documentElement).getPropertyValue('--card') || '#fff';
        nav.style.padding = '12px'; 
        nav.style.borderRadius = '8px'; 
        nav.style.gap = '12px';
      } else {
        nav.style.display = 'none';
      }
    });
    window.addEventListener('resize', ()=> { 
      if(window.innerWidth > 720) nav.style.display=''; 
    });
  }

  // event carousel (safe checks + two-layer fallback)
  const dots = document.querySelectorAll('.dot');
  const eventMedia = document.querySelector('.event-media');
  const images = [
    "url('https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?auto=format&fit=crop&w=2000&q=80')",
    "url('/mnt/data/5ab80a18-831a-4329-aa66-8cee296b97f7.png')"
  ];
  let idx = 0;
  function updateEvent(){
    if(!eventMedia) return;
    dots.forEach(d => d.classList.remove('active'));
    if(dots[idx]) dots[idx].classList.add('active');
    const bg = `${images[idx]}, ${images[(idx+1)%images.length]}`;
    eventMedia.style.backgroundImage = bg;
  }
  dots.forEach((d,i)=> d.addEventListener('click', ()=> { idx=i; updateEvent(); }));
  if(images.length > 0 && eventMedia) {
    updateEvent();
    setInterval(()=> { idx = (idx+1) % images.length; updateEvent(); }, 6000);
  }

  // reveal animations
  const animated = document.querySelectorAll('.animate-up');
  const obs = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12});
  animated.forEach(el => obs.observe(el));

  // HERO: use CSS variables for transforms so multiple listeners don't clobber each other.
  const heroMedia = document.querySelector('.hero-media');
  const heroPanel = document.querySelector('.hero-panel');
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

  function setHeroVars({scale, tx, ty, rot}){
    if(!heroMedia) return;
    if(scale !== undefined) heroMedia.style.setProperty('--hero-scale', scale);
    if(tx !== undefined) heroMedia.style.setProperty('--hero-tx', `${tx}px`);
    if(ty !== undefined) heroMedia.style.setProperty('--hero-ty', `${ty}px`);
    if(rot !== undefined) heroMedia.style.setProperty('--hero-rot', `${rot}deg`);
  }

  if(heroMedia){
    if(!prefersReduced){
      let toggle = true;
      setInterval(()=> {
        const scale = toggle ? 1.02 : 1.03;
        setHeroVars({scale});
        toggle = !toggle;
      }, 9000);
    }

    if(!prefersReduced && !isTouch){
      window.addEventListener('mousemove', (e)=>{
        const w = window.innerWidth;
        const h = window.innerHeight;
        const nx = (e.clientX - w/2) / (w/2);
        const ny = (e.clientY - h/2) / (h/2);
        const tx = nx * 10;
        const ty = ny * 6;
        const rz = nx * 0.35;
        setHeroVars({tx, ty, rot: rz, scale: parseFloat(getComputedStyle(heroMedia).getPropertyValue('--hero-scale')) || 1.03});
      });
      window.addEventListener('mouseleave', ()=> {
        setHeroVars({tx:0, ty:0, rot:0});
      });
    }

    if(!prefersReduced){
      const hero = document.querySelector('.hero');
      if(hero){
        window.addEventListener('scroll', ()=> {
          const rect = hero.getBoundingClientRect();
          const viewH = window.innerHeight;
          if(rect.bottom > 0 && rect.top < viewH){
            const progress = Math.min(1, Math.max(0, 1 - (rect.top / viewH)));
            const mediaY = Math.min(30, progress * 30);
            setHeroVars({ty: -mediaY, scale: 1.02});
            if(heroPanel) heroPanel.style.transform = `translateY(${Math.min(12, progress * 12)}px)`;
          }
        }, {passive:true});
      }
    }
  }

  // Smooth anchor scroll
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', (e)=>{
      const t = a.getAttribute('href');
      if(t.length > 1){
        e.preventDefault();
        const el = document.querySelector(t);
        if(el) el.scrollIntoView({behavior:'smooth', block:'start'});
      }
    });
  });

  // Ensure GIF fallback to uploaded local PNG if primary GIF not loadable
  const heroGif = document.getElementById('heroGif');
  const uploadedFallback = '/mnt/data/5ab80a18-831a-4329-aa66-8cee296b97f7.png';
  if(heroGif){
    heroGif.addEventListener('error', () => {
      if(heroGif.src !== uploadedFallback) heroGif.src = uploadedFallback;
    });
  }

  // Apply hero adjustments per theme
  function applyThemeAdjustments(theme){
    if(!heroGif || !heroMedia) return;
    if(theme === 'light'){
      heroGif.style.opacity = '0.96';
      heroGif.style.visibility = 'visible';
      heroGif.style.filter = 'brightness(1.12) contrast(1.04) saturate(1.04)';
      heroMedia.style.filter = 'brightness(0.98) saturate(1.06)';
      if(heroPanel) heroPanel.style.background = 'linear-gradient(180deg, rgba(255,255,255,0.98), rgba(255,255,255,0.96))';
    } else {
      heroGif.style.opacity = '0.92';
      heroGif.style.visibility = 'visible';
      heroGif.style.filter = 'brightness(0.78) contrast(1.02) saturate(1.02)';
      heroMedia.style.filter = 'brightness(0.62) saturate(1.02)';
      if(heroPanel) heroPanel.style.background = 'linear-gradient(180deg, rgba(6,10,12,0.66), rgba(6,10,12,0.36))';
    }
  }

  // observe theme attribute changes to reapply adjustments
  const mo = new MutationObserver((mutations)=>{
    for(const m of mutations){
      if(m.type === 'attributes' && m.attributeName === 'data-theme'){
        const theme = root.getAttribute('data-theme') || 'light';
        applyThemeAdjustments(theme);
      }
    }
  });
  mo.observe(root, { attributes: true });

  // footer year + back to top
  const yearSpan = document.getElementById('year');
  if(yearSpan) yearSpan.textContent = new Date().getFullYear();
  const back = document.getElementById('backToTop');
  if(back){
    back.addEventListener('click', ()=> window.scrollTo({top:0, behavior:'smooth'}));
  }

})();
