import { clientStrings, getClientLocale } from '../i18n/client';

function initMobileMenu(): void {
  const menuToggle = document.getElementById('mobile-menu');
  const navMenu = document.getElementById('nav-menu');
  const header = document.querySelector('header');

  if (!menuToggle || !navMenu) return;
  const menuIcon = menuToggle.querySelector('i');

  const openMenu = () => {
    const bottom = header ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 80;
    navMenu.style.top = `${bottom}px`;
    navMenu.style.height = `calc(100vh - ${bottom}px)`;
    navMenu.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    if (menuIcon) {
      menuIcon.classList.remove('fa-bars');
      menuIcon.classList.add('fa-times');
    }
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    navMenu.classList.remove('active');
    navMenu.style.top = '';
    navMenu.style.height = '';
    menuToggle.setAttribute('aria-expanded', 'false');
    if (menuIcon) {
      menuIcon.classList.remove('fa-times');
      menuIcon.classList.add('fa-bars');
    }
    document.body.style.overflow = '';
  };

  menuToggle.addEventListener('click', () => {
    if (navMenu.classList.contains('active')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
      closeMenu();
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

  const strings = clientStrings[getClientLocale()];
  const cards = Array.from(grid.querySelectorAll<HTMLElement>('.faculty-card'));
  const searchInput = document.getElementById('facultySearchInput') as HTMLInputElement | null;
  const searchBtn = document.getElementById('facultySearchBtn');
  const filterLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.sidebar-nav a[data-filter]')
  );
  const emptyState = document.getElementById('facultyEmptyState');

  const modal = document.getElementById('facultyModal');
  const modalClose = document.getElementById('facultyModalClose');
  const modalImg = document.getElementById('modalFacultyImg') as HTMLImageElement | null;
  const modalName = document.getElementById('modalFacultyName');
  const modalTitle = document.getElementById('modalFacultyTitle');
  const modalCollege = document.getElementById('modalFacultyCollege');
  const modalEmail = document.getElementById('modalFacultyEmail');
  const modalBio = document.getElementById('modalFacultyBio');

  let currentFilter = 'all';

  const applyFilter = () => {
    const keyword = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let visibleCount = 0;

    cards.forEach(card => {
      const category = (card.dataset.category || '').toLowerCase();
      const searchText = [
        card.dataset.name || '',
        card.dataset.title || '',
        card.dataset.college || '',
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
      filterLinks.forEach(item => item.classList.remove('active'));
      link.classList.add('active');
      applyFilter();
    });
  });

  const openFacultyModal = (card: HTMLElement) => {
    if (!modal) return;
    const imgEl = card.querySelector<HTMLImageElement>('.faculty-img img');
    if (modalImg) {
      modalImg.src = card.dataset.img || imgEl?.src || '';
      modalImg.alt = card.dataset.name || strings.facultyImgAlt;
    }
    if (modalName) modalName.textContent = card.dataset.name || '';
    if (modalTitle) modalTitle.textContent = card.dataset.title || '';
    if (modalCollege) {
      modalCollege.textContent = card.dataset.college
        ? `${strings.departmentLabel}${card.dataset.college}`
        : '';
    }
    if (modalEmail) {
      modalEmail.textContent = card.dataset.email
        ? `${strings.emailLabel}${card.dataset.email}`
        : '';
    }
    if (modalBio) modalBio.textContent = card.dataset.bio || '';

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose?.focus();
  };

  const closeFacultyModal = () => {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  cards.forEach(card => {
    const btn = card.querySelector<HTMLElement>('[data-faculty-modal]');
    btn?.addEventListener('click', () => openFacultyModal(card));
  });

  modalClose?.addEventListener('click', closeFacultyModal);
  modal?.addEventListener('click', e => {
    if (e.target === modal) closeFacultyModal();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeFacultyModal();
  });
}

function initNewsPage(): void {
  const newsList = document.getElementById('newsList');
  if (!newsList) return;

  const strings = clientStrings[getClientLocale()];
  const PAGE_SIZE = 3;
  const articles = Array.from(newsList.querySelectorAll<HTMLElement>('.news-list-item'));
  const pagination = document.getElementById('newsPagination');
  const emptyState = document.getElementById('newsEmptyState');
  const filterLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.sidebar-nav a[data-filter]')
  );

  let currentCategory = 'all';
  let currentPage = 1;

  const getFilteredArticles = () =>
    articles.filter(item => {
      const cat = (item.dataset.category || '').toLowerCase();
      return currentCategory === 'all' || cat === currentCategory;
    });

  const setArticleExpanded = (article: HTMLElement, expand: boolean) => {
    const fullText = article.querySelector<HTMLElement>('.news-full-text');
    const toggleBtn = article.querySelector<HTMLButtonElement>('.news-toggle-btn');
    if (!fullText) return;
    fullText.classList.toggle('expanded', expand);

    if (toggleBtn) {
      const icon = document.createElement('i');
      icon.className = expand ? 'fas fa-chevron-up' : 'fas fa-chevron-down';
      const label = document.createTextNode(
        `${expand ? strings.collapseFull : strings.expandFull} `
      );
      toggleBtn.replaceChildren(label, icon);
      toggleBtn.setAttribute('aria-expanded', expand ? 'true' : 'false');
    }
  };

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
      filterLinks.forEach(item => item.classList.remove('active'));
      link.classList.add('active');
      renderNews();
    });
  });

  articles.forEach(article => {
    const titleLink = article.querySelector<HTMLAnchorElement>('h3 a');
    const toggleBtn = article.querySelector<HTMLButtonElement>('.news-toggle-btn');

    const toggleCurrent = (e?: Event) => {
      e?.preventDefault();
      const fullText = article.querySelector<HTMLElement>('.news-full-text');
      if (!fullText) return;
      const willExpand = !fullText.classList.contains('expanded');
      setArticleExpanded(article, willExpand);
    };

    titleLink?.addEventListener('click', toggleCurrent);
    toggleBtn?.addEventListener('click', toggleCurrent);
  });

  const hash = window.location.hash ? window.location.hash.slice(1) : '';
  if (hash) {
    const targetIndex = articles.findIndex(item => item.id === hash);
    if (targetIndex !== -1) {
      currentPage = Math.floor(targetIndex / PAGE_SIZE) + 1;
      setArticleExpanded(articles[targetIndex], true);
    }
  }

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

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initScrollAnimations();
  initFacultyPage();
  initNewsPage();
  initApplyForm();
});
