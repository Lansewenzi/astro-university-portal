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

  const openMenu = () => {
    const bottom = header ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 80;
    navMenu.style.top = `${bottom}px`;
    navMenu.style.height = `calc(100vh - ${bottom}px)`;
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

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
      closeMenu(false);
    }
  });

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

  animatedElements.forEach(el => scrollObserver.observe(el));
}

function initFacultyPage(): void {
  const grid = document.querySelector<HTMLElement>('.faculty-grid');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll<HTMLElement>('.faculty-card'));
  const searchInput = document.getElementById('facultySearchInput') as HTMLInputElement | null;
  const searchBtn = document.getElementById('facultySearchBtn');
  const filterLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.sidebar-nav a[data-filter]')
  );
  const emptyState = document.getElementById('facultyEmptyState');

  const validFilters = new Set(
    filterLinks.map(link => (link.dataset.filter || '').toLowerCase()).filter(Boolean)
  );
  const initialParam =
    new URLSearchParams(window.location.search).get('category')?.toLowerCase() ?? 'all';
  let currentFilter = validFilters.has(initialParam) ? initialParam : 'all';

  const syncActiveFilterLink = () => {
    filterLinks.forEach(item => {
      const key = (item.dataset.filter || 'all').toLowerCase();
      item.classList.toggle('active', key === currentFilter);
    });
  };

  const applyFilter = () => {
    const keyword = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let visibleCount = 0;

    cards.forEach(card => {
      const category = (card.dataset.category || '').toLowerCase();
      const searchText = [
        card.dataset.name || '',
        card.dataset.title || '',
        card.dataset.college || '',
        card.dataset.areas || '',
        card.textContent || '',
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
  };

  if (searchInput) {
    searchInput.addEventListener('input', applyFilter);
    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyFilter();
      }
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener('click', applyFilter);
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

      applyFilter();
    });
  });

  syncActiveFilterLink();
  applyFilter();
}

function initNewsPage(): void {
  const newsList = document.getElementById('newsList');
  if (!newsList) return;

  const PAGE_SIZE = 3;
  const articles = Array.from(newsList.querySelectorAll<HTMLElement>('.news-list-item'));
  const pagination = document.getElementById('newsPagination');
  const emptyState = document.getElementById('newsEmptyState');
  const filterLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.sidebar-nav a[data-filter]')
  );

  const validFilters = new Set(
    filterLinks.map(link => (link.dataset.filter || '').toLowerCase()).filter(Boolean)
  );
  const initialParam = new URLSearchParams(window.location.search).get('category')?.toLowerCase() ?? 'all';
  let currentCategory = validFilters.has(initialParam) ? initialParam : 'all';
  let currentPage = 1;

  const syncActiveFilterLink = () => {
    filterLinks.forEach(item => {
      const key = (item.dataset.filter || 'all').toLowerCase();
      item.classList.toggle('active', key === currentCategory);
    });
  };

  const getFilteredArticles = () =>
    articles.filter(item => {
      const cat = (item.dataset.category || '').toLowerCase();
      return currentCategory === 'all' || cat === currentCategory;
    });

  const renderPagination = (totalPages: number) => {
    if (!pagination) return;
    pagination.replaceChildren();

    if (totalPages <= 1) {
      pagination.style.display = 'none';
      return;
    }
    pagination.style.display = 'flex';

    const createPageBtn = (
      label: string,
      targetPage: number,
      isDisabled: boolean,
      isActive: boolean
    ) => {
      const btn = document.createElement('a');
      btn.href = '#newsList';
      btn.className = 'page-link';
      if (isDisabled) btn.classList.add('disabled');
      if (isActive) btn.classList.add('active');
      btn.textContent = label;
      btn.addEventListener('click', e => {
        e.preventDefault();
        if (isDisabled || targetPage === currentPage) return;
        currentPage = targetPage;
        renderNews();
        newsList.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return btn;
    };

    pagination.appendChild(createPageBtn('«', currentPage - 1, currentPage === 1, false));
    for (let i = 1; i <= totalPages; i += 1) {
      pagination.appendChild(createPageBtn(String(i), i, false, i === currentPage));
    }
    pagination.appendChild(createPageBtn('»', currentPage + 1, currentPage === totalPages, false));
  };

  const renderNews = () => {
    const filtered = getFilteredArticles();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;

    articles.forEach(item => {
      item.style.display = 'none';
    });

    filtered.slice(start, end).forEach(item => {
      item.style.display = 'flex';
    });

    if (emptyState) {
      emptyState.style.display = filtered.length === 0 ? 'block' : 'none';
    }

    renderPagination(totalPages);
  };

  filterLinks.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      currentCategory = (link.dataset.filter || 'all').toLowerCase();
      currentPage = 1;
      syncActiveFilterLink();

      const nextUrl = new URL(window.location.href);
      if (currentCategory === 'all') {
        nextUrl.searchParams.delete('category');
      } else {
        nextUrl.searchParams.set('category', currentCategory);
      }
      window.history.replaceState({}, '', `${nextUrl.pathname}${nextUrl.search}`);

      renderNews();
    });
  });

  syncActiveFilterLink();
  renderNews();
}

function initApplyForm(): void {
  const form = document.getElementById('applicationForm') as HTMLFormElement | null;
  if (!form) return;

  const strings = clientStrings[getClientLocale()];
  const successMsg = document.getElementById('successMessage');
  const submitBtn = form.querySelector<HTMLButtonElement>('.btn-submit');
  const statementInput = document.getElementById('statement') as HTMLTextAreaElement | null;
  const statementCounter = document.getElementById('statementCounter');
  const emailInput = document.getElementById('email') as HTMLInputElement | null;
  const applicationIdEl = document.getElementById('applicationId');
  const submittedEmailEl = document.getElementById('submittedEmail');

  if (statementInput && statementCounter) {
    const updateCounter = () => {
      statementCounter.textContent = `${statementInput.value.length} / 500`;
    };
    statementInput.addEventListener('input', updateCounter);
    updateCounter();
  }

  form.addEventListener('submit', e => {
    e.preventDefault();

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
    const appId = `BIT-${year}-${serial}`;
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
      entry.link.classList.toggle('active', entry.id === activeId);
    });
  };

  const getHeaderOffset = () => {
    const header = document.querySelector<HTMLElement>('header');
    return header ? header.getBoundingClientRect().height : 80;
  };

  const updateActiveOnScroll = () => {
    const atBottom =
      window.innerHeight + Math.ceil(window.scrollY) >=
      document.documentElement.scrollHeight - 2;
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
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        updateActiveOnScroll();
        ticking = false;
      });
    },
    { passive: true }
  );

  entries.forEach(entry => {
    entry.link.addEventListener('click', () => {
      setActive(entry.id);
    });
  });

  const initialHash = window.location.hash ? window.location.hash.slice(1) : '';
  if (initialHash && entries.some(entry => entry.id === initialHash)) {
    setActive(initialHash);
  } else {
    updateActiveOnScroll();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initScrollAnimations();
  initFacultyPage();
  initNewsPage();
  initApplyForm();
  initSidebarScrollSpy();
});
