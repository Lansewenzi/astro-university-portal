import { clientStrings, getClientLocale } from '../i18n/client';

function initMobileMenu(): void {
  const menuToggle = document.getElementById('mobile-menu');
  const navMenu = document.getElementById('nav-menu');
  const header = document.querySelector('header');

  if (!menuToggle || !navMenu) return;

  const getTrapFocusables = (): HTMLElement[] => {
    const navFocusables = Array.from(
      navMenu.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter(el => {
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden';
    });
    return [menuToggle, ...navFocusables];
  };

  const syncMenuGeometry = () => {
    const bottom = header ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 80;
    const heightExpr =
      typeof CSS !== 'undefined' && CSS.supports('height', '100dvh')
        ? `calc(100dvh - ${bottom}px)`
        : `calc(100vh - ${bottom}px)`;
    navMenu.style.top = `${bottom}px`;
    navMenu.style.height = heightExpr;
  };

  const openMenu = () => {
    syncMenuGeometry();
    navMenu.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';

    // Flush active visibility styles so synchronous focus moves reliably
    void navMenu.offsetWidth;
    const firstNavFocusable = getTrapFocusables()[1];
    if (firstNavFocusable) {
      firstNavFocusable.focus({ preventScroll: true });
    }
  };

  const closeMenu = (returnFocus = false) => {
    navMenu.classList.remove('active');
    navMenu.style.top = '';
    navMenu.style.height = '';
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (returnFocus) {
      menuToggle.focus();
    }
  };

  menuToggle.addEventListener('click', () => {
    if (navMenu.classList.contains('active')) {
      closeMenu(true);
    } else {
      openMenu();
    }
  });

  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => closeMenu(false));
  });

  const handleViewportChange = () => {
    if (!navMenu.classList.contains('active')) return;
    if (window.innerWidth > 768) {
      closeMenu(false);
    } else {
      syncMenuGeometry();
    }
  };

  window.addEventListener('resize', handleViewportChange);
  window.addEventListener('orientationchange', handleViewportChange);

  document.addEventListener('keydown', e => {
    if (!navMenu.classList.contains('active')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu(true);
      return;
    }

    if (e.key === 'Tab') {
      const focusables = getTrapFocusables();
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!active || active === first || !focusables.includes(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !focusables.includes(active)) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

function initScrollAnimations(): void {
  document.documentElement.dataset.revealReady = '1';

  const animatedElements = document.querySelectorAll<HTMLElement>(
    '.animate-on-scroll, .animate-fade-in-left, .animate-fade-in-right'
  );
  if (animatedElements.length === 0) return;

  if (!('IntersectionObserver' in window)) {
    animatedElements.forEach(el => el.classList.add('visible'));
    return;
  }

  const scrollObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  animatedElements.forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight) {
      el.classList.add('visible');
    } else {
      scrollObserver.observe(el);
    }
  });
}

function initFacultyPage(): void {
  const grid = document.querySelector<HTMLElement>('.faculty-grid');
  if (!grid) return;

  const strings = clientStrings[getClientLocale()];
  const cards = Array.from(grid.querySelectorAll<HTMLElement>('.faculty-card'));
  const searchInput = document.getElementById('facultySearchInput') as HTMLInputElement | null;
  const searchBtn = document.getElementById('facultySearchBtn');
  const filterLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.sidebar-nav a[data-filter]')
  );
  const emptyState = document.getElementById('facultyEmptyState');
  const statusRegion = document.getElementById('facultyFilterStatus');

  const validFilters = new Set(
    filterLinks.map(link => (link.dataset.filter || '').toLowerCase()).filter(Boolean)
  );
  const initialParam =
    new URLSearchParams(window.location.search).get('category')?.toLowerCase() ?? 'all';
  let currentFilter = validFilters.has(initialParam) ? initialParam : 'all';

  const syncActiveFilterLink = () => {
    filterLinks.forEach(item => {
      const key = (item.dataset.filter || 'all').toLowerCase();
      const isActive = key === currentFilter;
      item.classList.toggle('active', isActive);
      if (isActive) {
        item.setAttribute('aria-current', 'true');
      } else {
        item.removeAttribute('aria-current');
      }
    });
  };

  const applyFilter = (announce = false) => {
    const keyword = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let visibleCount = 0;

    cards.forEach(card => {
      const category = (card.dataset.category || '').toLowerCase();
      const searchText = [
        card.dataset.name || '',
        card.dataset.title || '',
        card.dataset.college || '',
        card.dataset.areas || '',
        card.dataset.desc || '',
      ]
        .join(' ')
        .toLowerCase();

      const matchCategory = currentFilter === 'all' || category === currentFilter;
      const matchKeyword = keyword === '' || searchText.includes(keyword);
      const isMatch = matchCategory && matchKeyword;

      card.style.display = isMatch ? '' : 'none';
      if (isMatch) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
    }

    if (announce && statusRegion) {
      statusRegion.textContent =
        visibleCount === 0
          ? strings.facultyNoMatch
          : strings.facultyMatchCount.replace('{count}', String(visibleCount));
    }
  };

  if (searchInput) {
    searchInput.addEventListener('input', () => applyFilter(true));
    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyFilter(true);
      }
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener('click', () => applyFilter(true));
  }

  filterLinks.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      currentFilter = (link.dataset.filter || 'all').toLowerCase();
      syncActiveFilterLink();

      const nextUrl = new URL(window.location.href);
      if (currentFilter === 'all') {
        nextUrl.searchParams.delete('category');
      } else {
        nextUrl.searchParams.set('category', currentFilter);
      }
      window.history.replaceState({}, '', `${nextUrl.pathname}${nextUrl.search}`);

      applyFilter(true);
    });
  });

  syncActiveFilterLink();
  applyFilter(false);
}

