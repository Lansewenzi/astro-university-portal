import { onReady } from './ready';

export function initSidebarScrollSpy(): void {
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.sidebar-nav a[href^="#"]:not([data-filter])')
  );
  if (links.length === 0) return;

  const entries = links
    .map(link => {
      const href = link.getAttribute('href') || '';
      if (href.length <= 1) return null;
      const id = href.slice(1);
      const target = document.getElementById(id);
      return target ? { id, link, target } : null;
    })
    .filter(
      (item): item is { id: string; link: HTMLAnchorElement; target: HTMLElement } => item !== null
    );

  if (entries.length === 0) return;

  const setActive = (activeId: string) => {
    entries.forEach(entry => {
      const isActive = entry.id === activeId;
      entry.link.classList.toggle('active', isActive);
      if (isActive) {
        entry.link.setAttribute('aria-current', 'location');
      } else {
        entry.link.removeAttribute('aria-current');
      }
    });
  };

  let lockedId: string | null = null;
  let lockTimer: number | null = null;

  const clearLock = () => {
    lockedId = null;
    if (lockTimer !== null) {
      window.clearTimeout(lockTimer);
      lockTimer = null;
    }
  };

  const lockActive = (id: string) => {
    clearLock();
    lockedId = id;
    setActive(id);
    lockTimer = window.setTimeout(clearLock, 800);
  };

  const getHeaderOffset = () => {
    const header = document.querySelector<HTMLElement>('header');
    return header ? header.getBoundingClientRect().height : 80;
  };

  const updateActiveOnScroll = () => {
    if (lockedId !== null) return;

    const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const atBottom = maxScrollY > 2 && Math.ceil(window.scrollY) >= maxScrollY - 2;
    if (atBottom) {
      setActive(entries[entries.length - 1].id);
      return;
    }

    const threshold = getHeaderOffset() + 45;
    let currentId = entries[0].id;

    for (const entry of entries) {
      if (entry.target.getBoundingClientRect().top <= threshold) {
        currentId = entry.id;
      }
    }

    setActive(currentId);
  };

  let ticking = false;
  const scheduleUpdate = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateActiveOnScroll();
      ticking = false;
    });
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  window.addEventListener('wheel', clearLock, { passive: true });
  window.addEventListener('touchstart', clearLock, { passive: true });
  if ('onscrollend' in window) {
    window.addEventListener('scrollend', clearLock, { passive: true });
  }

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash ? window.location.hash.slice(1) : '';
    if (hash && entries.some(entry => entry.id === hash)) {
      lockActive(hash);
    }
  });

  entries.forEach(entry => {
    entry.link.addEventListener('click', () => {
      lockActive(entry.id);
    });
  });

  const initialHash = window.location.hash ? window.location.hash.slice(1) : '';
  if (initialHash && entries.some(entry => entry.id === initialHash)) {
    lockActive(initialHash);
  } else {
    updateActiveOnScroll();
  }
}

onReady(initSidebarScrollSpy);
