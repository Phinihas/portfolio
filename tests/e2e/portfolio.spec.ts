import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SECTIONS = ['home', 'about', 'experience', 'skills', 'projects', 'creator', 'education', 'contact'];

async function open(page: Page, { intro = false } = {}) {
  if (!intro) await page.addInitScript(() => sessionStorage.setItem('intro-seen', '1'));
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await expect(page.locator('#hero-title')).toBeVisible();
  return errors;
}

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 1024;

test('loads cleanly: metadata, one h1, every section, no overflow, no console errors', async ({ page }) => {
  const response = page.waitForResponse((r) => r.url().endsWith('/'));
  const errors = await open(page);
  // production security headers are served (and nothing below violates the CSP)
  const headers = (await response).headers();
  expect(headers['content-security-policy']).toContain("default-src 'self'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  await expect(page).toHaveTitle(/Phinihas Gandi/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Posidex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveCount(1);
  for (const id of SECTIONS) await expect(page.locator(`#${id}`)).toHaveCount(1);
  // walk the whole page so lazy/scroll effects run
  for (const id of SECTIONS) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('intro loader plays once, then is skipped within the session', async ({ page }) => {
  await open(page, { intro: true });
  await expect(page.getByRole('status', { name: 'Loading portfolio' })).toBeVisible();
  await expect(page.getByRole('status', { name: 'Loading portfolio' })).toBeHidden({ timeout: 5000 });
  await page.reload();
  await expect(page.getByRole('status', { name: 'Loading portfolio' })).toHaveCount(0);
});

test('reduced motion: no loader and content is immediately readable', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByRole('status', { name: 'Loading portfolio' })).toHaveCount(0);
  await expect(page.locator('#hero-title')).toContainText('Phinihas');
  await ctx.close();
});

test('navigation scrolls to sections (desktop nav or mobile menu)', async ({ page }) => {
  await open(page);
  for (const [label, id] of [['Work', 'projects'], ['Contact', 'contact'], ['About', 'about']]) {
    if (isMobile(page)) {
      await page.getByRole('button', { name: 'Open menu' }).click();
      const menu = page.getByRole('dialog', { name: 'Site menu' });
      await expect(menu).toBeVisible();
      await menu.getByRole('link', { name: new RegExp(label) }).click();
      await expect(menu).toBeHidden();
    } else {
      await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: new RegExp(label) }).click();
    }
    await expect(page.locator(`#${id}`)).toBeInViewport({ timeout: 6000 });
  }
});

test('theme toggle switches and persists across reloads', async ({ page }) => {
  await open(page);
  const html = page.locator('html');
  await expect(html).toHaveClass(/dark/);
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(html).toHaveClass(/light/);
  await page.reload();
  await expect(html).toHaveClass(/light/);
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(html).toHaveClass(/dark/);
});

