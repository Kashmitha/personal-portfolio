import { test, expect } from '@playwright/test';

test('certifications navigation, original links and unavailable previews work', async ({
  page,
}) => {
  await page.route('https://api.boot.dev/v1/static/certificate/**', (route) => route.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'Certifications', exact: true }).click();
  const section = page.locator('[data-sheet="certifications"]');
  await expect(section).toBeInViewport();
  await expect(section.getByRole('heading', { level: 3 })).toHaveText([
    'Learn Linux',
    'Learn AWS',
    'Learn Docker',
  ]);
  const certificateIds = [
    '20732558-3b28-48ac-9bb4-c0e8dc070605',
    'd2bee9b7-f52d-409e-a604-08e46a336126',
    'ae00d1c3-1f96-4498-bf9f-efb2c2a50214',
  ];
  for (const [index, id] of certificateIds.entries()) {
    const link = section.getByRole('link').nth(index);
    await link.scrollIntoViewIfNeeded();
    await expect(link).toHaveAttribute('href', `https://www.boot.dev/certificates/${id}`);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link.locator('.game-certificate-fallback')).toBeVisible();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});

test('folder cover, role shortcuts and project details work', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Portfolio — Kashmitha Madushan', exact: true }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator('.game-cover-photo img')
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Open Unity & Games, 3 projects' }).click();
  await expect(page.locator('.ftp-card')).toHaveCount(3);
  await page
    .getByRole('button', { name: 'Meteor Blast · Unity game, GITHUB. Open details' })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('main')).toHaveAttribute('inert', '');
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('link', { name: 'Source code' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Close details' })).toBeFocused();
  await expect(dialog.getByRole('link', { name: 'Source code' })).toHaveAttribute(
    'href',
    'https://github.com/Kashmitha/Meteor-Blast',
  );
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByRole('heading')).toHaveText('2D game · Unity experiments');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Meteor Blast · Unity game, GITHUB. Open details' }),
  ).toBeFocused();
});

