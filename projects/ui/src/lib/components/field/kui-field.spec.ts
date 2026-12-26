import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required, validate } from '@angular/forms/signals';

import { describe, expect, it } from 'vitest';

import { provideKikitaUi } from '../../root';
import { kuiProvideFieldOptions } from '../../tokens';
import { KuiFileUpload } from '../file-upload';
import { KuiInput } from '../input';
import { KuiRadio } from '../radio';
import { KuiSegment, KuiSegmented } from '../segmented';
import { KuiField } from './kui-field';
import { KuiFieldAction, KuiFieldAffix } from './kui-field-affix';
import { KuiError, KuiHint, KuiLabel } from './kui-field-markers';
import type { KuiFieldOptions } from './kui-field-options.interface';

@Component({
  imports: [KuiField],
  template: `
    <kui-field label="Email" required>
      <input />
    </kui-field>
  `,
})
class StaticRequiredHost {}

@Component({
  imports: [KuiField, KuiInput],
  template: `
    <kui-field label="First field">
      <input kuiInput />
    </kui-field>
    <kui-field label="Second field">
      <input kuiInput />
    </kui-field>
  `,
})
class MultipleGeneratedFieldIdsHost {}

@Component({
  imports: [FormField, KuiField, KuiInput],
  template: `
    <kui-field label="Email">
      <input kuiInput [formField]="profileForm.email" />
    </kui-field>
  `,
})
class SignalFormsRequiredHost {
  readonly model = signal({ email: '' });
  readonly profileForm = form(this.model, (path) => {
    required(path.email, { message: 'Email is required' });
  });
}

@Component({
  imports: [FormField, KuiField, KuiInput],
  template: `
    <kui-field label="Email" [required]="false">
      <input kuiInput [formField]="profileForm.email" />
    </kui-field>
  `,
})
class ExplicitRequiredFalseHost {
  readonly model = signal({ email: '' });
  readonly profileForm = form(this.model, (path) => {
    required(path.email, { message: 'Email is required' });
  });
}

@Component({
  imports: [FormField, KuiField, KuiInput],
  template: `
    <kui-field label="Email" hideErrors>
      <input kuiInput [formField]="profileForm.email" />
    </kui-field>
  `,
})
class HiddenSignalFormsErrorHost {
  readonly model = signal({ email: '' });
  readonly profileForm = form(this.model, (path) => {
    required(path.email, { message: 'Email is required' });
  });
}

@Component({
  imports: [KuiField],
  template: `
    <kui-field label="Email" error="Email is required" hideErrors>
      <input />
    </kui-field>
  `,
})
class HiddenExplicitErrorHost {}

@Component({
  imports: [FormField, KuiField, KuiInput],
  template: `
    <kui-field label="Email">
      <input kuiInput [formField]="profileForm.email" />
    </kui-field>
  `,
})
class ProviderFieldOptionsHost {
  readonly model = signal({ email: '' });
  readonly profileForm = form(this.model, (path) => {
    required(path.email, { message: 'Email is required' });
  });
}

@Component({
  imports: [KuiField],
  template: `
    <kui-field label="Email">
      <input />
    </kui-field>
  `,
})
class RootDefaultFieldHost {}

@Component({
  imports: [KuiError, KuiField, KuiHint, KuiInput, KuiLabel],
  template: `
    <kui-field>
      <label kuiLabel>Email</label>
      <input kuiInput />
      <p kuiHint>Use your work email</p>
      <p kuiError>Email is required</p>
    </kui-field>
  `,
})
class ProjectedFieldContentHost {}

@Component({
  imports: [KuiError, KuiField, KuiHint, KuiInput, KuiLabel],
  template: `
    <kui-field hideErrors>
      <label kuiLabel>Email</label>
      <input kuiInput />
      <p kuiHint>Use your work email</p>
      <p kuiError>Email is required</p>
    </kui-field>
  `,
})
class HiddenProjectedErrorHost {}

