import type { Locator, Page } from '@playwright/test';

import { expect, test } from './support/fixtures';
import { settleAnimations } from './support/page-ready';

/**
 * Forced-colors regression (Plan 14, slice 14.6). The browser replaces author colours with the
 * system palette and drops `box-shadow`, so a state survives only when it is carried by a
 * system colour, a border or an outline. Each case compares the computed style of two states in a
 * property that forced colors keep; equal values mean the state is invisible.
 */
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', colorScheme: 'light' });
});

async function open(page: Page, route: string): Promise<void> {
  await page.goto(route);
  await expect(page.locator('.component-list__item[aria-current="page"]')).toHaveAttribute(
    'href',
    route,
  );
  await settleAnimations(page);
  expect(
    await page.evaluate(() => matchMedia('(forced-colors: active)').matches),
    'forced colors emulation is active',
  ).toBe(true);
}

function style(locator: Locator, property: string, pseudo?: string): Promise<string> {
  return locator.evaluate(
    (element, [name, part]) => getComputedStyle(element, part || null).getPropertyValue(name),
    [property, pseudo ?? ''] as const,
  );
}

async function expectDifferent(
  first: Locator,
  second: Locator,
  property: string,
  label: string,
  pseudo?: string,
): Promise<void> {
  await expect(first, `${label}: first state exists`).not.toHaveCount(0);
  await expect(second, `${label}: second state exists`).not.toHaveCount(0);
  // Polled: a colour transition or late hydration can still be in flight under load.
  await expect
    .poll(
      async () =>
        (await style(first.first(), property, pseudo)) !==
        (await style(second.first(), property, pseudo)),
      { message: label },
    )
    .toBe(true);
}

/**
 * The browser paints a Canvas plate behind forced text. On a Highlight fill the text is
 * HighlightText, which is close to Canvas, so the plate hides it unless the element opts out.
 */
async function expectNoTextPlate(locator: Locator): Promise<void> {
  // WebKit paints no plate and does not know the property.
  if (!(await locator.evaluate(() => CSS.supports('forced-color-adjust', 'none')))) return;

  expect(await style(locator, 'forced-color-adjust')).toBe('none');
  expect(await style(locator, 'color')).not.toBe(await style(locator, 'background-color'));
}

/** The value of a system color in the emulated palette. */
function systemColor(page: Page, name: string): Promise<string> {
  return page.evaluate((color) => {
    const probe = document.body.appendChild(document.createElement('i'));
    probe.style.color = color;
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  }, name);
}

test('checkbox and radio show checked state with a different background', async ({ page }) => {
  await open(page, '/components/checkbox');
  await expectDifferent(
    page.locator('input.kui-checkbox:checked'),
    page.locator('input.kui-checkbox:not(:checked):not(:indeterminate)'),
    'background-color',
    'checkbox checked',
  );
  await expectDifferent(
    page.locator('input.kui-checkbox:indeterminate'),
    page.locator('input.kui-checkbox:not(:checked):not(:indeterminate)'),
    'background-color',
    'checkbox indeterminate',
  );

  await open(page, '/components/radio');
  await expectDifferent(
    page.locator('input.kui-radio:checked'),
    page.locator('input.kui-radio:not(:checked)'),
    'background-color',
    'radio checked',
  );
});

test('switch shows state in the track and the thumb', async ({ page, browserName }) => {
  test.skip(
    browserName === 'webkit',
    'Safari has no forced-colors mode, so the thumb keeps its colour.',
  );
  await open(page, '/components/switch');

  const on = page.locator('input.kui-switch:checked');
  const off = page.locator('input.kui-switch:not(:checked)');

  await expectDifferent(on, off, 'background-color', 'switch track');
  await expectDifferent(on, off, 'background-color', 'switch thumb', '::before');
  expect(await style(on.first(), 'background-color', '::before')).not.toBe(
    await style(on.first(), 'background-color'),
  );
});

test('slider and progress separate the fill from the track', async ({ page }) => {
  await open(page, '/components/slider');
  await expectDifferent(
    page.locator('.kui-slider:not([data-kui-disabled]) .kui-slider-fill'),
    page.locator('.kui-slider:not([data-kui-disabled]) .kui-slider-track'),
    'background-color',
    'slider fill',
  );
  await expectDifferent(
    page.locator('.kui-slider:not([data-kui-disabled]) .kui-slider-thumb'),
    page.locator('.kui-slider:not([data-kui-disabled]) .kui-slider-track'),
    'background-color',
    'slider thumb',
  );

  await open(page, '/components/progress');
  await expectDifferent(
    page.locator('.kui-progress-linear:not([data-kui-indeterminate]) .kui-progress-linear-fill'),
    page.locator('.kui-progress-linear:not([data-kui-indeterminate])'),
    'background-color',
    'progress linear',
  );
  await expectDifferent(
    page.locator('.kui-progress-circular-fill'),
    page.locator('.kui-progress-circular-track'),
    'stroke',
    'progress circular',
  );
});

