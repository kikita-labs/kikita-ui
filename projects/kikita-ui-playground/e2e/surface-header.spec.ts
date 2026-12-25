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

    const text = await heading.boundingBox();
    const button = await page.locator(close).boundingBox();
    expect(text && button && text.x + text.width <= button.x).toBe(true);
  });
}