test('category tabs support keyboard filtering and theme persists', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('.ftp-root')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('.ftp-root')).toHaveAttribute('data-theme', 'light');
  const tabs = page.getByRole('tablist', { name: 'Filter work by category' });
  await tabs.getByRole('tab', { name: /^All/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: /DevOps & Cloud/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.locator('.ftp-card')).toHaveCount(5);
  await page.keyboard.press('End');
  await expect(tabs.getByRole('tab', { name: /Unity & Games/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});

test('chapter accordions and workflow tabs navigate correctly', async ({ page }) => {
  await page.goto('/');
  const chapters = page.locator('.ftp-band');
  const about = page.locator('[data-sheet="about"]');
  await expect(about.locator('.game-about-copy')).toContainText('DevOps and Cloud');
  await expect(about.locator('.game-role-card').getByRole('heading', { level: 3 })).toHaveText([
    '01 / DevOps & Cloud Engineer',
    '02 / Full-stack .NET Developer',
    '03 / Unity Game Developer',
  ]);
  await expect(about).not.toContainText(/final.year.*undergraduate/i);
  for (const section of ['about', 'contact']) {
    await expect(
      page.locator(`[data-sheet="${section}"]`).getByRole('link', { name: /LinkedIn/ }),
    ).toHaveAttribute('href', 'https://www.linkedin.com/in/kashmitha-madushan-362822339/');
  }
  for (const [index, tone] of ['blue', 'green', 'blue', 'orange', 'yellow'].entries()) {
    await expect(chapters.nth(index)).toHaveAttribute('data-tone', tone);
    await chapters.nth(index).getByRole('button').first().click();
    await expect(chapters.nth(index)).toHaveAttribute('data-tone', tone);
  }
  const chapter = page.getByRole('button', { name: /The project archive/ });
  await chapter.click();
  await expect(chapter).toHaveAttribute('aria-expanded', 'true');
  await page
    .locator('.ftp-band[data-open="true"]')
    .getByRole('button', { name: 'Open chapter' })
    .click();
  await expect(page.locator('[data-sheet="work"]')).toBeInViewport();
  const workflow = page.getByRole('tablist', { name: 'Process steps' });
  await workflow.getByRole('tab', { name: /03 Automate/ }).click();
  await expect(page.locator('.ftp-step-t')).toContainText('Automate');
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.locator('.ftp-step-t')).toContainText('Observe');
});

test('all ten projects show their dedicated images and repository links', async ({ page }) => {
  const repositories = [
    'gemops-project',
    'devops-project-2-azure-terraform',
    'devops-project-3',
    'devops-project-4',
    'project-1-dockerized-multi-service',
    'Care-Point-Project',
    'dockerized-taskflow-project',
    'Meteor-Blast',
    'My-New-2D-Game',
    'MyFinalYearProject',
  ];
  const images = [
    'gemops',
    'azure-terraform',
    'azure-ansible',
    'azure-aks',
    'docker-jenkins',
    'carepoint',
    'taskflow',
    'meteor-blast',
    'medieval-2d',
    'final-year-game',
  ];
  await page.goto('/');
  const cards = page.locator('.ftp-card');
  await expect(cards).toHaveCount(10);
  await expect(cards.first()).toContainText('Main DevOps project');
  for (const [index, repository] of repositories.entries()) {
    const preview = cards.nth(index).getByRole('img');
    await expect(preview).toHaveAttribute('src', `/projects/${images[index]}-640.webp`);
    await cards.nth(index).click();
    const dialog = page.getByRole('dialog');
    const image = dialog.getByRole('img');
    await expect(image).toHaveAttribute('src', `/projects/${images[index]}.webp`);
    await expect(image).toHaveAttribute('alt', /Generated/);
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    await expect(dialog.getByRole('link', { name: 'Source code', exact: true })).toHaveAttribute(
      'href',
      `https://github.com/Kashmitha/${repository}`,
    );
    if (repository === 'MyFinalYearProject') {
      await expect(dialog).toContainText('Unity 2022.3.43f1');
      await expect(dialog).toContainText('grounded jumping');
    }
    await dialog.getByRole('button', { name: 'Close details' }).click();
    await expect(dialog).not.toBeVisible();
  }
  await page
    .getByRole('tablist', { name: 'Filter work by category' })
    .getByRole('tab', { name: /Full-stack .NET/ })
    .click();
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toContainText('Care Point');
  await expect(cards.first()).toContainText('Largest full-stack project');
});

test('contact draft persists and invalid forms do not submit', async ({ page }) => {
  let requests = 0;
  await page.route('https://formspree.io/f/mzedlggg', async (route) => {
    requests++;
    await route.abort();
  });
  await page.goto('/');
  await page
    .getByRole('textbox', { name: 'Message', exact: true })
    .fill('Hi Kashmitha, let’s collaborate.');
  await expect(page.getByRole('status')).toHaveText('Ready when you are.');
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue(
    'Hi Kashmitha, let’s collaborate.',
  );
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Name', exact: true })).toBeFocused();
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Test visitor');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('invalid-email');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Email', exact: true })).toBeFocused();
  expect(requests).toBe(0);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
});

