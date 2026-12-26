import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { KuiDropdown } from '../dropdown';
import { KuiField } from '../field/kui-field';
import { KuiTimePicker } from './kui-time-picker';
import { KuiTimePickerPanel } from './kui-time-picker-panel';

@Component({
  template: `
    <kui-field label="Time">
      <input
        kuiTimePicker
        [(value)]="value"
        [format]="format()"
        [showSeconds]="showSeconds()"
        [hourStep]="hourStep()"
        [minuteStep]="minuteStep()"
        [disabledMinutes]="disabledMinutes()"
        [disabled]="disabled()"
        [readonly]="readonly()"
      />
      <kui-dropdown panelRole="dialog" panelWidth="auto" maxHeight="280px">
        <kui-time-picker-panel />
      </kui-dropdown>
    </kui-field>
  `,
  imports: [KuiField, KuiDropdown, KuiTimePicker, KuiTimePickerPanel],
})
class TestTimePickerHost {
  readonly value = signal<Date | null>(null);
  readonly format = signal<'24h' | '12h'>('24h');
  readonly showSeconds = signal(false);
  readonly hourStep = signal(1);
  readonly minuteStep = signal(1);
  readonly disabledMinutes = signal<((hour: number) => readonly number[]) | undefined>(undefined);
  readonly disabled = signal(false);
  readonly readonly = signal(false);
}

@Component({
  template: `
    <kui-field label="Time">
      <input kuiTimePicker hourStep="3" minuteStep="invalid" secondStep="0" />
      <kui-dropdown panelRole="dialog" panelWidth="auto" maxHeight="280px">
        <kui-time-picker-panel />
      </kui-dropdown>
    </kui-field>
  `,
  imports: [KuiField, KuiDropdown, KuiTimePicker, KuiTimePickerPanel],
})
class StaticStepsTimePickerHost {}

function clickInput(input: HTMLInputElement): void {
  input.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  input.click();
}

