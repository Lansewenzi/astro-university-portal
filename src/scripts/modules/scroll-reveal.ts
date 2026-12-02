export function initScrollAnimations(): void {
  document.documentElement.dataset.revealReady = '1';

  const animatedElements = document.querySelectorAll<HTMLElement>(
    '.animate-on-scroll, .animate-fade-in-left, .animate-fade-in-right'
  );
  if (animatedElements.length === 0) return;

  if (!('IntersectionObserver' in window)) {
    animatedElements.forEach(el => {
      el.classList.add('visible');
    });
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
