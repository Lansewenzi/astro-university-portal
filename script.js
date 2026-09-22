/* script.js - 只保留非 Header/Footer 相关的逻辑 */
document.addEventListener('DOMContentLoaded', () => {
    // 滚动动画 (如果有用到 animate-on-scroll 类)
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    animatedElements.forEach(el => {
        scrollObserver.observe(el);
    });
});