describe('KuiTimePicker', () => {
  let fixture: ComponentFixture<TestTimePickerHost>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestTimePickerHost] }).compileComponents();
    fixture = TestBed.createComponent(TestTimePickerHost);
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
    fixture.componentInstance.value.set(new Date(2026, 4, 20, 14, 30));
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
    fixture.componentInstance.value.set(new Date(2026, 4, 20, 14, 30));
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

  it('parses a valid HH:mm time and updates the shared value', () => {
    const input = getInput();
    input.value = '14:32';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const value = fixture.componentInstance.value();
    expect(value?.getHours()).toBe(14);
    expect(value?.getMinutes()).toBe(32);
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('auto-inserts the colon separator as digits are typed', () => {
    const input = getInput();
    input.value = '2214';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(input.value).toBe('22:14');
  });

  it('strips characters that can never be part of a valid value', () => {
    const input = getInput();
    input.value = 'abc2214xyz';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(input.value).toBe('22:14');
  });

  it('marks an incomplete (still-being-typed) time as aria-invalid without clearing the previous value', () => {
    const input = getInput();
    input.value = '14:32';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    // "221" masks to "22:1" -- a single-digit minute doesn't match the parser's `\d{2}` yet.
    input.value = '221';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(input.value).toBe('22:1');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.componentInstance.value()?.getHours()).toBe(14);
  });

  it('sets the value to null when the text is cleared by hand', () => {
    fixture.componentInstance.value.set(new Date(2026, 0, 1, 10, 30));
    fixture.detectChanges();

    const input = getInput();
    input.value = '';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toBeNull();
    expect(input.value).toBe('');
  });

  it('clamps a typed hour/minute to the valid maximum instead of leaving an out-of-range value', () => {
    const input = getInput();
    input.value = '5599';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(input.value).toBe('23:59');
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(fixture.componentInstance.value()?.getHours()).toBe(23);
    expect(fixture.componentInstance.value()?.getMinutes()).toBe(59);
  });

  it('snaps a typed minute to the nearest minuteStep instead of leaving an off-step value', () => {
    fixture.componentInstance.minuteStep.set(15);
    fixture.detectChanges();

    const input = getInput();
    input.value = '1412';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()?.getMinutes()).toBe(15);
    expect(input.value).toBe('14:15');
  });

  it('snaps a typed hour to the nearest hourStep instead of leaving an off-step value', () => {
    fixture.componentInstance.hourStep.set(3);
    fixture.detectChanges();

    const input = getInput();
    input.value = '0859';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()?.getHours()).toBe(9);
    expect(input.value).toBe('09:59');
  });

  /**
   * Regression test: the auto-mask used to require the whole "AM"/"PM" in one match, stripping a
   * lone "P" right back out before the "M" could ever arrive (rebuild-from-scratch reprocesses
   * the *previous, already-stripped* result on every keystroke) -- making it impossible to type
   * the period one character at a time, which is how a real keyboard always types it.
   */
  it('lets AM/PM be typed one character at a time, auto-inserting the leading space', () => {
    fixture.componentInstance.format.set('12h');
    // `parseDisplayTime` defaults an omitted AM/PM suffix from `base`'s own period, and `base`
    // falls back to the real wall-clock `new Date()` when `value` is unset (see
    // `handleInput`/`parseDisplayTime`'s doc) -- pinning `value` to a fixed AM instant up front
    // makes the "digits alone default to AM" assertion below deterministic regardless of what
    // time of day this test actually runs at (found flaky: it failed for real after 12:00 PM).
    fixture.componentInstance.value.set(new Date(2024, 0, 1, 3, 0));
    fixture.detectChanges();

    const input = getInput();
    const typeChar = (existing: string, char: string) => {
      input.value = existing + char;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      return input.value;
    };

    let text = typeChar('', '1');
    text = typeChar(text, '2');
    text = typeChar(text, '3');
    text = typeChar(text, '0');
    // Digits alone are already enough to commit (period defaults from `base`, see
    // parseDisplayTime's doc) -- the field reformats to show that default immediately.
    expect(text).toBe('12:30 AM');

    // Typing "P" appends to the current "12:30 AM" text (a real keyboard would too); the mask
    // still recovers correctly -- it strips the stray "AM" and keeps only the trailing "P".
    text = typeChar(text, 'P');
    expect(text).toBe('12:30 P');

    text = typeChar(text, 'M');
    expect(text).toBe('12:30 PM');
    expect(fixture.componentInstance.value()?.getHours()).toBe(12);
    expect(fixture.componentInstance.value()?.getMinutes()).toBe(30);
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  /**
   * Regression test for the reported bug: typing digits without the AM/PM suffix used to leave
   * `value` completely untouched (parse failed outright), so clicking the AM/PM toggle afterward
   * acted on stale old data -- silently discarding everything just typed. Digits alone must now
   * commit (defaulting the period), so the toggle flips the period on the just-typed value.
   */
  it('typing digits without AM/PM still commits the value, defaulting the period', () => {
    fixture.componentInstance.format.set('12h');
    fixture.componentInstance.value.set(new Date(2026, 0, 1, 14, 15, 0)); // 02:15 PM
    fixture.detectChanges();

    const input = getInput();
    input.value = '1232';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    // Defaults from the previous value's period (PM), not a hardcoded AM -- so it doesn't flip
    // the period out from under the user either.
    expect(fixture.componentInstance.value()?.getHours()).toBe(12);
    expect(fixture.componentInstance.value()?.getMinutes()).toBe(32);
    expect(input.value).toBe('12:32 PM');
  });

  it('reads 00:30 in the 12-hour format as 12:30 AM', () => {
    fixture.componentInstance.format.set('12h');
    fixture.componentInstance.value.set(new Date(2026, 0, 1, 14, 15, 0));
    fixture.detectChanges();

    const input = getInput();
    input.value = '0030';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()?.getHours()).toBe(0);
    expect(fixture.componentInstance.value()?.getMinutes()).toBe(30);
  });

  it('marks a typed time landing on a disabledMinutes slot as aria-invalid, same as out-of-range min/max', () => {
    fixture.componentInstance.disabledMinutes.set(() => [0, 15, 30, 45]);
    fixture.detectChanges();

    const input = getInput();
    input.value = '1400';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()?.getMinutes()).toBe(0);
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('clears the value through the clear button', () => {
    const input = getInput();
    input.value = '14:32';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const clearBtn = host.querySelector<HTMLButtonElement>('.kui-timepicker-clear');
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

  it('pushes the typed value into the unbound sibling panel (auto-wire)', () => {
    const input = getInput();
    input.value = '14:32';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    clickInput(input);
    fixture.detectChanges();

    const cols = document.querySelectorAll<HTMLElement>('.kui-timepicker-col');
    const hourCell = Array.from(cols[0].querySelectorAll<HTMLElement>('.kui-timepicker-opt')).find(
      (o) => o.textContent?.trim() === '14',
    );
    expect(hourCell?.getAttribute('aria-selected')).toBe('true');
  });

  it('clicking a minute cell updates the input without closing the panel', () => {
    const input = getInput();
    input.value = '14:32';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const cols = document.querySelectorAll<HTMLElement>('.kui-timepicker-col');
    const minuteCell = Array.from(
      cols[1].querySelectorAll<HTMLElement>('.kui-timepicker-opt'),
    ).find((o) => o.textContent?.trim() === '45');
    minuteCell?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.value()?.getMinutes()).toBe(45);
    expect(document.querySelector('.kui-dropdown')).toBeTruthy();
    expect(document.querySelector('.kui-dropdown--closing')).toBeNull();
  });

  it('"Done" closes the panel keeping the current selection', () => {
    const input = getInput();
    clickInput(input);
    fixture.detectChanges();

    const doneBtn = Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === 'Done',
    );
    doneBtn?.click();
    fixture.detectChanges();

    expect(document.querySelector('.kui-dropdown--closing')).toBeTruthy();
  });

  it('shows a seconds column only when showSeconds is set', () => {
    clickInput(getInput());
    fixture.detectChanges();
    expect(document.querySelectorAll('.kui-timepicker-col').length).toBe(2);

    document.querySelector<HTMLElement>('.kui-timepicker-chevron')?.click();
    fixture.detectChanges();

    fixture.componentInstance.showSeconds.set(true);
    fixture.detectChanges();
    clickInput(getInput());
    fixture.detectChanges();
    expect(document.querySelectorAll('.kui-timepicker-col').length).toBe(3);
  });
});

