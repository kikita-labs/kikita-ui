import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { KuiStep } from './kui-step';
import { KuiStepIcon } from './kui-step-icon';
import { KuiStepper } from './kui-stepper';

@Component({
  imports: [KuiStepper, KuiStep],
  template: `
    <kui-stepper [(currentIndex)]="current" [linear]="linear()" aria-label="Progress">
      <kui-step label="A" />
      <kui-step label="B" [hasError]="errorB()" />
      <kui-step label="C" />
    </kui-stepper>
  `,
})
class StepperHost {
  readonly current = signal(1);
  readonly linear = signal(true);
  readonly errorB = signal(false);
}

describe('KuiStepper', () => {
  let fixture: ComponentFixture<StepperHost>;
  let host: StepperHost;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [StepperHost] });
    fixture = TestBed.createComponent(StepperHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function steps(): HTMLElement[] {
    return fixture.debugElement.queryAll(By.css('kui-step')).map((de) => de.nativeElement);
  }

  it('renders role=list and role=listitem', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="list"]')).not.toBeNull();
    expect(el.querySelectorAll('[role="listitem"]').length).toBe(3);
  });

  it('derives done/current/upcoming from currentIndex', () => {
    const items = steps();
    expect(items[0].getAttribute('data-kui-state')).toBe('done');
    expect(items[1].getAttribute('data-kui-state')).toBe('current');
    expect(items[2].getAttribute('data-kui-state')).toBe('upcoming');
    expect(items[1].getAttribute('aria-current')).toBe('step');
  });

  it('renders a clickable button on done steps only', () => {
    const items = steps();
    expect(items[0].querySelector('button.kui-step-circle')).not.toBeNull();
    expect(items[1].querySelector('button.kui-step-circle')).toBeNull();
    expect(items[2].querySelector('button.kui-step-circle')).toBeNull();
  });

  it('clicking a done step circle navigates back', () => {
    const button = steps()[0].querySelector('button.kui-step-circle') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();
    expect(host.current()).toBe(0);
  });

  it('does not allow jumping to an upcoming step when linear', () => {
    host.current.set(0);
    fixture.detectChanges();
    expect(steps()[2].querySelector('button.kui-step-circle')).toBeNull();
  });

  it('allows jumping to an upcoming step when not linear', () => {
    host.current.set(0);
    host.linear.set(false);
    fixture.detectChanges();
    const button = steps()[2].querySelector('button.kui-step-circle') as HTMLButtonElement;
    expect(button).not.toBeNull();
    button.click();
    fixture.detectChanges();
    expect(host.current()).toBe(2);
  });

  it('marks a step with hasError as error and disables steps after it', () => {
    host.errorB.set(true);
    fixture.detectChanges();
    const items = steps();
    expect(items[1].getAttribute('data-kui-state')).toBe('error');
    expect(items[2].getAttribute('data-kui-state')).toBe('disabled');
  });
});

@Component({
  imports: [KuiStepper, KuiStep, KuiStepIcon],
  template: `
    <kui-stepper [currentIndex]="current()" [linear]="false" [compact]="compact()">
      @for (label of ['A', 'B', 'C']; track label) {
        <kui-step [label]="label" [hasError]="label === errorLabel()">
          <ng-template kuiStepIcon let-index let-state="state">
            <i class="own">{{ index }}-{{ state }}</i>
          </ng-template>
        </kui-step>
      }
      <kui-step label="D" />
    </kui-stepper>
  `,
})
class StepIconHost {
  readonly current = signal(1);
  readonly compact = signal(false);
  readonly errorLabel = signal('');
}

describe('KuiStepIcon', () => {
  it('replaces the number and keeps the check and the cross', () => {
    TestBed.configureTestingModule({ imports: [StepIconHost] });
    const fixture = TestBed.createComponent(StepIconHost);
    fixture.detectChanges();
    const circles = () => [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.kui-step-circle'),
    ];
    const own = () => circles().map((circle) => circle.querySelector('.own')?.textContent ?? null);

    expect(own()).toEqual([null, '1-current', '2-upcoming', null]);
    expect(circles()[0].querySelector('svg')).not.toBeNull();
    expect(circles()[2].getAttribute('aria-label')).toContain('C');
    expect(circles()[3].textContent?.trim()).toBe('4');

    fixture.componentInstance.errorLabel.set('B');
    fixture.detectChanges();
    expect(own()).toEqual([null, null, '2-disabled', null]);
    expect(circles()[1].querySelector('svg')).not.toBeNull();

    fixture.componentInstance.errorLabel.set('');
    fixture.componentInstance.compact.set(true);
    fixture.detectChanges();
    expect(own()).toEqual([null, null, null, null]);
  });
});
