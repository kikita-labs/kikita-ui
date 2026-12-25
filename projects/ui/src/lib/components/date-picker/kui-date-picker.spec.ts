import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { form, FormField } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { provideKuiLocale } from '../../i18n/provide-kui-i18n';
import { KuiCalendar } from '../calendar/kui-calendar';
import { KuiDropdown } from '../dropdown';
import { KuiField } from '../field/kui-field';
import { KuiDatePicker } from './kui-date-picker';

@Component({
  template: `
    <kui-field label="Meeting date">
      <input
        kuiDatePicker
        [(value)]="value"
        [minDate]="minDate()"
        [maxDate]="maxDate()"
        [disabled]="disabled()"
        [readonly]="readonly()"
      />
      <kui-dropdown panelRole="dialog" panelWidth="auto" maxHeight="420px">
        <kui-calendar flat />
      </kui-dropdown>
    </kui-field>
  `,
  imports: [KuiField, KuiDropdown, KuiDatePicker, KuiCalendar],
})
class TestDatePickerHost {
  readonly value = signal<Date | null>(null);
  readonly minDate = signal<Date | undefined>(undefined);
  readonly maxDate = signal<Date | undefined>(undefined);
  readonly disabled = signal(false);
  readonly readonly = signal(false);
}

/**
 * Legacy pairing where the calendar's `value`/`viewDate` are still bound manually to the same
 * signals as the input -- must keep working unchanged alongside the new auto-wire effects.
 */
@Component({
  template: `
    <kui-field label="Meeting date">
      <input kuiDatePicker [(value)]="value" [(viewDate)]="viewDate" />
      <kui-dropdown panelRole="dialog" panelWidth="auto" maxHeight="420px">
        <kui-calendar flat [(value)]="value" [(viewDate)]="viewDate" />
      </kui-dropdown>
    </kui-field>
  `,
  imports: [KuiField, KuiDropdown, KuiDatePicker, KuiCalendar],
})
class TestDatePickerManualBindingHost {
  readonly value = signal<Date | null>(null);
  readonly viewDate = signal<Date>(new Date());
}

function clickInput(input: HTMLInputElement): void {
  input.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  input.click();
}