test('calendar marks the selected day', async ({ page }) => {
  await open(page, '/components/calendar');
  await expectDifferent(
    page.locator('.kui-calendar-day--selected .kui-calendar-day-inner'),
    page.locator(
      '.kui-calendar-day:not(.kui-calendar-day--selected):not(.kui-calendar-day--disabled) .kui-calendar-day-inner',
    ),
    'background-color',
    'calendar selected day',
  );
});

test('tabs and segmented show the selection', async ({ page }) => {
  await open(page, '/components/tabs');

  const indicator = page.locator('.kui-tab-indicator').first();

  expect(await style(indicator, 'background-color'), 'tab indicator').not.toBe(
    await style(page.locator('.kui-tabs').first(), 'background-color'),
  );
  await expectDifferent(
    page.locator('.kui-tabs[data-kui-variant="pill"] .kui-tab[data-kui-selected]'),
    page.locator('.kui-tabs[data-kui-variant="pill"] .kui-tab:not([data-kui-selected])'),
    'background-color',
    'pill tab selected',
  );

  await open(page, '/components/segmented');
  await expectDifferent(
    page.locator('.kui-segmented__thumb'),
    page.locator('.kui-segmented'),
    'background-color',
    'segmented thumb',
  );
});

test('stepper separates done, current and upcoming steps', async ({ page }) => {
  await open(page, '/components/stepper');
  await expectDifferent(
    page.locator('.kui-step[data-kui-state="done"] .kui-step-circle'),
    page.locator('.kui-step[data-kui-state="upcoming"] .kui-step-circle'),
    'background-color',
    'stepper done',
  );
  await expectDifferent(
    page.locator('.kui-step[data-kui-state="current"] .kui-step-circle'),
    page.locator('.kui-step[data-kui-state="upcoming"] .kui-step-circle'),
    'border-color',
    'stepper current',
  );
});

test('lists show the selected and the active entry', async ({ page }) => {
  await open(page, '/components/tree');
  await page.locator('.kui-tree-row[aria-selected="false"]').first().click();
  await expectDifferent(
    page.locator('.kui-tree-row[aria-selected="true"]'),
    page.locator('.kui-tree-row[aria-selected="false"]'),
    'background-color',
    'tree row selected',
  );

  await open(page, '/components/command-palette');
  await page.getByRole('button', { name: 'Open command palette', exact: true }).first().click();
  await expectDifferent(
    page.locator('.kui-command__item--active'),
    page.locator('.kui-command__item:not(.kui-command__item--active)'),
    'background-color',
    'active command',
  );

  await open(page, '/components/select');
  await page.getByRole('main').getByRole('combobox').first().click();
  await page.getByRole('option').first().click();
  await page.getByRole('main').getByRole('combobox').first().click();
  await expectDifferent(
    page.locator('.kui-listbox-option--selected'),
    page.locator('.kui-listbox-option:not(.kui-listbox-option--selected)'),
    'background-color',
    'option selected',
  );
});

test('table, calendar range, carousel and avatar keep their states', async ({ page }) => {
  await open(page, '/components/table');
  const checkbox = page.locator('.kui-table__cb');
  await checkbox.nth(1).check();
  await expectDifferent(
    page.locator('.kui-table__cb:checked'),
    page.locator('.kui-table__cb:not(:checked):not(:indeterminate)'),
    'background-color',
    'table row checked',
  );

  await open(page, '/components/calendar-range');
  await expectDifferent(
    page.locator('.kui-calendar-day--range-middle'),
    page.locator('.kui-calendar-day:not([class*="--range"]):not(.kui-calendar-day--disabled)'),
    'background-color',
    'calendar range',
  );

  await open(page, '/components/carousel');
  await expectDifferent(
    page.locator('.kui-carousel__dot[data-kui-selected]'),
    page.locator('.kui-carousel__dot:not([data-kui-selected])'),
    'background-color',
    'carousel dot',
  );

  await open(page, '/components/avatar');
  await expectDifferent(
    page.locator('.kui-avatar__status[data-kui-status="online"]'),
    page.locator('.kui-avatar__status[data-kui-status="offline"]'),
    'background-color',
    'avatar status',
  );
});

test('text on a highlighted part stays readable', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari has no forced-colors mode.');

  // A forced text gets a Canvas plate behind it, which hides HighlightText.
  const expectReadable = async (part: Locator, label: string): Promise<void> => {
    await expect(part.first(), label).toBeVisible();
    expect(await style(part.first(), 'forced-color-adjust'), label).toBe('none');
    expect(await style(part.first(), 'color'), label).not.toBe(
      await style(part.first(), 'background-color'),
    );
  };

  await open(page, '/components/calendar');
  await expectReadable(
    page.locator('.kui-calendar-day--selected .kui-calendar-day-inner'),
    'selected day',
  );
  const calendar = page.getByRole('group', { name: 'Calendar day template example', exact: true });
  await calendar.getByRole('button', { name: 'May 2026', exact: true }).click();
  await expectReadable(calendar.locator('.kui-calendar-picker-cell--active'), 'selected month');

  await open(page, '/components/time-picker');
  await expectReadable(page.locator('.kui-timepicker-opt--selected'), 'selected time');

  await open(page, '/components/command-palette');
  await page.getByRole('button', { name: 'Open palette with icons', exact: true }).click();
  const command = page.locator('.kui-command__item--active');
  await expectReadable(command, 'active command');
  expect(await style(command.locator('.kui-command__item-icon'), 'color')).toBe(
    await style(command, 'color'),
  );
});