describe('KuiTimePicker over midnight', () => {
  it('marks only a time between maxTime and minTime as invalid', () => {
    @Component({
      imports: [KuiTimePicker],
      template: `<input kuiTimePicker [(value)]="value" [minTime]="min" [maxTime]="max" />`,
    })
    class NightHost {
      readonly value = signal<Date | null>(null);
      readonly min = new Date(2026, 0, 1, 22, 0);
      readonly max = new Date(2026, 0, 1, 6, 0);
    }

    TestBed.configureTestingModule({ imports: [NightHost] });
    const fixture = TestBed.createComponent(NightHost);
    const input = () => (fixture.nativeElement as HTMLElement).querySelector('input')!;
    const invalidAt = (hour: number): boolean => {
      fixture.componentInstance.value.set(new Date(2026, 0, 1, hour, 0));
      fixture.detectChanges();
      return input().getAttribute('aria-invalid') === 'true';
    };

    expect([23, 0, 6, 7, 21, 22].map(invalidAt)).toEqual([false, false, false, true, true, false]);
  });
});

describe('KuiTimePicker static step attributes', () => {
  afterEach(() => {
    document.querySelector('.cdk-overlay-container')?.replaceChildren();
  });

  it('coerces static numeric attributes and defaults invalid steps to one', async () => {
    await TestBed.configureTestingModule({
      imports: [StaticStepsTimePickerHost],
    }).compileComponents();
    const fixture = TestBed.createComponent(StaticStepsTimePickerHost);
    fixture.detectChanges();

    const directive = fixture.debugElement
      .query(By.directive(KuiTimePicker))
      .injector.get(KuiTimePicker);

    expect(directive.hourStep()).toBe(3);
    expect(directive.minuteStep()).toBe(1);
    expect(directive.secondStep()).toBe(1);
  });
});
