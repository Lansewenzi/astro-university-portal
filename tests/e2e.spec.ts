import { expect, test } from '@playwright/test';

test.describe('GIT University Portal E2E', () => {
  test('renders bilingual home pages cleanly with AVIF hero and localized manifests', async ({
    page,
    request,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await expect(page.locator('h1')).toContainText('科技引领未来');
    await expect(page.locator('#nav-menu a.active')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.news-grid .news-card')).toHaveCount(6);
    await expect(page.locator('.news-grid .news-card a.news-img-wrapper')).toHaveCount(6);
    await expect(page.locator('.news-grid .news-featured-badge')).toHaveCount(3);
    await expect(page.locator('.news-grid .news-featured-badge').first()).toContainText('置顶');

    await page.setViewportSize({ width: 900, height: 900 });
    const thirdCoverBox = await page
      .locator('.news-grid .news-card a.news-img-wrapper')
      .nth(2)
      .boundingBox();
    const fourthCoverBox = await page
      .locator('.news-grid .news-card a.news-img-wrapper')
      .nth(3)
      .boundingBox();
    expect(thirdCoverBox?.height).toBeCloseTo(220, 0);
    expect(fourthCoverBox?.height).toBeCloseTo(220, 0);
    await page.setViewportSize({ width: 1280, height: 720 });

    const heroImg = page.locator('.hero .banner-bg-img');
    await expect(heroImg).toBeVisible();
    expect(await heroImg.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);

    await page.locator('.top-links a[lang="en"]').click();
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('#nav-menu a.active')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('h1')).toContainText('Leading with Technology');
    await expect(page.locator('.news-grid .news-card')).toHaveCount(6);
    await expect(page.locator('.news-grid .news-featured-badge')).toHaveCount(3);
    await expect(page.locator('.news-grid .news-featured-badge').first()).toContainText('Featured');

    const firstImgLink = page.locator('.news-grid .news-card a.news-img-wrapper').first();
    const firstTitleLink = page.locator('.news-grid .news-card h3 a').first();
    await expect(firstImgLink).toBeVisible();
    const expectedNewsHref = await firstTitleLink.getAttribute('href');
    expect(expectedNewsHref).toBeTruthy();
    expect(await firstImgLink.getAttribute('href')).toBe(expectedNewsHref);
    await firstImgLink.click();
    await expect(page).toHaveURL(new RegExp(`${expectedNewsHref}$`));

    const [zhManifestRes, enManifestRes] = await Promise.all([
      request.get('/site.webmanifest'),
      request.get('/en/site.webmanifest'),
    ]);
    expect(zhManifestRes.status()).toBe(200);
    expect(enManifestRes.status()).toBe(200);
    expect((await zhManifestRes.json()).lang).toBe('zh-CN');
    expect((await enManifestRes.json()).lang).toBe('en');
    expect(errors).toEqual([]);
  });

  test('toggles dark mode cleanly with theme-color sync and high-contrast controls', async ({
    page,
  }) => {
    await page.goto('/apply/');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#002A5C');

    await page.locator('#themeToggleBtn').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#0F172A');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('button.btn-submit')).toHaveCSS(
      'background-color',
      'rgb(43, 108, 176)'
    );

    await page.locator('#themeToggleBtn').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('supports Pagefind search exclusion, truncation notice, and keyboard navigation', async ({
    page,
  }) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    const dialog = page.locator('#siteSearchDialog');
    await expect(dialog).toBeVisible();

    const searchInput = page.locator('#siteSearchInput');
    await searchInput.fill('申请提交成功');
    await expect(page.locator('#siteSearchStatus')).not.toContainText('正在检索');
    const hiddenCheckHrefs = await page
      .locator('#siteSearchResults a')
      .evaluateAll(els => els.map(el => el.getAttribute('href') || ''));
    expect(hiddenCheckHrefs.some(href => href.endsWith('/apply/'))).toBe(false);

    await searchInput.fill('格物');
    await expect(page.locator('#siteSearchStatus')).toContainText('仅显示前 8 条');
    await expect(page.locator('#siteSearchResults .search-result-item')).toHaveCount(8);
    await expect(searchInput).toHaveAttribute('aria-expanded', 'true');

    await searchInput.dispatchEvent('compositionstart');
    await searchInput.press('ArrowDown');
    await expect(searchInput).not.toHaveAttribute('aria-activedescendant', /.+/);
    await searchInput.dispatchEvent('compositionend');
    await page.waitForTimeout(250);
    await expect(page.locator('#siteSearchResults .search-result-item')).toHaveCount(8);

    await searchInput.press('ArrowDown');
    await searchInput.press('ArrowDown');
    await searchInput.press('ArrowUp');
    const firstResult = page.locator('#siteSearchResults .search-result-item a').first();
    await expect(firstResult).toHaveClass(/is-active/);
    await expect(firstResult).toHaveAttribute('aria-selected', 'true');
    await expect(searchInput).toHaveAttribute('aria-activedescendant', 'siteSearchOption-0');
    const expectedHref = await firstResult.getAttribute('href');

    await searchInput.press('Enter');
    await expect(dialog).not.toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${expectedHref}$`));
  });

  test('validates and submits application form and focuses confirmation card', async ({ page }) => {
    await page.goto('/apply/');
    await page.fill('#fullName', '李明');
    await page.fill('#birthDate', '2006-05-01');
    await page.selectOption('#gender', 'male');
    await page.fill('#idNumber', '110101200605011234');
    await page.fill('#email', 'liming@example.com');
    await page.fill('#phone', '13800138000');
    await page.fill('#statement', '热爱工程科学，期望加入格物科技学院深造。');
    await page.check('#privacyConsent');

    await page.click('button.btn-submit');
    const successMsg = page.locator('#successMessage');
    await expect(successMsg).toBeVisible({ timeout: 5000 });
    await expect(successMsg).toBeFocused();
    await expect(page.locator('#applicationId')).toHaveText(/^GIT-\d{4}-\d{4}$/);
    await expect(page.locator('.success-icon')).toHaveCSS('color', 'rgb(21, 128, 61)');
    await expect(page.locator('.btn-return-home')).toHaveCSS(
      'background-color',
      'rgb(203, 161, 53)'
    );
    await expect(page.locator('.btn-return-home')).toHaveCSS('color', 'rgb(0, 42, 92)');
  });

  test('filters faculty directory and coordinates mobile drawer with search dialog', async ({
    page,
  }) => {
    await page.goto('/faculty/');
    await page.fill('#facultySearchInput', '固态锂电池');
    const visibleCards = page.locator('.faculty-card:visible');
    await expect(visibleCards).toHaveCount(1);
    await expect(visibleCards.first()).toContainText('李雅琴');

    await page.setViewportSize({ width: 390, height: 844 });
    const menuBtn = page.locator('#mobile-menu');
    await menuBtn.click();
    await expect(menuBtn).toHaveAttribute('aria-expanded', 'true');

    await page.locator('#siteSearchBtn').click();
    await expect(menuBtn).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#siteSearchDialog')).toBeVisible();
  });

  test('applies print stylesheet cleanly even when dark mode is enabled', async ({ page }) => {
    await page.goto('/admissions/');
    await page.locator('#themeToggleBtn').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('header')).toBeHidden();
    await expect(page.locator('.page-sidebar')).toBeHidden();
    await expect(page.locator('footer')).toBeHidden();
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.locator('.data-table')).toBeVisible();
    await expect(page.locator('.data-table th').first()).toHaveCSS('color', 'rgb(0, 42, 92)');
  });

  test('syncs English 404 fallback shell including manifest link', async ({ page }) => {
    const response = await page.goto('/en/nonexistent-page-check');
    expect(response?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1')).toContainText('Page Not Found');
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
      'href',
      '/en/site.webmanifest'
    );
  });
});