test('back to top returns to the hero from the footer', async ({ page }) => {
  await open(page);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  await page.getByRole('button', { name: /back to top/i }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThan(5);
});

test('dark theme hero keeps a dark background behind the shader', async ({ page }) => {
  await open(page);
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.waitForTimeout(1500);
  const lum = await page.evaluate(() => {
    const c = getComputedStyle(document.body).backgroundColor.match(/\d+/g)!.map(Number);
    return (c[0] + c[1] + c[2]) / 3;
  });
  expect(lum).toBeLessThan(40);
  await expect(page.getByRole('button', { name: /résumé/i })).toHaveCount(0);
});

test('projects: featured case study, index filters and index modal', async ({ page }) => {
  await open(page);
  // Scroll to the first stacked card while it is still on top of the stack
  await page.locator('#proj-face-matching-system').evaluate((el) => el.closest('article')!.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Read case study' }).first().click();
  let dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Face Matching System');
  await expect(dialog).toContainText('98.15%');
  await dialog.getByRole('button', { name: 'Close case study' }).click();
  await expect(dialog).toBeHidden();

  const tabs = page.getByRole('tablist', { name: 'Filter projects' });
  await tabs.getByRole('tab', { name: /AI \/ Computer Vision/ }).click();
  await expect(page.getByRole('button', { name: /open case study$/ })).toHaveCount(2);
  await tabs.getByRole('tab', { name: /Full-Stack/ }).click();
  await expect(page.getByRole('button', { name: /open case study$/ })).toHaveCount(7);
  await tabs.getByRole('tab', { name: /Mobile App/ }).click();
  await expect(page.getByRole('button', { name: /open case study$/ })).toHaveCount(1);
  await tabs.getByRole('tab', { name: /^All/ }).click();
  await expect(page.getByRole('button', { name: /open case study$/ })).toHaveCount(12);

  await page.getByRole('button', { name: /^Nxt Trendz.*open case study$/ }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('JWT');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('skills: category tabs, search and empty state', async ({ page }) => {
  await open(page);
  await page.locator('#skills').scrollIntoViewIfNeeded();
  const field = page.locator('#skills ul').last();
  await page.getByRole('tab', { name: /^Databases/ }).click();
  await expect(field.locator('li')).toHaveCount(9);
  await page.getByRole('tab', { name: /^All/ }).first().click();
  await page.getByRole('searchbox', { name: 'Search skills' }).fill('fastapi');
  await expect(field.locator('li')).toHaveCount(1);
  await page.getByRole('searchbox', { name: 'Search skills' }).fill('cobol');
  await expect(page.getByText('Nothing matches')).toBeVisible();
  await page.getByRole('button', { name: 'Reset filters' }).click();
  await expect(field.locator('li')).toHaveCount(53);
});

test.describe('contact form', () => {
  test('shows validation errors and focuses the first invalid field', async ({ page }) => {
    await open(page);
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.getByText('Please enter your name.')).toBeVisible();
    await expect(page.getByText('Please enter your email.')).toBeVisible();
    await expect(page.locator('#name')).toBeFocused();
    await page.locator('#email').fill('not-an-email');
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.getByText('Please enter a valid email address.')).toBeVisible();
  });

  test('sends successfully when a delivery channel accepts it', async ({ page }) => {
    await page.route('**/formsubmit.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"success":"true"}' }));
    await page.route('**/*.googleapis.com/**', (r) => r.abort());
    await open(page);
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.locator('#name').fill('Test Recruiter');
    await page.locator('#email').fill('recruiter@example.com');
    await page.locator('#message').fill('We would like to talk about an AI engineering role.');
    await page.waitForTimeout(2700); // past the anti-bot minimum time
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.getByText('Message sent.')).toBeVisible({ timeout: 15000 });
  });

  test('never claims success when the email relay answers 200 without sending', async ({ page }) => {
    test.setTimeout(60_000);
    await page.route('**/formsubmit.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"success":"false","message":"This form needs Activation"}' }));
    await page.route('**/*.googleapis.com/**', (r) => r.abort());
    await open(page);
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.locator('#name').fill('Test');
    await page.locator('#email').fill('t@example.com');
    await page.locator('#message').fill('Relay accepted the request but did not send.');
    await page.waitForTimeout(2700);
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'could not be sent' })).toBeVisible({ timeout: 20000 });
    await expect(page.getByText('Message sent.')).toHaveCount(0);
  });

  test('topic chips fill the subject, and "Collaborate with me" pre-selects brand collaboration', async ({ page }) => {
    await open(page);
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await expect(page.getByRole('heading', { name: /Send me a message/ })).toBeVisible();
    await page.getByRole('button', { name: 'Job opportunity' }).click();
    await expect(page.locator('#subject')).toHaveValue('Job opportunity');
    await expect(page.getByRole('button', { name: 'Job opportunity' })).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#creator').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: /Collaborate with me/ }).click();
    await expect(page.locator('#subject')).toHaveValue('Brand collaboration');
    await expect(page.locator('#form-title')).toBeInViewport({ timeout: 5000 });
  });

  test('reports failure honestly with a mailto fallback when delivery fails', async ({ page }) => {
    test.setTimeout(60_000);
    await page.route('**/formsubmit.co/**', (r) => r.abort());
    await page.route('**/*.googleapis.com/**', (r) => r.abort());
    await open(page);
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.locator('#name').fill('Test');
    await page.locator('#email').fill('t@example.com');
    await page.locator('#message').fill('Checking the failure path works.');
    await page.waitForTimeout(2700);
    await page.getByRole('button', { name: /Send message/ }).click();
    const alert = page.getByRole('alert').filter({ hasText: 'could not be sent' });
    await expect(alert).toBeVisible({ timeout: 20000 });
    await expect(alert.getByRole('link', { name: /email app/ })).toHaveAttribute('href', /^mailto:phinihasgandi@gmail\.com/);
  });

  test('honeypot submissions never hit the network', async ({ page }) => {
    let calls = 0;
    await page.route('**/formsubmit.co/**', (r) => { calls++; return r.fulfill({ status: 200, body: '{}' }); });
    await open(page);
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.locator('#name').fill('Bot');
    await page.locator('#email').fill('bot@example.com');
    await page.locator('#message').fill('Buy cheap followers now');
    await page.locator('#company-website').fill('http://spam.example', { force: true });
    await page.waitForTimeout(2700);
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.getByText('Message sent.')).toBeVisible();
    expect(calls).toBe(0);
  });
});

