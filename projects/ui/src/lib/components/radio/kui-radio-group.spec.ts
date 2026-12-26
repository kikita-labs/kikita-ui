import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';

import { KuiField } from '../field';
import { KuiRadio } from './kui-radio';
import { KuiRadioGroup } from './kui-radio-group';

@Component({
  imports: [KuiField, KuiRadio, KuiRadioGroup],
  template: `
    <kui-field label="Plan" hint="Choose one" [error]="error()" required>
      <div kuiRadioGroup>
        <label><input kuiRadio type="radio" name="plan" value="starter" /> Starter</label>
        <label>
          <input kuiRadio type="radio" name="plan" value="pro" aria-describedby="price" /> Pro
        </label>
      </div>
    </kui-field>
  `,
})
class FieldHost {
  readonly error = signal<string | undefined>(undefined);
}

@Component({
  imports: [FormField, KuiField, KuiRadio, KuiRadioGroup],
  template: `
    <kui-field label="Plan">
      <div kuiRadioGroup>
        <input kuiRadio type="radio" value="starter" [formField]="form.plan" />
        <input kuiRadio type="radio" value="pro" [formField]="form.plan" />
      </div>
    </kui-field>
  `,
})
class FormHost {
  readonly model = signal({ plan: '' });
  readonly form = form(this.model, (path) => required(path.plan, { message: 'Choose a plan' }));
}

@Component({
  imports: [FormField, KuiField, KuiRadio, KuiRadioGroup],
  template: `
    <kui-field label="Plan">
      <div kuiRadioGroup>
        @for (plan of plans(); track plan) {
          <input kuiRadio type="radio" [value]="plan" [formField]="form.plan" />
        }
      </div>
    </kui-field>
  `,
})
class LoopHost {
  readonly plans = signal(['starter', 'pro']);
  readonly model = signal({ plan: '' });
  readonly form = form(this.model, (path) => required(path.plan, { message: 'Choose a plan' }));
}

@Component({
  imports: [KuiRadio, KuiRadioGroup],
  template: `
    <div kuiRadioGroup aria-label="Plan" aria-required="true">
      <input kuiRadio type="radio" name="plan" />
    </div>
  `,
})
class StandaloneHost {}

function createFixture<T>(component: new () => T): ComponentFixture<T> {
  TestBed.configureTestingModule({ imports: [component] });
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  return fixture;
}

describe('KuiRadioGroup', () => {
  const group = (fixture: ComponentFixture<unknown>): HTMLElement =>
    fixture.nativeElement.querySelector('[role="radiogroup"]');
  const radios = (fixture: ComponentFixture<unknown>): HTMLInputElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('input'));

  it('takes the name, the description and the state of the field', () => {
    const fixture = createFixture(FieldHost);
    const element = fixture.nativeElement as HTMLElement;
    const label = element.querySelector<HTMLLabelElement>('.kui-field__label')!;
    const hint = element.querySelector('.kui-field__hint')!;

    expect(group(fixture).getAttribute('aria-labelledby')).toBe(label.id);
    expect(group(fixture).getAttribute('aria-describedby')).toBe(hint.id);
    expect(group(fixture).getAttribute('aria-required')).toBe('true');
    expect(group(fixture).hasAttribute('aria-invalid')).toBe(false);
    expect(label.htmlFor).toBe(group(fixture).id);

    fixture.componentInstance.error.set('Required');
    fixture.detectChanges();
    const error = element.querySelector('.kui-field__error')!;
    expect(group(fixture).getAttribute('aria-describedby')).toBe(`${hint.id} ${error.id}`);
    expect(group(fixture).getAttribute('aria-invalid')).toBe('true');
  });

  it('keeps the field description off the radios inside', () => {
    const fixture = createFixture(FieldHost);

    expect(radios(fixture).map((radio) => radio.getAttribute('aria-describedby'))).toEqual([
      null,
      'price',
    ]);
    expect(radios(fixture).some((radio) => radio.id)).toBe(false);
  });

  it('works with Signal Forms on the radios', () => {
    const fixture = createFixture(FormHost);

    expect(group(fixture).getAttribute('aria-required')).toBe('true');
    expect(group(fixture).hasAttribute('aria-invalid')).toBe(false);

    fixture.componentInstance.form.plan().markAsTouched();
    fixture.detectChanges();
    expect(group(fixture).getAttribute('aria-invalid')).toBe('true');

    radios(fixture)[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.model().plan).toBe('pro');
    expect(group(fixture).hasAttribute('aria-invalid')).toBe(false);
  });

  it('keeps the attributes written on it outside a field', () => {
    const element = group(createFixture(StandaloneHost));

    expect(element.getAttribute('aria-label')).toBe('Plan');
    expect(element.getAttribute('aria-required')).toBe('true');
    expect(element.hasAttribute('id')).toBe(false);
  });

  it('reads the form state of radios rendered by a loop', () => {
    const fixture = createFixture(LoopHost);
    const element = fixture.nativeElement as HTMLElement;

    expect(group(fixture).getAttribute('aria-required')).toBe('true');

    fixture.componentInstance.form.plan().markAsTouched();
    fixture.detectChanges();

    expect(group(fixture).getAttribute('aria-invalid')).toBe('true');
    expect(group(fixture).getAttribute('aria-describedby')).toBe(
      element.querySelector('.kui-field__error')!.id,
    );
  });

  it('reads the form state of radios that appear later', () => {
    TestBed.configureTestingModule({ imports: [LoopHost] });
    const fixture = TestBed.createComponent(LoopHost);
    fixture.componentInstance.plans.set([]);
    fixture.detectChanges();
    expect(group(fixture).hasAttribute('aria-required')).toBe(false);

    fixture.componentInstance.plans.set(['starter', 'pro']);
    fixture.detectChanges();

    expect(group(fixture).getAttribute('aria-required')).toBe('true');
  });
});
