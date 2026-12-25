import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { KuiButton } from '../components/button';
import { KuiIconButton } from '../components/icon-button';
import { KuiLink } from '../components/link';
import { KuiMenuItem } from '../components/menu';

@Component({
  imports: [KuiButton, KuiIconButton, KuiLink, KuiMenuItem],
  template: `
    <a kuiButton href="#a" [disabled]="disabled()" (click)="onClick($event)">Button</a>
    <a kuiIconButton href="#b" aria-label="Icon" [disabled]="disabled()" (click)="onClick($event)">
      x
    </a>
    <a kuiLink href="#c" [disabled]="disabled()" (click)="onClick($event)">Link</a>
    <a kuiMenuItem href="#d" [disabled]="disabled()" (click)="onClick($event)">Item</a>
  `,
})
class DisabledAnchorsHost {
  readonly disabled = signal(true);
  clicks = 0;

  onClick(event: Event): void {
    event.preventDefault();
    this.clicks++;
  }
}

describe('blockKuiClickWhile', () => {
  it('keeps consumer click handlers of disabled anchors from running', () => {
    const fixture = TestBed.createComponent(DisabledAnchorsHost);
    fixture.detectChanges();
    const anchors = [...(fixture.nativeElement as HTMLElement).querySelectorAll('a')];

    for (const anchor of anchors) {
      const event = new MouseEvent('click', { bubbles: true, cancelable: true });
      anchor.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    }
    expect(fixture.componentInstance.clicks).toBe(0);

    fixture.componentInstance.disabled.set(false);
    fixture.detectChanges();
    anchors.forEach((anchor) => anchor.click());
    expect(fixture.componentInstance.clicks).toBe(4);
  });
});