describe('KuiDatePicker', () => {
  let fixture: ComponentFixture<TestDatePickerHost>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestDatePickerHost],
      providers: [provideKuiLocale('ru-RU')],
    }).compileComponents();
    fixture = TestBed.createComponent(TestDatePickerHost);
    host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  afterEach(() => {
    document.querySelector('.cdk-overlay-container')?.replaceChildren();
  });

  function getInput(): HTMLInputElement {
    return host.querySelector('input') as HTMLInputElement;
  }

  it('keeps text typed before the cleared value is rendered', () => {
    const input = host.querySelector('input') as HTMLInputElement;
    fixture.componentInstance.value.set(new Date(2026, 4, 20));
    fixture.detectChanges();

    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.value = '1';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toBeNull();
    expect(input.value).toBe('1');
  });

  it('replaces unreadable text when the value changes from outside', () => {
    const input = host.querySelector('input') as HTMLInputElement;
    fixture.componentInstance.value.set(new Date(2026, 4, 20));
    fixture.detectChanges();

    input.value = '1';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(input.value).toBe('1');

    fixture.componentInstance.value.set(null);
    fixture.detectChanges();
    expect(input.value).toBe('');
  });

  it('opens the popover with a role of dialog, not listbox', () => {
    clickInput(getInput());
    fixture.detectChanges();

    const panel = document.querySelector('.kui-dropdown');
    expect(panel).toBeTruthy();
    expect(panel?.getAttribute('role')).toBe('dialog');
  });

  it('parses a valid dd.MM.yyyy date and updates the shared value', () => {
    const input = getInput();
    input.value = '17.07.2026';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const value = fixture.componentInstance.value();
    expect(value?.getFullYear()).toBe(2026);
    expect(value?.getMonth()).toBe(6);
    expect(value?.getDate()).toBe(17);
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('preserves four-digit years below 0100 when parsing and formatting', () => {
    const input = getInput();
    input.value = '01.01.0001';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()?.getFullYear()).toBe(1);
    expect(input.value).toBe('01.01.0001');
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('validates leap days against the full four-digit year', () => {
    const input = getInput();
    input.value = '29.02.0000';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()?.getFullYear()).toBe(0);
    expect(input.getAttribute('aria-invalid')).toBeNull();

    input.value = '29.02.0001';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.componentInstance.value()?.getFullYear()).toBe(0);
  });

  it('uses inclusive local-day bounds even when min and max include times', () => {
    fixture.componentInstance.minDate.set(new Date(2026, 6, 17, 15));
    fixture.componentInstance.maxDate.set(new Date(2026, 6, 17, 8));
    fixture.detectChanges();

    const input = getInput();
    input.value = '17.07.2026';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('defaults the linked calendar view model to the first day of the current month', () => {
    const directive = fixture.debugElement
      .query(By.directive(KuiDatePicker))
      .injector.get(KuiDatePicker);
    const viewDate = directive.viewDate();

    expect(viewDate.getDate()).toBe(1);
    expect(viewDate.getHours()).toBe(0);
    expect(viewDate.getMinutes()).toBe(0);
    expect(viewDate.getSeconds()).toBe(0);
    expect(viewDate.getMilliseconds()).toBe(0);
  });

  it('marks an invalid date as aria-invalid without clearing the previous value', () => {
    const input = getInput();
    input.value = '17.07.2026';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    input.value = '32.13.2026';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.componentInstance.value()?.getDate()).toBe(17);
  });

  it('sets the value to null when the text is cleared by hand', () => {
    fixture.componentInstance.value.set(new Date(2026, 6, 17));
    fixture.detectChanges();

    const input = getInput();
    input.value = '';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toBeNull();
    expect(input.value).toBe('');
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('reports unreadable text to Signal Forms and keeps the text on screen', async () => {
    @Component({
      template: `<input kuiDatePicker [formField]="form.date" />`,
      imports: [FormField, KuiDatePicker],
    })
    class FormHost {
      readonly form = form(signal<{ date: Date | null }>({ date: new Date(2026, 6, 17) }));
    }

    const formFixture = TestBed.createComponent(FormHost);
    await formFixture.whenStable();
    const field = formFixture.componentInstance.form;
    const input = formFixture.nativeElement.querySelector('input') as HTMLInputElement;

    input.value = '45.99.2026';
    input.dispatchEvent(new Event('input'));
    await formFixture.whenStable();

    expect(field().valid()).toBe(false);
    expect(field.date().errors()[0]?.kind).toBe('kuiDate');
    expect(input.value).toBe('45.99.2026');

    input.value = '18.07.2026';
    input.dispatchEvent(new Event('input'));
    await formFixture.whenStable();

    expect(field().valid()).toBe(true);
    expect(field.date().value()?.getDate()).toBe(18);
  });

  it('opens the calendar on the month of a value set from outside', () => {
    fixture.componentInstance.value.set(new Date(2020, 4, 15));
    fixture.detectChanges();
    clickInput(getInput());
    fixture.detectChanges();

    expect(document.querySelector('.kui-dropdown .kui-calendar-title')?.textContent).toContain(
      '2020',
    );
  });

  it('marks a date before minDate as invalid', () => {
    fixture.componentInstance.minDate.set(new Date(2026, 6, 20));
    fixture.detectChanges();

    const input = getInput();
    input.value = '17.07.2026';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('auto-wires minDate into the linked calendar without a manual [minDate] binding', () => {
    const now = new Date();
    fixture.componentInstance.minDate.set(new Date(now.getFullYear(), now.getMonth(), 16));
    fixture.detectChanges();

    clickInput(getInput());
    fixture.detectChanges();

    const buttons = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '.kui-calendar-day:not(.kui-calendar-day--muted)',
      ),
    );
    const cell = buttons.find((b) => b.textContent?.trim() === '15');
    expect(cell?.getAttribute('aria-disabled')).toBe('true');
  });

  it('selecting a day in the linked calendar formats it back into the input', () => {
    clickInput(getInput());
    fixture.detectChanges();

    const dayButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '.kui-calendar-day:not(.kui-calendar-day--muted)',
      ),
    );
    const today = new Date();
    const cell = dayButtons.find((b) => b.textContent?.trim() === String(today.getDate()));
    cell?.click();
    fixture.detectChanges();

    const input = getInput();
    expect(input.value).toMatch(/^\d{2}\.\d{2}\.\d{4}$/);
    expect(fixture.componentInstance.value()).not.toBeNull();
  });

  it('clears the value through the clear button', () => {
    const input = getInput();
    input.value = '17.07.2026';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const clearBtn = host.querySelector<HTMLButtonElement>('.kui-date-picker-clear');
    clearBtn?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toBeNull();
    expect(input.value).toBe('');
  });

  it('does not open the popover when disabled or readonly', () => {
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    clickInput(getInput());
    fixture.detectChanges();
    expect(document.querySelector('.kui-dropdown')).toBeNull();

    fixture.componentInstance.disabled.set(false);
    fixture.componentInstance.readonly.set(true);
    fixture.detectChanges();

    clickInput(getInput());
    fixture.detectChanges();
    expect(document.querySelector('.kui-dropdown')).toBeNull();
  });

  it('Escape starts closing the popover and keeps focus in the field', () => {
    const input = getInput();
    clickInput(input);
    fixture.detectChanges();
    expect(document.querySelector('.kui-dropdown')).toBeTruthy();

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(document.querySelector('.kui-dropdown--closing')).toBeTruthy();
    expect(document.activeElement).toBe(input);
  });

  it('pushes the typed value into the unbound sibling calendar (auto-wire)', () => {
    const input = getInput();
    input.value = '17.07.2026';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    clickInput(input);
    fixture.detectChanges();

    const selected = document.querySelector('.kui-calendar-day--selected');
    expect(selected?.textContent?.trim()).toBe('17');
  });
});