@Component({
  imports: [KuiFieldAffix, KuiField, KuiInput],
  template: `
    <kui-field label="Project URL">
      <span kuiFieldAffix>https://</span>
      <input kuiInput />
    </kui-field>
  `,
})
class AffixContentHost {}

@Component({
  imports: [KuiFieldAction, KuiField, KuiInput],
  template: `
    <kui-field label="Search">
      <input kuiInput />
      <button kuiFieldAction type="button" aria-label="Clear"></button>
    </kui-field>
  `,
})
class FieldActionContentHost {}

@Component({
  imports: [KuiField, KuiInput],
  template: `
    <kui-field label="No affixes">
      <input kuiInput />
    </kui-field>
  `,
})
class NoAffixContentHost {}

@Component({
  imports: [FormField, KuiError, KuiField, KuiInput],
  template: `
    <kui-field label="Email" [error]="error()">
      <input kuiInput [formField]="profileForm.email" />
      @if (projected()) {
        <p kuiError>Own text</p>
      }
    </kui-field>
  `,
})
class MessagelessErrorHost {
  readonly error = signal<string | undefined>(undefined);
  readonly projected = signal(false);
  readonly lengthMessage = signal<string | undefined>(undefined);
  readonly model = signal({ email: '' });
  readonly profileForm = form(this.model, (path) => {
    required(path.email);
    validate(path.email, () => {
      const message = this.lengthMessage();
      return message === undefined ? undefined : { kind: 'short', message };
    });
  });
}

function requiredMarker(fixture: ComponentFixture<unknown>): HTMLElement | null {
  return fixture.nativeElement.querySelector('.kui-field__required');
}

function errorMessage(fixture: ComponentFixture<unknown>): HTMLElement | null {
  return fixture.nativeElement.querySelector('.kui-field__error');
}

