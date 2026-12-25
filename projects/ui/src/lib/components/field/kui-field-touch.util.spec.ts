import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';

import { KuiCombobox } from '../combobox';
import { KuiDatePicker } from '../date-picker';
import { KuiDropdown } from '../dropdown';
import { KuiSelect } from '../select';
import { KuiTimePicker } from '../time-picker';
import { KuiField } from './kui-field';

@Component({
  imports: [FormField, KuiCombobox, KuiDatePicker, KuiDropdown, KuiField, KuiSelect, KuiTimePicker],
  template: `
    <kui-field label="Combobox">
      <input kuiCombobox [formField]="controls.combobox" />
      <kui-dropdown />
    </kui-field>
    <kui-field label="Select">
      <input kuiSelect [formField]="controls.select" />
      <kui-dropdown />
    </kui-field>
    <kui-field label="Date">
      <input kuiDatePicker [formField]="controls.date" />
      <kui-dropdown />
    </kui-field>
    <kui-field label="Time">
      <input kuiTimePicker [formField]="controls.time" />
      <kui-dropdown />
    </kui-field>
  `,
})
class TouchHost {
  readonly model = signal({
    combobox: null as string | null,
    select: null as string | null,
    date: null as Date | null,
    time: null as Date | null,
  });
  readonly controls = form(this.model, (path) => {
    required(path.combobox);
    required(path.select);
    required(path.date);
    required(path.time);
  });
}

describe('emitKuiFieldTouch', () => {
  it.each(['combobox', 'select', 'date', 'time'] as const)(
    'marks a required %s as touched when focus leaves the closed control',
    (name) => {
      const fixture = TestBed.createComponent(TouchHost);
      document.body.append(fixture.nativeElement);
      fixture.detectChanges();
      const index = ['combobox', 'select', 'date', 'time'].indexOf(name);
      const field = (fixture.nativeElement as HTMLElement).querySelectorAll('kui-field')[index];
      const input = field.querySelector('input')!;
      const button = field.querySelector('button')!;
      const state = fixture.componentInstance.controls[name]();

      input.focus();
      button.focus();
      expect(state.touched()).toBe(false);

      button.blur();
      fixture.detectChanges();
      expect(state.touched()).toBe(true);
      expect(input.getAttribute('aria-invalid')).toBe('true');
      fixture.nativeElement.remove();
    },
  );
});