test('contact submission sends reply details and clears the draft only after acceptance', async ({
  page,
}) => {
  let requests = 0;
  let payload: unknown;
  let release!: () => void;
  const responseReady = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('https://formspree.io/f/mzedlggg', async (route) => {
    requests++;
    expect(route.request().method()).toBe('POST');
    expect(route.request().headers().accept).toBe('application/json');
    payload = route.request().postDataJSON();
    await responseReady;
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Test visitor');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('visitor@example.com');
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('A project enquiry.');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  try {
    await expect(page.getByRole('button', { name: 'Sending…', exact: true })).toBeDisabled();
    await expect.poll(() => requests).toBe(1);
    expect(payload).toEqual({
      name: 'Test visitor',
      email: 'visitor@example.com',
      message: 'A project enquiry.',
    });
    expect(await page.evaluate(() => localStorage.getItem('portfolio-draft'))).toBe(
      'A project enquiry.',
    );
  } finally {
    release();
  }
  await expect(page.getByRole('status')).toContainText('submitted successfully');
  await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue('');
  await expect(page.getByRole('textbox', { name: 'Email', exact: true })).toHaveValue('');
  expect(await page.evaluate(() => localStorage.getItem('portfolio-draft'))).toBeNull();
  expect(requests).toBe(1);
});

test('contact rejection and network failure retain the draft for retry', async ({ page }) => {
  let mode: 'rejected' | 'offline' | 'limited' = 'rejected';
  await page.route('https://formspree.io/f/mzedlggg', async (route) => {
    if (mode === 'offline') return route.abort('failed');
    await route.fulfill({
      status: mode === 'limited' ? 429 : 422,
      contentType: 'application/json',
      body: '{"errors":[{"message":"Rejected"}]}',
    });
  });
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Test visitor');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('visitor@example.com');
  const message = page.getByRole('textbox', { name: 'Message', exact: true });
  await message.fill('Keep this enquiry.');
  const submit = page.getByRole('button', { name: 'Send message', exact: true });
  await submit.click();
  await expect(page.getByRole('status')).toContainText('could not accept');
  await expect(message).toHaveValue('Keep this enquiry.');
  mode = 'offline';
  await submit.click();
  await expect(page.getByRole('status')).toContainText('Could not confirm submission');
  await expect(message).toHaveValue('Keep this enquiry.');
  mode = 'limited';
  await submit.click();
  await expect(page.getByRole('status')).toContainText('sending limit');
  await expect(submit).toBeEnabled();
  expect(await page.evaluate(() => localStorage.getItem('portfolio-draft'))).toBe(
    'Keep this enquiry.',
  );
  await page.reload();
  await expect(message).toHaveValue('Keep this enquiry.');
});

test('mobile navigation hides while reading and returns on upward scroll or focus', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const navigation = page.locator('.ftp-navwrap');
  await expect(navigation).toHaveAttribute('data-hidden', 'false');
  await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }));
  if (isMobile) {
    await expect(navigation).toHaveAttribute('data-hidden', 'true');
    await expect(navigation).toHaveCSS('opacity', '0');
    expect(
      await navigation.evaluate((element) => element.getBoundingClientRect().bottom),
    ).toBeLessThan(0);
    await page.evaluate(() => window.scrollTo({ top: 640, behavior: 'instant' }));
    await expect(navigation).toHaveAttribute('data-hidden', 'false');
    await expect(navigation).toHaveCSS('opacity', '1');
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
    await expect(navigation).toHaveAttribute('data-hidden', 'true');
    await navigation.getByRole('button', { name: 'Cover', exact: true }).focus();
    await expect(navigation).toHaveAttribute('data-hidden', 'false');
  } else {
    await expect(navigation).toHaveAttribute('data-hidden', 'false');
    await expect(navigation).toHaveCSS('opacity', '1');
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(navigation).toHaveAttribute('data-hidden', 'false');
});

test('layout fits mobile and desktop, both themes render', async ({ page, isMobile }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
        .map((animation) => animation.finished),
    );
  });
  await expect
    .poll(() =>
      page
        .locator('.game-cover-photo img')
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({
    path: `test-results/${isMobile ? 'mobile' : 'desktop'}-dark.png`,
    animations: 'disabled',
    fullPage: !isMobile,
  });
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.screenshot({
    path: `test-results/${isMobile ? 'mobile' : 'desktop'}-light.png`,
    animations: 'disabled',
    fullPage: !isMobile,
  });
  if (isMobile) {
    await page.setViewportSize({ width: 320, height: 740 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page
      .getByRole('navigation')
      .getByRole('button', { name: 'Contact', exact: true })
      .click();
    await expect(page.locator('[data-sheet="contact"]')).toBeInViewport();
    await page.screenshot({ path: 'test-results/mobile-contact.png', animations: 'disabled' });
  }
  expect(errors).toEqual([]);
});
