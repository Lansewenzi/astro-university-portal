import { initMobileMenu } from './modules/mobile-menu';
import { onReady } from './modules/ready';
import { initScrollAnimations } from './modules/scroll-reveal';
import { initSiteSearch } from './modules/search';
import { initThemeToggle } from './modules/theme';

onReady(() => {
  const closeMobileMenu = initMobileMenu();
  initThemeToggle();
  initSiteSearch(closeMobileMenu);
  initScrollAnimations();
});
