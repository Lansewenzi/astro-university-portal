/* script.js - 全局滚动动画与页面级交互逻辑 */

function initScrollAnimations() {
    const animatedElements = document.querySelectorAll(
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

function initFacultyPage() {
    const grid = document.querySelector('.faculty-grid');
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll('.faculty-card'));
    const searchInput = document.getElementById('facultySearchInput');
    const searchBtn = document.getElementById('facultySearchBtn');
    const filterLinks = Array.from(document.querySelectorAll('.sidebar-nav a[data-filter]'));
    const emptyState = document.getElementById('facultyEmptyState');

    const modal = document.getElementById('facultyModal');
    const modalClose = document.getElementById('facultyModalClose');
    const modalImg = document.getElementById('modalFacultyImg');
    const modalName = document.getElementById('modalFacultyName');
    const modalTitle = document.getElementById('modalFacultyTitle');
    const modalCollege = document.getElementById('modalFacultyCollege');
    const modalEmail = document.getElementById('modalFacultyEmail');
    const modalBio = document.getElementById('modalFacultyBio');

    let currentFilter = 'all';

    function applyFilter() {
        const keyword = searchInput ? searchInput.value.trim().toLowerCase() : '';
        let visibleCount = 0;

        cards.forEach(card => {
            const category = (card.dataset.category || '').toLowerCase();
            const searchText = [
                card.dataset.name || '',
                card.dataset.title || '',
                card.dataset.college || '',
                card.textContent || ''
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
    }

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

    function openFacultyModal(card) {
        if (!modal) return;
        const imgEl = card.querySelector('.faculty-img img');
        if (modalImg) {
            modalImg.src = card.dataset.img || (imgEl ? imgEl.src : '');
            modalImg.alt = card.dataset.name || '教师头像';
        }
        if (modalName) modalName.textContent = card.dataset.name || '';
        if (modalTitle) modalTitle.textContent = card.dataset.title || '';
        if (modalCollege) modalCollege.textContent = card.dataset.college ? `所属院系：${card.dataset.college}` : '';
        if (modalEmail) modalEmail.textContent = card.dataset.email ? `联系邮箱：${card.dataset.email}` : '';
        if (modalBio) modalBio.textContent = card.dataset.bio || '';

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        if (modalClose) modalClose.focus();
    }

    function closeFacultyModal() {
        if (!modal || !modal.classList.contains('open')) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    cards.forEach(card => {
        const btn = card.querySelector('[data-faculty-modal]');
        if (btn) {
            btn.addEventListener('click', () => openFacultyModal(card));
        }
    });

    if (modalClose) {
        modalClose.addEventListener('click', closeFacultyModal);
    }

    if (modal) {
        modal.addEventListener('click', e => {
            if (e.target === modal) {
                closeFacultyModal();
            }
        });
    }

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            closeFacultyModal();
        }
    });
}

function initNewsPage() {
    const newsList = document.getElementById('newsList');
    if (!newsList) return;

    const PAGE_SIZE = 3;
    const articles = Array.from(newsList.querySelectorAll('.news-list-item'));
    const pagination = document.getElementById('newsPagination');
    const emptyState = document.getElementById('newsEmptyState');
    const filterLinks = Array.from(document.querySelectorAll('.sidebar-nav a[data-filter]'));

    let currentCategory = 'all';
    let currentPage = 1;

    function getFilteredArticles() {
        return articles.filter(item => {
            const cat = item.dataset.category || '';
            return currentCategory === 'all' || cat === currentCategory;
        });
    }

    function setArticleExpanded(article, expand) {
        const fullText = article.querySelector('.news-full-text');
        const toggleBtn = article.querySelector('.news-toggle-btn');
        if (!fullText) return;
        fullText.classList.toggle('expanded', expand);
        if (toggleBtn) {
            toggleBtn.innerHTML = expand
                ? '收起全文 <i class="fas fa-chevron-up"></i>'
                : '展开全文 <i class="fas fa-chevron-down"></i>';
            toggleBtn.setAttribute('aria-expanded', expand ? 'true' : 'false');
        }
    }

    function renderPagination(totalPages) {
        if (!pagination) return;
        pagination.innerHTML = '';

        if (totalPages <= 1) {
            pagination.style.display = 'none';
            return;
        }
        pagination.style.display = 'flex';

        function createPageBtn(label, targetPage, isDisabled, isActive) {
            const btn = document.createElement('a');
            btn.href = '#newsList';
            btn.className = 'page-link';
            if (isDisabled) btn.classList.add('disabled');
            if (isActive) btn.classList.add('active');
            btn.innerHTML = label;
            btn.addEventListener('click', e => {
                e.preventDefault();
                if (isDisabled || targetPage === currentPage) return;
                currentPage = targetPage;
                renderNews();
                newsList.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
            return btn;
        }

        pagination.appendChild(createPageBtn('&laquo;', currentPage - 1, currentPage === 1, false));
        for (let i = 1; i <= totalPages; i += 1) {
            pagination.appendChild(createPageBtn(String(i), i, false, i === currentPage));
        }
        pagination.appendChild(createPageBtn('&raquo;', currentPage + 1, currentPage === totalPages, false));
    }

    function renderNews() {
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
    }

    filterLinks.forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            currentCategory = link.dataset.filter || 'all';
            currentPage = 1;
            filterLinks.forEach(item => item.classList.remove('active'));
            link.classList.add('active');
            renderNews();
        });
    });

    articles.forEach(article => {
        const titleLink = article.querySelector('h3 a');
        const toggleBtn = article.querySelector('.news-toggle-btn');

        function toggleCurrent(e) {
            if (e) e.preventDefault();
            const fullText = article.querySelector('.news-full-text');
            if (!fullText) return;
            const willExpand = !fullText.classList.contains('expanded');
            setArticleExpanded(article, willExpand);
        }

        if (titleLink) titleLink.addEventListener('click', toggleCurrent);
        if (toggleBtn) toggleBtn.addEventListener('click', toggleCurrent);
    });

    // 若 URL 带锚点（如 news.html#news-2），自动定位到所在页码并展开正文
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

function initApplyForm() {
    const form = document.getElementById('applicationForm');
    if (!form) return;

    const successMsg = document.getElementById('successMessage');
    const submitBtn = form.querySelector('.btn-submit');
    const statementInput = document.getElementById('statement');
    const statementCounter = document.getElementById('statementCounter');
    const emailInput = document.getElementById('email');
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
            submitBtn.textContent = '正在处理...';
            submitBtn.style.opacity = '0.7';
            submitBtn.disabled = true;
        }

        const year = new Date().getFullYear();
        const serial = Math.floor(1000 + Math.random() * 9000);
        const appId = `BIT-${year}-${serial}`;
        const userEmail = emailInput ? emailInput.value.trim() : '';

        setTimeout(() => {
            if (applicationIdEl) applicationIdEl.textContent = appId;
            if (submittedEmailEl) submittedEmailEl.textContent = userEmail;

            form.style.display = 'none';
            const alertBox = document.querySelector('.alert-box');
            if (alertBox) alertBox.style.display = 'none';
            if (successMsg) successMsg.style.display = 'block';

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 1200);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initScrollAnimations();
    initFacultyPage();
    initNewsPage();
    initApplyForm();
});
