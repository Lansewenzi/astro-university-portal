/* components.js */

// 1. 定义 Header 的 HTML 内容
const headerContent = `
<div class="top-bar">
    <div class="container top-bar-container">
        <div class="top-info">
            <span><i class="fas fa-phone-alt"></i> (010) 8888-9999</span>
            <span><i class="fas fa-envelope"></i> info@boyatech.edu.cn</span>
        </div>
        <div class="top-links">
            <a href="faculty.html">教职工</a> &nbsp;|&nbsp; 
            <a href="admissions.html">学生门户</a> &nbsp;|&nbsp; 
            <a href="javascript:void(0)" title="English version coming soon">English</a>
        </div>
    </div>
</div>

<header>
    <div class="container nav-container">
        <a href="index.html" class="logo">
            <div class="logo-icon">博</div>
            <div class="logo-text">
                <h1>博雅科技学院</h1>
                <p>Boya Institute of Technology</p>
            </div>
        </a>
        <button type="button" class="menu-toggle" id="mobile-menu" aria-label="切换导航菜单" aria-expanded="false">
            <i class="fas fa-bars"></i>
        </button>
        <nav class="nav-menu" id="nav-menu">
            <ul>
                <li><a href="index.html" data-page="index.html">首页</a></li>
                <li><a href="about.html" data-page="about.html">学院概况</a></li>
                <li><a href="research.html" data-page="research.html">学术研究</a></li>
                <li><a href="faculty.html" data-page="faculty.html">师资队伍</a></li>
                <li><a href="admissions.html" data-page="admissions.html">招生就业</a></li>
                <li><a href="news.html" data-page="news.html">新闻中心</a></li>
            </ul>
            <a href="apply.html" class="btn-apply mobile-hidden" data-page="apply.html">申请入学</a>
        </nav>
    </div>
</header>
`;

// 2. 定义 Footer 的 HTML 内容
const footerContent = `
<footer>
    <div class="container">
        <div class="footer-grid">
            <div class="footer-col footer-about">
                <div class="footer-logo">
                     <div class="logo-icon small">博</div>
                     <span>博雅科技学院</span>
                </div>
                <p>
                    地址：中国 北京市海淀区 科技园路 88 号<br>
                    电话：(010) 8888-9999<br>
                    邮箱：info@boyatech.edu.cn
                </p>
                <div class="social-icons">
                    <a href="javascript:void(0)" aria-label="官方微信" title="官方微信：博雅科技学院"><i class="fab fa-weixin"></i></a>
                    <a href="javascript:void(0)" aria-label="官方微博" title="官方微博：博雅科技学院"><i class="fab fa-weibo"></i></a>
                    <a href="javascript:void(0)" aria-label="LinkedIn" title="LinkedIn：Boya Institute of Technology"><i class="fab fa-linkedin-in"></i></a>
                </div>
            </div>
            <div class="footer-col">
                <h4>学院概况</h4>
                <ul>
                    <li><a href="about.html">学院简介</a></li>
                    <li><a href="about.html#disciplines">学科特色</a></li>
                    <li><a href="about.html#faculty-overview">师资力量</a></li>
                    <li><a href="about.html#campus">校园风光</a></li>
                </ul>
            </div>
            <div class="footer-col">
                <h4>人才培养</h4>
                <ul>
                    <li><a href="admissions.html#undergrad">本科生招生</a></li>
                    <li><a href="admissions.html#employment">就业质量</a></li>
                    <li><a href="research.html">学术研究</a></li>
                    <li><a href="apply.html">在线申请</a></li>
                </ul>
            </div>
            <div class="footer-col">
                <h4>快速通道</h4>
                <ul>
                    <li><a href="faculty.html">师资名录</a></li>
                    <li><a href="news.html">新闻中心</a></li>
                    <li><a href="research.html#labs">重点实验室</a></li>
                    <li><a href="about.html#contact">联系我们</a></li>
                </ul>
            </div>
        </div>
        <div class="copyright">
            <p>&copy; 2026 博雅科技学院 Boya Institute of Technology. All Rights Reserved. | <a href="about.html#contact">联系与咨询</a> | <a href="about.html">学院概况</a></p>
        </div>
    </div>
</footer>
`;

// 3. 渲染函数
function renderComponents() {
    // 渲染 Header：替换占位元素使 <header> 成为 <body> 直接子元素，保证 position: sticky 正常吸顶
    const headerPlaceholder = document.getElementById('header-placeholder');
    if (headerPlaceholder) {
        headerPlaceholder.insertAdjacentHTML('afterend', headerContent);
        headerPlaceholder.remove();
        setActiveMenu();
        initMobileMenu();
    }

    // 渲染 Footer
    const footerPlaceholder = document.getElementById('footer-placeholder');
    if (footerPlaceholder) {
        footerPlaceholder.insertAdjacentHTML('afterend', footerContent);
        footerPlaceholder.remove();
    }
}

// 4. 自动高亮当前菜单逻辑
function setActiveMenu() {
    const path = window.location.pathname;
    let page = path.split('/').pop().toLowerCase();

    if (page === '' || page === '/') {
        page = 'index.html';
    }

    const links = document.querySelectorAll('#nav-menu a[data-page]');
    links.forEach(link => {
        const linkPage = (link.getAttribute('data-page') || '').toLowerCase();
        if (linkPage === page || linkPage.replace('.html', '') === page) {
            link.classList.add('active');
        }
    });
}

// 5. 移动端菜单逻辑
function initMobileMenu() {
    const menuToggle = document.getElementById('mobile-menu');
    const navMenu = document.getElementById('nav-menu');
    const header = document.querySelector('header');

    if (!menuToggle || !navMenu) return;

    const menuIcon = menuToggle.querySelector('i');

    function openMenu() {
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
    }

    function closeMenu() {
        navMenu.classList.remove('active');
        navMenu.style.top = '';
        navMenu.style.height = '';
        menuToggle.setAttribute('aria-expanded', 'false');
        if (menuIcon) {
            menuIcon.classList.remove('fa-times');
            menuIcon.classList.add('fa-bars');
        }
        document.body.style.overflow = '';
    }

    menuToggle.addEventListener('click', () => {
        if (navMenu.classList.contains('active')) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    // 点击链接自动关闭
    const navLinks = navMenu.querySelectorAll('a');
    navLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // 窗口放大到桌面端宽度时自动收起抽屉
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
            closeMenu();
        }
    });
}

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', renderComponents);
