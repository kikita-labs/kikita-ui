import type { TemplateRef } from '@angular/core';
import { ApplicationRef, Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { KuiDefaults } from '../../providers/kui-defaults';
import type { KuiIconGlyph } from '../icon/kui-icon-glyph.type';
import { KuiToast } from './kui-toast';
import type { KuiToastConfig, KuiToastTemplateContext } from './kui-toast.types';

@Component({
  template: `
    <ng-template #content let-toast>
      <b>{{ name() }}</b>
      <button type="button" class="own" (click)="name.set('Clicked'); toast.close()">Close</button>
    </ng-template>
  `,
})
class TemplateHost {
  readonly name = signal('report.pdf');
  readonly content = viewChild.required<TemplateRef<KuiToastTemplateContext>>('content');
}

describe('KuiToast', () => {
  let service: KuiToast | undefined;

  afterEach(() => {
    service?.dismissAll();
    vi.runAllTimers();
    vi.useRealTimers();
  });

  it('dismisses a toast by its reference id', () => {
    vi.useFakeTimers();
    service = TestBed.inject(KuiToast);
    const ref = service.open({ title: 'Persistent notification', persistent: true });
    TestBed.inject(ApplicationRef).tick();

    expect(ref.id).toBeTypeOf('number');
    expect(document.querySelector('.kui-toast')).not.toBeNull();

    service.dismiss(ref.id);
    vi.advanceTimersByTime(200);
    TestBed.inject(ApplicationRef).tick();

    expect(document.querySelector('.kui-toast')).toBeNull();
  });

  it('dismisses all toasts created by the service', () => {
    vi.useFakeTimers();
    service = TestBed.inject(KuiToast);
    service.open({ title: 'First', persistent: true });
    service.open({ title: 'Second', persistent: true });
    TestBed.inject(ApplicationRef).tick();

    service.dismissAll();
    vi.advanceTimersByTime(200);
    TestBed.inject(ApplicationRef).tick();

    expect(document.querySelectorAll('.kui-toast')).toHaveLength(0);
  });

  describe('template', () => {
    function toastElement(): HTMLElement {
      return document.querySelector('.kui-toast') as HTMLElement;
    }

    function openTemplate(): ReturnType<typeof createHost> {
      vi.useFakeTimers();
      service = TestBed.inject(KuiToast);
      return createHost();
    }

    function createHost() {
      const fixture = TestBed.createComponent(TemplateHost);
      TestBed.inject(ApplicationRef).attachView(fixture.componentRef.hostView);
      TestBed.inject(ApplicationRef).tick();
      return fixture;
    }

    it('replaces the message and keeps the title', () => {
      const host = openTemplate();
      service?.open({
        title: 'Saved',
        message: 'Plain text',
        template: host.componentInstance.content(),
        persistent: true,
      });
      TestBed.inject(ApplicationRef).tick();

      expect(toastElement().querySelector('.kui-toast-title')?.textContent).toBe('Saved');
      expect(toastElement().querySelector('.kui-toast-message b')?.textContent).toBe('report.pdf');
      expect(toastElement().textContent).not.toContain('Plain text');
    });

    it('closes the toast through the reference in the context', () => {
      const host = openTemplate();
      const ref = service?.open({
        title: 'Saved',
        template: host.componentInstance.content(),
        persistent: true,
      });
      let closed = false;
      ref?.closed$.subscribe(() => (closed = true));
      TestBed.inject(ApplicationRef).tick();

      toastElement().querySelector<HTMLButtonElement>('.own')?.click();
      vi.advanceTimersByTime(200);

      expect(closed).toBe(true);
    });

    it('keeps the rendered template on an unrelated update and goes back to the message', () => {
      const host = openTemplate();
      const ref = service?.open({
        title: 'Saving',
        message: 'Plain text',
        template: host.componentInstance.content(),
        persistent: true,
      });
      TestBed.inject(ApplicationRef).tick();
      const button = toastElement().querySelector('.own');

      ref?.update({ title: 'Saved' });
      TestBed.inject(ApplicationRef).tick();
      expect(toastElement().querySelector('.kui-toast-title')?.textContent).toBe('Saved');
      expect(toastElement().querySelector('.own')).toBe(button);

      ref?.update({ template: undefined });
      TestBed.inject(ApplicationRef).tick();
      expect(toastElement().querySelector('.own')).toBeNull();
      expect(toastElement().textContent).toContain('Plain text');
    });

    it('outlives the component that declares the template', () => {
      const host = openTemplate();
      const template = host.componentInstance.content();
      service?.open({ title: 'Before', template, persistent: true });
      TestBed.inject(ApplicationRef).tick();

      host.destroy();
      TestBed.inject(ApplicationRef).tick();
      expect(toastElement().querySelector('b')?.textContent).toBe('report.pdf');

      // A handler that navigates away right after `open()` destroys the component before the first render.
      service?.open({ title: 'After', template, persistent: true });
      TestBed.inject(ApplicationRef).tick();
      const buttons = document.querySelectorAll<HTMLButtonElement>('.kui-toast .own');
      expect(buttons).toHaveLength(2);

      buttons[0].click();
      TestBed.inject(ApplicationRef).tick();
      expect(toastElement().querySelector('b')?.textContent).toBe('Clicked');
      vi.advanceTimersByTime(200);
      TestBed.inject(ApplicationRef).tick();
      expect(document.querySelectorAll('.kui-toast')).toHaveLength(1);
    });
  });

  describe('icon', () => {
    const DIAMOND: KuiIconGlyph = { node: [['path', { d: 'M12 2 22 12 12 22 2 12Z' }]] };

    function iconPath(config: Partial<KuiToastConfig>): string | null | undefined {
      vi.useFakeTimers();
      service = TestBed.inject(KuiToast);
      service.open({ title: 'Toast', persistent: true, ...config });
      TestBed.inject(ApplicationRef).tick();
      return document.querySelector('.kui-toast-icon path')?.getAttribute('d');
    }

    it('replaces the icon of the appearance', () => {
      expect(iconPath({ appearance: 'success', icon: DIAMOND })).toBe('M12 2 22 12 12 22 2 12Z');
    });

    it('gives a neutral toast an icon', () => {
      expect(iconPath({ icon: DIAMOND })).toBe('M12 2 22 12 12 22 2 12Z');
    });

    it('stays hidden with `showIcon: false`', () => {
      expect(iconPath({ icon: DIAMOND, showIcon: false })).toBeUndefined();
      expect(document.querySelector('.kui-toast-icon')).toBeNull();
    });
  });

  describe('region defaults', () => {
    function region(): HTMLElement {
      return document.body.querySelector('.kui-toast-region') as HTMLElement;
    }

    it('moves the region when the position default changes at runtime', () => {
      vi.useFakeTimers();
      service = TestBed.inject(KuiToast);
      const defaults = TestBed.inject(KuiDefaults);
      service.open({ title: 'One', persistent: true });
      TestBed.inject(ApplicationRef).tick();
      expect(region().getAttribute('data-position')).toBe('bottom-center');

      defaults.set('toast', { position: 'top-end' });
      TestBed.inject(ApplicationRef).tick();

      expect(region().getAttribute('data-position')).toBe('top-end');
    });

    it('applies a changed maxVisible default to the next toast', () => {
      vi.useFakeTimers();
      service = TestBed.inject(KuiToast);
      const defaults = TestBed.inject(KuiDefaults);
      service.open({ title: 'One', persistent: true });
      defaults.set('toast', { maxVisible: 1 });
      TestBed.inject(ApplicationRef).tick();

      service.open({ title: 'Two', persistent: true });
      TestBed.inject(ApplicationRef).tick();
      vi.advanceTimersByTime(200);
      TestBed.inject(ApplicationRef).tick();

      expect(document.body.querySelectorAll('.kui-toast')).toHaveLength(1);
    });

    it('still shows a toast when maxVisible is 0', () => {
      vi.useFakeTimers();
      service = TestBed.inject(KuiToast);
      TestBed.inject(KuiDefaults).set('toast', { maxVisible: 0 });

      expect(() => service?.open({ title: 'One', persistent: true })).not.toThrow();
      TestBed.inject(ApplicationRef).tick();
      expect(document.body.querySelectorAll('.kui-toast')).toHaveLength(1);
    });

    it('keeps a setPosition call until the position default changes again', () => {
      vi.useFakeTimers();
      service = TestBed.inject(KuiToast);
      const defaults = TestBed.inject(KuiDefaults);
      service.open({ title: 'One', persistent: true });
      service.setPosition('top-start');
      defaults.set('toast', { duration: 1000 });
      TestBed.inject(ApplicationRef).tick();
      expect(region().getAttribute('data-position')).toBe('top-start');

      defaults.set('toast', { position: 'bottom-end' });
      TestBed.inject(ApplicationRef).tick();
      expect(region().getAttribute('data-position')).toBe('bottom-end');
    });
  });
});
