import { OverlayContainer } from '@angular/cdk/overlay';
import { Component } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { KuiCalendar } from '../calendar/kui-calendar';
import { KuiCombobox } from '../combobox/kui-combobox';
import { KuiDatePicker } from '../date-picker/kui-date-picker';
import { KuiDropdown } from '../dropdown/kui-dropdown';
import { KuiOption } from '../dropdown/kui-option';
import { KuiInput } from '../input/kui-input';
import { KuiSelect } from '../select/kui-select';
import { KuiTimePicker } from '../time-picker/kui-time-picker';
import { KuiTimePickerPanel } from '../time-picker/kui-time-picker-panel';
import { KuiField } from './kui-field';

@Component({
  imports: [
    KuiCalendar,
    KuiCombobox,
    KuiDatePicker,
    KuiDropdown,
    KuiField,
    KuiInput,
    KuiOption,
    KuiSelect,
    KuiTimePicker,
    KuiTimePickerPanel,
  ],
  template: `
    <kui-field id="select">
      <input kuiSelect />
      <kui-dropdown><div kuiOption value="a">A</div></kui-dropdown>
    </kui-field>
    <kui-field id="combobox">
      <input kuiCombobox />
      <kui-dropdown><div kuiOption value="a">A</div></kui-dropdown>
    </kui-field>
    <kui-field id="date">
      <input kuiDatePicker />
      <kui-dropdown panelRole="dialog"><kui-calendar /></kui-dropdown>
    </kui-field>
    <kui-field id="time">
      <input kuiTimePicker />
      <kui-dropdown panelRole="dialog"><kui-time-picker-panel /></kui-dropdown>
    </kui-field>
    <kui-field id="plain">
      <input kuiInput />
      <kui-dropdown><div kuiOption value="a">A</div></kui-dropdown>
    </kui-field>
  `,
})
class ControlsHost {}

const CHEVRON = '[aria-haspopup]:not(input), [class$="-chevron"]';

describe('a press on a control while its dropdown plays the exit animation', () => {
  let fixture: ComponentFixture<ControlsHost>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ControlsHost);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.nativeElement.remove();
    TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
  });

  function find(control: string, selector = 'input'): HTMLElement {
    return fixture.nativeElement.querySelector(`#${control}`).querySelector(selector);
  }

  function press(target: HTMLElement): void {
    target.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    target.focus();
    target.click();
    fixture.detectChanges();
  }

  function type(target: HTMLElement, key: string): void {
    target.focus();
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  /** One entry per panel in the page: `true` while it is on its way out. */
  function closing(): boolean[] {
    return Array.from(document.querySelectorAll('.kui-dropdown'), (panel) =>
      panel.classList.contains('kui-dropdown--closing'),
    );
  }

  it.each(['select', 'combobox', 'date', 'time', 'plain'])('opens %s again', (control) => {
    const input = find(control);
    press(input);
    expect(closing()).toEqual([false]);
    press(input);
    expect(closing()).toEqual([true]);
    press(input);
    expect(closing()).toEqual([false]);
    press(input);
    expect(closing()).toEqual([true]);
  });

  it.each(['select', 'combobox', 'date', 'time'])('opens %s again from its chevron', (control) => {
    const chevron = find(control, CHEVRON);
    press(chevron);
    press(chevron);
    expect(closing()).toEqual([true]);
    press(chevron);
    expect(closing()).toEqual([false]);
  });

  it.each([
    ['select', 'Enter'],
    ['select', ' '],
    ['select', 'ArrowDown'],
    ['select', 'ArrowUp'],
    ['combobox', 'ArrowDown'],
    ['combobox', 'ArrowUp'],
    ['date', 'Enter'],
    ['date', 'ArrowDown'],
    ['time', 'Enter'],
    ['time', 'ArrowDown'],
    ['plain', 'Enter'],
    ['plain', 'ArrowDown'],
  ])('opens %s again with the key "%s"', (control, key) => {
    const input = find(control);
    type(input, key);
    expect(closing()).toEqual([false]);
    type(input, 'Escape');
    expect(closing()).toEqual([true]);
    type(input, key);
    expect(closing()).toEqual([false]);
  });

  it.each(['date', 'time'])('closes %s with a second Enter', (control) => {
    const input = find(control);
    type(input, 'Enter');
    type(input, 'Enter');
    expect(closing()).toEqual([true]);
  });
});
