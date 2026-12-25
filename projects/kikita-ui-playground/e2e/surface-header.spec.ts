import { expect, test } from './support/fixtures';

const surfaces = [
  { name: 'Dialog', route: 'dialog', title: '.kui-dialog-title', close: '.kui-dialog-close' },
  { name: 'Drawer', route: 'drawer', title: '.kui-drawer-title', close: '.kui-drawer-close' },
] as const;

for (const { name, route, title, close } of surfaces) {
  test(`${name}: a long title stays clear of the close button`, async ({ page }) => {
    await page.goto(`/components/${route}`);
    await page.getByRole('main').locator('button[kuiButton], button.kui-btn').first().click();
    const heading = page.locator(title);
    await heading.evaluate((element) => (element.textContent = 'A very long title '.repeat(12)));

    // Both boxes are read in one step, because the surface may still be sliding in.
    const gap = await heading.evaluate((element, selector) => {
      const button = document.querySelector(selector);
      if (!button) throw new Error(`No element matches ${selector}`);

      return button.getBoundingClientRect().left - element.getBoundingClientRect().right;
    }, close);
    expect(gap).toBeGreaterThanOrEqual(0);
  });
}