describe('KuiField', () => {
  it('generates unique control ids and associates each label with its control', async () => {
    await TestBed.configureTestingModule({
      imports: [MultipleGeneratedFieldIdsHost],
    }).compileComponents();
    const fixture = TestBed.createComponent(MultipleGeneratedFieldIdsHost);
    fixture.detectChanges();

    const fields = fixture.nativeElement.querySelectorAll('kui-field') as NodeListOf<HTMLElement>;
    const ids = Array.from(fields, (field) => {
      const label = field.querySelector('label') as HTMLLabelElement;
      const input = field.querySelector('input') as HTMLInputElement;

      expect(label.htmlFor).toBe(input.id);

      return input.id;
    });

    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('shows the required marker when required is set explicitly', async () => {
    await TestBed.configureTestingModule({ imports: [StaticRequiredHost] }).compileComponents();
    const fixture = TestBed.createComponent(StaticRequiredHost);
    fixture.detectChanges();

    expect(requiredMarker(fixture)).not.toBeNull();
  });

  it('inherits the required marker from an Angular Signal Forms required validator', async () => {
    await TestBed.configureTestingModule({
      imports: [SignalFormsRequiredHost],
    }).compileComponents();
    const fixture = TestBed.createComponent(SignalFormsRequiredHost);
    fixture.detectChanges();

    expect(requiredMarker(fixture)).not.toBeNull();
  });

  it('does not show an Angular Signal Forms error before the field is touched', async () => {
    await TestBed.configureTestingModule({
      imports: [SignalFormsRequiredHost],
    }).compileComponents();
    const fixture = TestBed.createComponent(SignalFormsRequiredHost);
    fixture.detectChanges();

    expect(errorMessage(fixture)).toBeNull();
    expect(fixture.nativeElement.querySelector('.kui-field').hasAttribute('data-kui-invalid')).toBe(
      false,
    );
    // Angular Signal Forms' native-control interop auto-wires `input[kuiInput]`'s own `invalid`
    // input straight from the field's raw (untouched-gated) state -- regression coverage for that
    // bypassing kui-field's touched gate and painting the control invalid before any interaction.
    expect(fixture.nativeElement.querySelector('input').hasAttribute('data-kui-invalid')).toBe(
      false,
    );
  });

  it('renders the first Angular Signal Forms error message once the field is touched', async () => {
    await TestBed.configureTestingModule({
      imports: [SignalFormsRequiredHost],
    }).compileComponents();
    const fixture = TestBed.createComponent(SignalFormsRequiredHost);
    fixture.detectChanges();

    fixture.componentInstance.profileForm.email().markAsTouched();
    fixture.detectChanges();

    expect(errorMessage(fixture)?.textContent?.trim()).toBe('Email is required');
  });

  describe('errors without a message', () => {
    const texts = signal<Record<string, string>>({});

    function setup(defaults?: KuiFieldOptions): ComponentFixture<MessagelessErrorHost> {
      texts.set({ required: 'Fill in this field' });
      TestBed.configureTestingModule({
        imports: [MessagelessErrorHost],
        providers: defaults ? [provideKikitaUi({ defaults: { field: defaults } })] : [],
      });
      const fixture = TestBed.createComponent(MessagelessErrorHost);
      fixture.detectChanges();
      return fixture;
    }

    function touch(fixture: ComponentFixture<MessagelessErrorHost>): void {
      fixture.componentInstance.profileForm.email().markAsTouched();
      fixture.detectChanges();
    }

    const errorMessageOption: KuiFieldOptions = { errorMessage: (error) => texts()[error.kind] };

    it('render no text by default', () => {
      const fixture = setup();
      touch(fixture);

      expect(errorMessage(fixture)).toBeNull();
    });

    it('take the text of defaults.field.errorMessage once touched and follow its signals', () => {
      const fixture = setup(errorMessageOption);
      expect(errorMessage(fixture)).toBeNull();

      touch(fixture);
      const error = errorMessage(fixture);
      expect(error?.textContent?.trim()).toBe('Fill in this field');
      expect(fixture.nativeElement.querySelector('input').getAttribute('aria-describedby')).toBe(
        error?.id,
      );

      texts.set({ required: 'Required by policy' });
      fixture.detectChanges();
      expect(errorMessage(fixture)?.textContent?.trim()).toBe('Required by policy');

      texts.set({});
      fixture.detectChanges();
      expect(errorMessage(fixture)).toBeNull();
    });

    it('give way to the message of a later error and to the error input', () => {
      const fixture = setup(errorMessageOption);
      touch(fixture);

      fixture.componentInstance.lengthMessage.set('Too short');
      fixture.detectChanges();
      expect(errorMessage(fixture)?.textContent?.trim()).toBe('Too short');

      fixture.componentInstance.error.set('From the server');
      fixture.detectChanges();
      expect(errorMessage(fixture)?.textContent?.trim()).toBe('From the server');
    });

    it('do not repeat a projected kuiError', () => {
      const fixture = setup(errorMessageOption);
      fixture.componentInstance.projected.set(true);
      touch(fixture);

      const errors = fixture.nativeElement.querySelectorAll('.kui-field__error');
      expect(errors).toHaveLength(1);
      expect(errors[0].textContent.trim()).toBe('Own text');
    });

    it('stay hidden with hideErrors', () => {
      const fixture = setup({ ...errorMessageOption, hideErrors: true });
      touch(fixture);

      expect(errorMessage(fixture)).toBeNull();
    });
  });

  it('can hide automatically rendered Angular Signal Forms error messages', async () => {
    await TestBed.configureTestingModule({
      imports: [HiddenSignalFormsErrorHost],
    }).compileComponents();
    const fixture = TestBed.createComponent(HiddenSignalFormsErrorHost);
    fixture.detectChanges();

    fixture.componentInstance.profileForm.email().markAsTouched();
    fixture.detectChanges();

    expect(errorMessage(fixture)).toBeNull();
    expect(fixture.nativeElement.querySelector('.kui-field').hasAttribute('data-kui-invalid')).toBe(
      true,
    );
  });

  it('can hide explicit error messages while keeping invalid state', async () => {
    await TestBed.configureTestingModule({
      imports: [HiddenExplicitErrorHost],
    }).compileComponents();
    const fixture = TestBed.createComponent(HiddenExplicitErrorHost);
    fixture.detectChanges();

    const field = fixture.nativeElement.querySelector('kui-field') as HTMLElement;

    expect(errorMessage(fixture)).toBeNull();
    expect(field.hasAttribute('data-kui-invalid')).toBe(true);
  });

  it('uses provider defaults for size and hidden automatic errors', async () => {
    await TestBed.configureTestingModule({
      imports: [ProviderFieldOptionsHost],
      providers: [kuiProvideFieldOptions({ size: 'sm', hideErrors: true })],
    }).compileComponents();
    const fixture = TestBed.createComponent(ProviderFieldOptionsHost);
    fixture.detectChanges();

    fixture.componentInstance.profileForm.email().markAsTouched();
    fixture.detectChanges();

    const field = fixture.nativeElement.querySelector('kui-field') as HTMLElement;

    expect(field.getAttribute('data-kui-size')).toBe('sm');
    expect(errorMessage(fixture)).toBeNull();
    expect(field.hasAttribute('data-kui-invalid')).toBe(true);
  });

  it('uses root size defaults when scoped field options omit size', async () => {
    await TestBed.configureTestingModule({
      imports: [RootDefaultFieldHost],
      providers: [provideKikitaUi({ defaults: { size: 'lg' } })],
    }).compileComponents();
    const fixture = TestBed.createComponent(RootDefaultFieldHost);
    fixture.detectChanges();

    const field = fixture.nativeElement.querySelector('kui-field') as HTMLElement;

    expect(field.getAttribute('data-kui-size')).toBe('lg');
  });

  it('lets explicit required false override an Angular Signal Forms required validator', async () => {
    await TestBed.configureTestingModule({
      imports: [ExplicitRequiredFalseHost],
    }).compileComponents();
    const fixture = TestBed.createComponent(ExplicitRequiredFalseHost);
    fixture.detectChanges();

    expect(requiredMarker(fixture)).toBeNull();
  });

  it('wires projected label, hint, and error content', async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectedFieldContentHost],
    }).compileComponents();
    const fixture = TestBed.createComponent(ProjectedFieldContentHost);
    fixture.detectChanges();

    const label = fixture.nativeElement.querySelector('label[kuiLabel]') as HTMLLabelElement;
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const hint = fixture.nativeElement.querySelector('[kuiHint]') as HTMLElement;
    const error = fixture.nativeElement.querySelector('[kuiError]') as HTMLElement;

    expect(label.getAttribute('for')).toBe(input.id);
    expect(input.getAttribute('aria-describedby')).toContain(hint.id);
    expect(input.getAttribute('aria-describedby')).toContain(error.id);
  });

  it('can hide projected error content while keeping invalid state', async () => {
    await TestBed.configureTestingModule({
      imports: [HiddenProjectedErrorHost],
    }).compileComponents();
    const fixture = TestBed.createComponent(HiddenProjectedErrorHost);
    fixture.detectChanges();

    const field = fixture.nativeElement.querySelector('kui-field') as HTMLElement;
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const hint = fixture.nativeElement.querySelector('[kuiHint]') as HTMLElement;

    expect(fixture.nativeElement.querySelector('[kuiError]')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toContain(hint.id);
    expect(input.getAttribute('aria-describedby')).not.toContain('error');
    expect(field.hasAttribute('data-kui-invalid')).toBe(true);
  });

  it('auto-wraps the control slot in input-group chrome when a kuiFieldAffix is projected', async () => {
    await TestBed.configureTestingModule({ imports: [AffixContentHost] }).compileComponents();
    const fixture = TestBed.createComponent(AffixContentHost);
    fixture.detectChanges();

    const control = fixture.nativeElement.querySelector('.kui-field__control') as HTMLElement;

    expect(control.classList.contains('kui-input-group')).toBe(true);
  });

  it('auto-wraps the control slot in input-group chrome when a kuiFieldAction is projected', async () => {
    await TestBed.configureTestingModule({
      imports: [FieldActionContentHost],
    }).compileComponents();
    const fixture = TestBed.createComponent(FieldActionContentHost);
    fixture.detectChanges();

    const control = fixture.nativeElement.querySelector('.kui-field__control') as HTMLElement;

    expect(control.classList.contains('kui-input-group')).toBe(true);
  });

  it('focuses the native control when clicking input-group chrome padding, not just the control itself', async () => {
    await TestBed.configureTestingModule({ imports: [AffixContentHost] }).compileComponents();
    const fixture = TestBed.createComponent(AffixContentHost);
    fixture.detectChanges();

    const control = fixture.nativeElement.querySelector('.kui-field__control') as HTMLElement;
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;

    expect(document.activeElement).not.toBe(input);
    // The control slot itself, not the (shorter) native input or the affix text -- the gap that
    // used to swallow clicks silently instead of focusing the input.
    control.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(document.activeElement).toBe(input);
  });

  it('does not add input-group chrome when no affix content is projected', async () => {
    await TestBed.configureTestingModule({ imports: [NoAffixContentHost] }).compileComponents();
    const fixture = TestBed.createComponent(NoAffixContentHost);
    fixture.detectChanges();

    const control = fixture.nativeElement.querySelector('.kui-field__control') as HTMLElement;

    expect(control.classList.contains('kui-input-group')).toBe(false);
  });

  it('points the label at the real id of the first control and never repeats an id', () => {
    @Component({
      imports: [KuiField, KuiInput, KuiLabel, KuiRadio],
      template: `
        <kui-field label="Name"><input kuiInput id="name" /></kui-field>
        <kui-field>
          <label kuiLabel>City</label>
          <input kuiInput id="city" />
        </kui-field>
        <kui-field label="Plan">
          <input kuiRadio type="radio" name="plan" />
          <input kuiRadio type="radio" name="plan" />
        </kui-field>
      `,
    })
    class IdsHost {}
    const fixture = TestBed.createComponent(IdsHost);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const [name, city, plan] = element.querySelectorAll('label');
    const [first, second] = element.querySelectorAll<HTMLInputElement>('[type="radio"]');

    expect(name.htmlFor).toBe('name');
    expect(city.htmlFor).toBe('city');
    expect(plan.htmlFor).toBe(first.id);
    expect(first.id).not.toBe('');
    expect(second.id).toBe('');
  });

  it('names and describes groups that have no single input', () => {
    @Component({
      imports: [KuiField, KuiFileUpload, KuiLabel, KuiSegment, KuiSegmented],
      template: `
        <kui-field label="View" hint="Pick one" [error]="error()">
          <kui-segmented><button kuiSegment value="a">A</button></kui-segmented>
        </kui-field>
        <kui-field>
          <label kuiLabel>Files</label>
          <kui-file-upload />
        </kui-field>
        <kui-field label="Own">
          <kui-segmented aria-label="Mine"></kui-segmented>
        </kui-field>
      `,
    })
    class GroupsHost {
      readonly error = signal<string | undefined>(undefined);
    }
    const fixture = TestBed.createComponent(GroupsHost);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const textOf = (ids: string | null) =>
      (ids ?? '')
        .split(' ')
        .map((id) => element.querySelector(`[id="${id}"]`)?.textContent?.trim())
        .join('|');
    const [group, own] = element.querySelectorAll('kui-segmented');
    const upload = element.querySelector('kui-file-upload')!;

    expect(element.querySelector('label')?.htmlFor).toBe(group.id);
    expect(textOf(group.getAttribute('aria-labelledby'))).toBe('View');
    expect(textOf(group.getAttribute('aria-describedby'))).toBe('Pick one');
    expect(upload.getAttribute('role')).toBe('group');
    expect(textOf(upload.getAttribute('aria-labelledby'))).toBe('Files');
    expect(own.hasAttribute('aria-labelledby')).toBe(false);

    fixture.componentInstance.error.set('Required');
    fixture.detectChanges();
    expect(textOf(group.getAttribute('aria-describedby'))).toBe('Pick one|Required');
  });
});
