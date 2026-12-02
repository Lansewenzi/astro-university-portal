import { clientStrings, getClientLocale } from '../../i18n/client';
import { onReady } from './ready';

export function initFacultyPage(): void {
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

onReady(initFacultyPage);
