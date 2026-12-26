(() => {
  const figures = [...document.querySelectorAll('.figure')].map(el => ({
    el, final: el.textContent, number: parseInt(el.textContent, 10)
  }));
  const reveals = document.querySelectorAll('.reveal');
  const hero = document.getElementById('hero');
  let frame, observer;

  function finish() {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    reveals.forEach(el => el.classList.add('is-visible'));
    figures.forEach(({ el, final }) => { el.textContent = final; });
  }

  function countUp() {
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 600 : 1200;
    const start = performance.now();
    function tick(time) {
      const t = Math.max(0, Math.min(1, (time - start) / duration));
      const progress = 1 - (1 - t) ** 3;
      figures.forEach(({ el, final, number }) => {
        const value = Math.floor(progress * number);
        el.textContent = t === 1 ? final : value + (final.endsWith('+') ? '+' : '');
      });
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
  }

  window.addEventListener('beforeprint', finish);
  if (!window.IntersectionObserver || matchMedia('print').matches) {
    finish();
  } else {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (entry.target === hero) countUp();
        else entry.target.classList.add('is-visible');
      });
    });
    observer.observe(hero);
    reveals.forEach(el => observer.observe(el));
  }
  window.portfolioReady = true;   // the scroll reveal is set up; the 2.5 s safety in <head> is not needed

  const menu = document.querySelector('.menu-toggle');
  const nav = document.getElementById('navigation');
  const header = document.querySelector('.site-header');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));
  const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
  menu.hidden = false;
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) closeMenu();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });
  header.addEventListener('focusout', e => {
    if (!header.contains(e.relatedTarget)) closeMenu();
  });
  matchMedia('(max-width: 920px)').addEventListener('change', closeMenu);

  let previous = -1;
  function highlightSection() {
    const marker = header.offsetHeight + innerHeight * .22;
    const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let current = -1;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= marker) current = i;
    });
    if (atBottom) current = links.length - 1;
    if (current === previous) return;
    links[previous]?.removeAttribute('aria-current');
    links[current]?.setAttribute('aria-current', 'location');
    previous = current;
  }
  window.addEventListener('scroll', highlightSection, { passive: true });
  window.addEventListener('resize', highlightSection);
  highlightSection();
})();