test('links: social profiles valid, external links isolated, hash links resolve, images load', async ({ page }) => {
  await open(page);
  const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => ({ href: a.getAttribute('href')!, target: a.getAttribute('target'), rel: a.getAttribute('rel') })));
  for (const l of hrefs.filter((h) => h.target === '_blank')) expect(l.rel, l.href).toContain('noopener');
  for (const l of hrefs.filter((h) => h.href.startsWith('#'))) await expect(page.locator(l.href), l.href).toHaveCount(1);
  for (const url of ['https://www.youtube.com/channel/UCwPhCnpltTks4DhIr-tVnoA', 'https://www.instagram.com/phinihasgandi/', 'https://x.com/GandiPhinihas', 'https://www.facebook.com/phinihas.gandi', 'https://www.linkedin.com/in/phinihasgandi/', 'https://www.threads.com/@phinihasgandi', 'https://whatsapp.com/channel/0029VbE6NZA72WTqtl2KlR3I', 'https://t.me/phinihas', 'https://github.com/Phinihas'])
    expect(hrefs.some((h) => h.href === url), url).toBe(true);
  expect(hrefs.some((h) => h.href.startsWith('javascript:'))).toBe(false);
  await page.locator('#hero-title').scrollIntoViewIfNeeded();
  const broken = await page.$$eval('img', (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
  expect(broken).toEqual([]);
  for (const path of ['/robots.txt', '/sitemap.xml', '/favicon.svg', '/og-image.jpg']) expect((await page.request.get(path)).status(), path).toBe(200);
});

test('keyboard: skip link first, visible focus, modal traps focus', async ({ page, isMobile: mobileDevice, browserName }) => {
  test.skip(mobileDevice, 'keyboard flow is desktop-only');
  await open(page);
  // Safari only tabs to links with Option+Tab (macOS default), like real Safari users.
  const TAB = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.keyboard.press(TAB);
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  const row = page.getByRole('button', { name: /^Nxt Trendz.*open case study$/ });
  await row.scrollIntoViewIfNeeded();
  await row.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 25; i++) await page.keyboard.press(TAB);
  expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(row).toBeFocused();
});

for (const theme of ['dark', 'light'] as const) {
  test(`accessibility (axe, WCAG 2.2 AA) — ${theme} theme`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
    await page.emulateMedia({ reducedMotion: 'reduce' }); // settle animations so axe sees final colours
    await open(page);
    for (const id of SECTIONS) await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} → ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    expect(summary).toEqual([]);
  });
}
