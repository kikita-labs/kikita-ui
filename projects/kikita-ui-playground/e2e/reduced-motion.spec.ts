import { expect, test } from './support/fixtures';

/** Parts that travel or grow must jump to their new place when the user asks for less motion. */
const cases = [
  ['tabs', '.kui-tab-indicator'],
  ['segmented', '.kui-segmented__thumb'],
  ['stepper', '.kui-step-circle'],
  ['checkbox', '.kui-checkbox'],
  ['switch', '.kui-switch', '::before'],
  ['combobox', '.kui-combobox-chevron svg'],
] as const;

for (const [route, selector, pseudo] of cases) {
  test(`${selector} does not move with reduced motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/components/${route}`);
    const part = page.locator(selector).first();
    await expect(part).toBeAttached();

    expect(
      await part.evaluate(
        (element, name) => getComputedStyle(element, name).transitionDuration,
        pseudo,
      ),
    ).toBe('0s');
  });
}
