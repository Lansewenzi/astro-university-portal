import { clientStrings, getClientLocale } from '../../i18n/client';
import { getBasePrefix } from './base';

interface PagefindResultData {
  url: string;
  excerpt?: string;
  meta?: { title?: string };
}

interface PagefindSearchResponse {
  results: Array<{ data: () => Promise<PagefindResultData> }>;
}

interface PagefindApi {
  options: (opts: { baseUrl?: string }) => Promise<void>;
  init: () => Promise<void>;
  search: (term: string) => Promise<PagefindSearchResponse>;
}

const MAX_SEARCH_RESULTS = 8;

function appendSafeExcerpt(container: HTMLElement, rawHtml: string): void {
  const doc = new DOMParser().parseFromString(`<body>${rawHtml}</body>`, 'text/html');
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      container.appendChild(document.createTextNode(node.textContent || ''));
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      if (el.tagName === 'MARK') {
        const mark = document.createElement('mark');
        mark.textContent = el.textContent || '';
        container.appendChild(mark);
        return;
      }
      el.childNodes.forEach(walk);
    }
  };
  doc.body.childNodes.forEach(walk);
}

export function initSiteSearch(closeMobileMenu?: () => void): void {
  const openBtn = document.getElementById('siteSearchBtn');
  const dialog = document.getElementById('siteSearchDialog') as HTMLDialogElement | null;
  const closeBtn = document.getElementById('siteSearchClose');
  const input = document.getElementById('siteSearchInput') as HTMLInputElement | null;
  const statusEl = document.getElementById('siteSearchStatus');
  const resultsEl = document.getElementById('siteSearchResults');

  if (!openBtn || !dialog || !input || !statusEl || !resultsEl) return;

  const strings = clientStrings[getClientLocale()];
  const basePrefix = getBasePrefix();
  const initialHint = statusEl.textContent || '';
  let pagefindPromise: Promise<PagefindApi | null> | null = null;
  let searchSeq = 0;
  let debounceTimer: number | null = null;
  let isComposing = false;
  let activeIndex = -1;

  const platformHint =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ||
    navigator.userAgent;
  if (/Mac|iPhone|iPad|iPod/i.test(platformHint)) {
    const kbdEl = openBtn.querySelector('.search-kbd');
    if (kbdEl) kbdEl.textContent = '⌘ K';
    const label = openBtn.getAttribute('aria-label');
    if (label?.includes('Ctrl+K')) {
      const macLabel = label.replace('Ctrl+K', '⌘K');
      openBtn.setAttribute('aria-label', macLabel);
      openBtn.setAttribute('title', macLabel);
    }
  }

  const getResultLinks = (): HTMLAnchorElement[] =>
    Array.from(resultsEl.querySelectorAll<HTMLAnchorElement>('.search-result-item a'));

  const setActiveResult = (nextIndex: number) => {
    const links = getResultLinks();
    activeIndex = nextIndex;
    let activeId: string | null = null;
    links.forEach((link, idx) => {
      const isActive = idx === activeIndex;
      link.classList.toggle('is-active', isActive);
      link.setAttribute('aria-selected', isActive ? 'true' : 'false');
      if (isActive) {
        activeId = link.id;
        link.scrollIntoView({ block: 'nearest' });
      }
    });
    if (activeId) {
      input.setAttribute('aria-activedescendant', activeId);
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const clearResults = () => {
    activeIndex = -1;
    resultsEl.textContent = '';
    input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-expanded', 'false');
  };

  const resolveResultHref = (rawUrl: string): string => {
    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) return rawUrl;
    const normalized = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
    if (basePrefix && normalized !== basePrefix && !normalized.startsWith(`${basePrefix}/`)) {
      return `${basePrefix}${normalized}`;
    }
    return normalized;
  };

  const loadPagefind = (): Promise<PagefindApi | null> => {
    if (!pagefindPromise) {
      pagefindPromise = (async () => {
        try {
          const mod = (await import(
            /* @vite-ignore */ `${basePrefix}/pagefind/pagefind.js`
          )) as PagefindApi;
          await mod.options({ baseUrl: basePrefix ? `${basePrefix}/` : '/' });
          await mod.init();
          return mod;
        } catch {
          pagefindPromise = null;
          return null;
        }
      })();
    }
    return pagefindPromise;
  };

  const runSearch = async (rawQuery: string) => {
    const query = rawQuery.trim();
    const seq = ++searchSeq;

    if (!query) {
      clearResults();
      statusEl.textContent = initialHint;
      return;
    }

    statusEl.textContent = strings.searchLoading;
    const pagefind = await loadPagefind();
    if (seq !== searchSeq) return;

    if (!pagefind) {
      clearResults();
      statusEl.textContent = strings.searchUnavailable;
      return;
    }

    let total = 0;
    let topItems: PagefindResultData[] = [];
    try {
      const searchRes = await pagefind.search(query);
      if (seq !== searchSeq) return;

      total = searchRes.results.length;
      if (total === 0) {
        clearResults();
        statusEl.textContent = strings.searchEmpty.replace('{query}', query);
        return;
      }

      topItems = await Promise.all(
        searchRes.results.slice(0, MAX_SEARCH_RESULTS).map(r => r.data())
      );
      if (seq !== searchSeq) return;
    } catch {
      if (seq !== searchSeq) return;
      clearResults();
      statusEl.textContent = strings.searchError;
      return;
    }

    clearResults();
    statusEl.textContent =
      total > topItems.length
        ? strings.searchCountLimited
            .replace('{count}', String(total))
            .replace('{shown}', String(topItems.length))
        : strings.searchCount.replace('{count}', String(total));

    topItems.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'search-result-item';
      li.setAttribute('role', 'presentation');

      const href = resolveResultHref(item.url);
      const anchor = document.createElement('a');
      anchor.id = `siteSearchOption-${idx}`;
      anchor.href = href;
      anchor.setAttribute('role', 'option');
      anchor.setAttribute('aria-selected', 'false');

      const titleSpan = document.createElement('span');
      titleSpan.className = 'search-result-title';
      titleSpan.textContent = item.meta?.title || href;
      anchor.appendChild(titleSpan);

      const urlSpan = document.createElement('span');
      urlSpan.className = 'search-result-url';
      urlSpan.textContent = href;
      anchor.appendChild(urlSpan);

      if (item.excerpt) {
        const excerptSpan = document.createElement('span');
        excerptSpan.className = 'search-result-excerpt';
        appendSafeExcerpt(excerptSpan, item.excerpt);
        anchor.appendChild(excerptSpan);
      }

      anchor.addEventListener('mouseenter', () => {
        setActiveResult(idx);
      });

      anchor.addEventListener('click', () => {
        if (dialog.open) dialog.close();
      });

      li.appendChild(anchor);
      resultsEl.appendChild(li);
    });

    input.setAttribute('aria-expanded', topItems.length > 0 ? 'true' : 'false');
  };

  const scheduleSearch = () => {
    if (debounceTimer !== null) {
      window.clearTimeout(debounceTimer);
    }
    debounceTimer = window.setTimeout(() => {
      void runSearch(input.value);
    }, 150);
  };

  const openDialog = () => {
    closeMobileMenu?.();
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }
    input.setAttribute('aria-expanded', getResultLinks().length > 0 ? 'true' : 'false');
    input.focus();
    void loadPagefind();
  };

  const closeDialog = () => {
    setActiveResult(-1);
    input.setAttribute('aria-expanded', 'false');
    if (dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  };

  openBtn.addEventListener('click', openDialog);
  closeBtn?.addEventListener('click', closeDialog);

  dialog.addEventListener('close', () => {
    setActiveResult(-1);
    input.setAttribute('aria-expanded', 'false');
  });

  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      closeDialog();
    }
  });

  input.addEventListener('compositionstart', () => {
    isComposing = true;
  });

  input.addEventListener('compositionend', () => {
    isComposing = false;
    scheduleSearch();
  });

  input.addEventListener('input', () => {
    if (isComposing) return;
    scheduleSearch();
  });

  input.addEventListener('keydown', e => {
    if (isComposing || e.isComposing || e.key === 'Process') return;
    const links = getResultLinks();
    if (links.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveResult((activeIndex + 1) % links.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveResult(activeIndex <= 0 ? links.length - 1 : activeIndex - 1);
    } else if (e.key === 'Enter' && activeIndex >= 0 && links[activeIndex]) {
      e.preventDefault();
      const targetLink = links[activeIndex];
      closeDialog();
      targetLink.click();
    }
  });

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog.open) {
        closeDialog();
      } else {
        openDialog();
      }
    }
  });
}