function getBasePrefix(): string {
  const trimmed = (import.meta.env.BASE_URL ?? '/').replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '';
}

function initLegacyNewsQueryRedirect(): void {
  const basePrefix = getBasePrefix();
  let pathname = window.location.pathname;
  if (basePrefix) {
    if (pathname !== basePrefix && !pathname.startsWith(`${basePrefix}/`)) return;
    pathname = pathname.slice(basePrefix.length) || '/';
  }

  const pathMatch = pathname.match(/^(\/en)?\/news\/?$/);
  if (!pathMatch) return;

  const category = new URLSearchParams(window.location.search).get('category')?.toLowerCase();
  if (!category || !['research', 'campus', 'notice', 'media'].includes(category)) return;

  const prefix = pathMatch[1] ?? '';
  window.location.replace(`${basePrefix}${prefix}/news/category/${category}/`);
}

function initApplyForm(): void {
  const form = document.getElementById('applicationForm') as HTMLFormElement | null;
  if (!form) return;

  const strings = clientStrings[getClientLocale()];
  const successMsg = document.getElementById('successMessage');
  const submitBtn = form.querySelector<HTMLButtonElement>('.btn-submit');
  const fullNameInput = document.getElementById('fullName') as HTMLInputElement | null;
  const idNumberInput = document.getElementById('idNumber') as HTMLInputElement | null;
  const statementInput = document.getElementById('statement') as HTMLTextAreaElement | null;
  const statementCounter = document.getElementById('statementCounter');
  const emailInput = document.getElementById('email') as HTMLInputElement | null;
  const phoneInput = document.getElementById('phone') as HTMLInputElement | null;
  const applicationIdEl = document.getElementById('applicationId');
  const submittedEmailEl = document.getElementById('submittedEmail');

  [fullNameInput, idNumberInput, statementInput, phoneInput].forEach(field => {
    field?.addEventListener('input', () => field.setCustomValidity(''));
  });

  if (statementInput && statementCounter) {
    const updateCounter = () => {
      statementCounter.textContent = `${statementInput.value.length} / 500`;
    };
    statementInput.addEventListener('input', updateCounter);
    updateCounter();
  }

  form.addEventListener('submit', e => {
    e.preventDefault();

    [fullNameInput, idNumberInput, statementInput].forEach(field => {
      if (!field) return;
      if (field.value.length > 0 && field.value.trim() === '') {
        field.setCustomValidity(strings.requiredTrimError);
      } else {
        field.setCustomValidity('');
      }
    });

    if (phoneInput) {
      const rawPhone = phoneInput.value.trim();
      if (rawPhone !== '') {
        const digits = rawPhone.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) {
          phoneInput.setCustomValidity(strings.phoneInvalidError);
        } else {
          phoneInput.setCustomValidity('');
        }
      } else {
        phoneInput.setCustomValidity('');
      }
    }

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (submitBtn) {
      submitBtn.textContent = strings.submitting;
      submitBtn.style.opacity = '0.7';
      submitBtn.disabled = true;
    }

    const year = new Date().getFullYear();
    const serial = Math.floor(1000 + Math.random() * 9000);
    const appId = `GIT-${year}-${serial}`;
    const userEmail = emailInput ? emailInput.value.trim() : '';

    window.setTimeout(() => {
      if (applicationIdEl) applicationIdEl.textContent = appId;
      if (submittedEmailEl) submittedEmailEl.textContent = userEmail;

      form.style.display = 'none';
      const alertBox = document.querySelector<HTMLElement>('.alert-box');
      if (alertBox) alertBox.style.display = 'none';
      if (successMsg) successMsg.style.display = 'block';

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1200);
  });
}

function initSidebarScrollSpy(): void {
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
    .filter((item): item is { id: string; link: HTMLAnchorElement; target: HTMLElement } => item !== null);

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

    const maxScrollY = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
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

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initScrollAnimations();
  initFacultyPage();
  initLegacyNewsQueryRedirect();
  initApplyForm();
  initSidebarScrollSpy();
});
