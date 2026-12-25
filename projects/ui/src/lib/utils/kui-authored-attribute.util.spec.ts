import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { KuiButton } from '../components/button';
import { KuiField } from '../components/field';
import { KuiInput } from '../components/input';
import { KuiTooltip } from '../components/tooltip';

@Component({
  imports: [KuiButton, KuiField, KuiInput, KuiTooltip],
  template: `
    <input kuiInput aria-describedby="help" />
    <kui-field label="Name" hint="Hint">
      <input kuiInput aria-describedby="help" [kuiTooltip]="'Tip'" />
    </kui-field>
    <button kuiButton tabindex="-1" [disabled]="disabled()">Skip</button>
  `,
})
class AuthoredHost {
  readonly disabled = signal(false);
}

describe('attributes written in the template', () => {
  it('survive the host bindings of the library directives', () => {
    const fixture = TestBed.createComponent(AuthoredHost);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const [plain, inField] = element.querySelectorAll('input');
    const describedBy = () => inField.getAttribute('aria-describedby')?.split(' ') ?? [];
    const button = element.querySelector('button')!;

    expect(plain.getAttribute('aria-describedby')).toBe('help');
    expect(describedBy()).toEqual(['help', expect.stringMatching(/-hint$/)]);

    // jsdom has no :focus-visible, so the tooltip opens the way a mouse opens it.
    inField.dispatchEvent(Object.assign(new Event('pointerenter'), { pointerType: 'mouse' }));
    fixture.detectChanges();
    expect(describedBy()).toHaveLength(3);
    expect(describedBy()[2]).toContain('kui-tooltip');

    inField.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    fixture.detectChanges();
    expect(describedBy()).toHaveLength(2);

    expect(button.getAttribute('tabindex')).toBe('-1');
    fixture.destroy();
  });
});