describe('KuiDatePicker with a manually-bound calendar (legacy pairing)', () => {
  let fixture: ComponentFixture<TestDatePickerManualBindingHost>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestDatePickerManualBindingHost],
      providers: [provideKuiLocale('ru-RU')],
    }).compileComponents();
    fixture = TestBed.createComponent(TestDatePickerManualBindingHost);
    host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  afterEach(() => {
    document.querySelector('.cdk-overlay-container')?.replaceChildren();
  });

  function getInput(): HTMLInputElement {
    return host.querySelector('input') as HTMLInputElement;
  }

  it('keeps a manually-bound calendar in sync without looping or dropping the binding', () => {
    const input = getInput();
    input.value = '17.07.2026';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()?.getDate()).toBe(17);

    clickInput(input);
    fixture.detectChanges();

    const selected = document.querySelector('.kui-calendar-day--selected');
    expect(selected?.textContent?.trim()).toBe('17');

    const dayButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '.kui-calendar-day:not(.kui-calendar-day--muted)',
      ),
    );
    const cell = dayButtons.find((b) => b.textContent?.trim() === '20');
    cell?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.value()?.getDate()).toBe(20);
    expect(getInput().value).toMatch(/^20\./);
  });

  describe('with bounds and disabled days on the paired calendar', () => {
    @Component({
      template: `
        <kui-field label="Meeting date">
          <input kuiDatePicker [(value)]="value" [viewDate]="viewDate" [minDate]="pickerMin()" />
          <kui-dropdown panelRole="dialog" panelWidth="auto">
            <kui-calendar flat [minDate]="calendarMin" [disabledDates]="disabledDates" />
          </kui-dropdown>
        </kui-field>
      `,
      imports: [KuiField, KuiDropdown, KuiDatePicker, KuiCalendar],
    })
    class CalendarBoundsHost {
      readonly value = signal<Date | null>(new Date(2026, 6, 17));
      readonly viewDate = new Date(2026, 6, 1);
      readonly pickerMin = signal<Date | undefined>(undefined);
      readonly calendarMin = new Date(2026, 6, 10);
      readonly disabledDates = (date: Date) => date.getDate() === 20;
    }

    function isDayDisabled(day: string): boolean {
      const cell = Array.from(
        document.querySelectorAll('.kui-dropdown .kui-calendar-day:not(.kui-calendar-day--muted)'),
      ).find((item) => item.textContent?.trim() === day);

      return cell?.classList.contains('kui-calendar-day--disabled') ?? false;
    }

    it('keeps the minDate of the calendar while the picker has none', async () => {
      const boundsFixture = TestBed.createComponent(CalendarBoundsHost);
      await boundsFixture.whenStable();
      clickInput(boundsFixture.nativeElement.querySelector('input'));
      await boundsFixture.whenStable();

      expect(isDayDisabled('9')).toBe(true);
      expect(isDayDisabled('11')).toBe(false);

      boundsFixture.componentInstance.pickerMin.set(new Date(2026, 6, 12));
      await boundsFixture.whenStable();
      expect(isDayDisabled('11')).toBe(true);
    });

    it('marks a date that the calendar disables as invalid', async () => {
      const boundsFixture = TestBed.createComponent(CalendarBoundsHost);
      await boundsFixture.whenStable();
      const input: HTMLInputElement = boundsFixture.nativeElement.querySelector('input');

      input.value = '20.07.2026';
      input.dispatchEvent(new Event('input'));
      await boundsFixture.whenStable();
      expect(input.getAttribute('aria-invalid')).toBe('true');

      input.value = '21.07.2026';
      input.dispatchEvent(new Event('input'));
      await boundsFixture.whenStable();
      expect(input.getAttribute('aria-invalid')).toBeNull();
    });
  });
});