test('the template of a select covers the text of its input', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari has no forced-colors mode.');
  await open(page, '/components/select');
  const group = page.getByRole('group', { name: 'Select single value template', exact: true });

  for (const name of ['Long value', 'Disabled']) {
    const layer = group
      .getByRole('combobox', { name, exact: true })
      .locator('xpath=ancestor::kui-field')
      .locator('.kui-select-value-layer');
    expect(await style(layer, 'background-color'), name).not.toBe('rgba(0, 0, 0, 0)');
    expect(await style(layer, 'opacity'), name).toBe('1');
  }
});

test('every focusable element keeps a visible outline', async ({ page }) => {
  test.setTimeout(240_000);

  const routes = [
    'input',
    'checkbox',
    'radio',
    'switch',
    'slider',
    'segmented',
    'tabs',
    'calendar',
    'breadcrumbs',
    'stepper',
    'chip',
    'pagination',
    'color-input',
    'select',
    'link',
    'button',
  ];

  for (const name of routes) {
    await open(page, `/components/${name}`);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

    const missing = new Set<string>();

    for (let step = 0; step < 40; step += 1) {
      await page.keyboard.press('Tab');

      const problem = await page.evaluate(() => {
        const element = document.activeElement;

        if (!element || element === document.body || !element.closest('main, [role="main"]')) {
          return null;
        }

        const visible = (node: Element): boolean => {
          const computed = getComputedStyle(node);
          return computed.outlineStyle !== 'none' && parseFloat(computed.outlineWidth) > 0;
        };
        const thumb = element.matches('.kui-slider-native')
          ? element.parentElement?.querySelector('.kui-slider-thumb')
          : null;

        const group = element.closest('.kui-input-group, .kui-number-input, .kui-color-input');

        if (
          (thumb && visible(thumb)) ||
          visible(element) ||
          (group && visible(group)) ||
          (element.firstElementChild && visible(element.firstElementChild))
        ) {
          return null;
        }

        return `${element.tagName.toLowerCase()}.${String(element.className).split(' ').slice(0, 2).join('.')}`;
      });

      if (problem) {
        missing.add(problem);
      }
    }

    expect([...missing], `/components/${name} focus outline`).toEqual([]);
  }
});

test('a locked selected table row does not look like one that can be changed', async ({ page }) => {
  await open(page, '/components/table');
  const example = page.getByRole('group', {
    name: 'Table with rows that cannot be selected',
    exact: true,
  });
  const box = (name: string) =>
    example.getByRole('checkbox', { name: `Select ${name}`, exact: true });

  await box('Ava').check();
  await expectDifferent(box('Tomas'), box('Ava'), 'background-color', 'locked and free');
  await expectDifferent(box('Tomas'), box('Liam'), 'background-color', 'locked and not selected');
});

test('pagination marks the current page of buttons and links', async ({ page }) => {
  await open(page, '/components/pagination');

  for (const name of ['Pagination', 'Pages with their own URL']) {
    const nav = page.getByRole('navigation', { name, exact: true });
    await expectDifferent(
      nav.locator('.kui-pagination__page[aria-current="page"]'),
      nav.locator('.kui-pagination__page:not([aria-current])'),
      'background-color',
      name,
    );
    await expectNoTextPlate(nav.locator('.kui-pagination__page[aria-current="page"]'));
  }
});

test('a selected tree row keeps its text readable and its own controls in system colors', async ({
  page,
}) => {
  await open(page, '/components/tree');
  const row = page
    .getByRole('group', { name: 'Tree with own row content', exact: true })
    .getByRole('treeitem', { name: /Documents/ });

  await row.getByText('Documents', { exact: true }).click();
  await expect(row).toHaveAttribute('aria-selected', 'true');
  await expectNoTextPlate(row);
  expect(await style(row.getByRole('button'), 'forced-color-adjust')).not.toBe('none');
});

test('checkbox, radio and switch keep the mark and show that they are locked', async ({
  page,
  browserName,
}) => {
  test.skip(browserName === 'webkit', 'Safari has no forced-colors mode, so `opacity` shows it.');
  for (const name of ['checkbox', 'radio', 'switch']) {
    await open(page, `/components/${name}`);
    const checked = page.locator(`input.kui-${name}:checked`);
    const free = checked.and(page.locator(':enabled:not([readonly])')).first();
    const locked = checked.and(page.locator(':disabled')).first();

    // `currentColor` in a background does not survive the forced palette, so the mark of the
    // checkbox disappeared: it has to be a system color.
    const mark = await systemColor(page, 'HighlightText');
    await expect
      .poll(() => style(free, 'background-color', '::before'), { message: `${name} mark` })
      .toBe(mark);
    await expectDifferent(free, locked, 'background-color', `${name} locked`);
  }
});
