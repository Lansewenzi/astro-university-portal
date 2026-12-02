export function initMobileMenu(): () => void {
  const menuToggle = document.getElementById('mobile-menu');
  const navMenu = document.getElementById('nav-menu');
  const header = document.querySelector('header');

  if (!menuToggle || !navMenu) return () => {};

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

  return () => {
    if (navMenu.classList.contains('active')) {
      closeMenu(false);
    }
  };
}
