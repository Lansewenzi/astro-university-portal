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
            <a href="#">教职工</a> &nbsp;|&nbsp; 
            <a href="#">学生门户</a> &nbsp;|&nbsp; 
            <a href="#">English</a>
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
        <div class="menu-toggle" id="mobile-menu">
            <i class="fas fa-bars"></i>
        </div>
        <nav class="nav-menu" id="nav-menu">
            <ul>
                <li><a href="index.html" data-page="index.html">首页</a></li>
                <li><a href="about.html" data-page="about.html">学院概况</a></li>
                <li><a href="research.html" data-page="research.html">学术研究</a></li>
                <li><a href="faculty.html" data-page="faculty.html">师资队伍</a></li>
                <li><a href="admissions.html" data-page="admissions.html">招生就业</a></li>
                <li><a href="news.html" data-page="news.html">新闻中心</a></li>
            </ul>
            <a href="apply.html" class="btn-apply mobile-hidden">申请入学</a>
        </nav>
    </div>
</header>
`;

// 2. 定义 Footer 的 HTML 内容 (可选，建议也一起抽离)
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
                    地址：中国 XX省 XX市 科技园路 88 号<br>
                    电话：(010) 8888-9999<br>
                    邮箱：info@boyatech.edu.cn
                </p>
                <div class="social-icons">
                    <a href="#"><i class="fab fa-weixin"></i></a>
                    <a href="#"><i class="fab fa-weibo"></i></a>
                    <a href="#"><i class="fab fa-linkedin-in"></i></a>
                </div>
            </div>
            <div class="footer-col">
                <h4>学院概况</h4>
                <ul>
                    <li><a href="about.html">学院简介</a></li>
                    <li><a href="#">现任领导</a></li>
                    <li><a href="#">组织机构</a></li>
                    <li><a href="#">校园风光</a></li>
                </ul>
            </div>
            <div class="footer-col">
                <h4>人才培养</h4>
                <ul>
                    <li><a href="#">本科生教育</a></li>
                    <li><a href="#">研究生教育</a></li>
                    <li><a href="#">继续教育</a></li>
                    <li><a href="#">课程体系</a></li>
                </ul>
            </div>
            <div class="footer-col">
                <h4>快速通道</h4>
                <ul>
                    <li><a href="#">人才招聘</a></li>
                    <li><a href="#">图书馆</a></li>
                    <li><a href="#">招标信息</a></li>
                    <li><a href="#">校友总会</a></li>
                </ul>
            </div>
        </div>
        <div class="copyright">
            <p>&copy; 2023 博雅科技学院 Boya Institute of Technology. All Rights Reserved. | <a href="#">隐私政策</a> | <a href="#">网站地图</a></p>
        </div>
    </div>
</footer>
`;

// 3. 渲染函数
function renderComponents() {
    // 渲染 Header
    const headerPlaceholder = document.getElementById('header-placeholder');
    if (headerPlaceholder) {
        headerPlaceholder.innerHTML = headerContent;
        setActiveMenu(); // 渲染完立即设置高亮
        initMobileMenu(); // 渲染完立即绑定移动端事件
    }

    // 渲染 Footer
    const footerPlaceholder = document.getElementById('footer-placeholder');
    if (footerPlaceholder) {
        footerPlaceholder.innerHTML = footerContent;
    }
}

// 4. 自动高亮当前菜单逻辑
function setActiveMenu() {
    // 获取当前页面的文件名 (例如 research.html)
    let path = window.location.pathname;
    let page = path.split("/").pop();
    
    // 如果是空字符串（比如直接访问目录），默认为 index.html
    if (page === "") page = "index.html";

    // 找到所有导航链接
    const links = document.querySelectorAll('#nav-menu a');
    
    links.forEach(link => {
        // 获取链接的 data-page 属性
        const linkPage = link.getAttribute('data-page');
        if (linkPage === page) {
            link.classList.add('active');
        }
    });
}

// 5. 移动端菜单逻辑 (原 script.js 的内容移到这里)
function initMobileMenu() {
    const menuToggle = document.getElementById('mobile-menu');
    const navMenu = document.getElementById('nav-menu');
    
    if (menuToggle && navMenu) {
        const menuIcon = menuToggle.querySelector('i');
        
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            if (navMenu.classList.contains('active')) {
                menuIcon.classList.remove('fa-bars');
                menuIcon.classList.add('fa-times');
                document.body.style.overflow = 'hidden';
            } else {
                menuIcon.classList.remove('fa-times');
                menuIcon.classList.add('fa-bars');
                document.body.style.overflow = 'auto';
            }
        });

        // 点击链接自动关闭
        const navLinks = navMenu.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                menuIcon.classList.remove('fa-times');
                menuIcon.classList.add('fa-bars');
                document.body.style.overflow = 'auto';
            });
        });
    }
}

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', renderComponents);