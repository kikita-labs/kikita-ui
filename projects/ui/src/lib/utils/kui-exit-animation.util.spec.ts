import { Component, ElementRef, inject, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { finishKuiExit } from './kui-exit-animation.util';

@Component({ template: '' })
class ExitHost {
  readonly isClosing = signal(false);
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  finished = 0;

  constructor() {
    finishKuiExit({
      isClosing: this.isClosing,
      element: () => this.element,
      finish: () => {
        this.finished++;
        this.isClosing.set(false);
      },
    });
  }
}

describe('finishKuiExit', () => {
  function close(animations?: { finished: Promise<unknown> }[]): ComponentFixture<ExitHost> {
    const fixture = TestBed.createComponent(ExitHost);
    if (animations) {
      fixture.componentInstance.element.getAnimations = () =>
        animations as unknown as CSSAnimation[];
    }
    fixture.componentInstance.isClosing.set(true);
    fixture.detectChanges();

    return fixture;
  }

  afterEach(() => vi.useRealTimers());

  it('finishes at once when no animation runs', () => {
    expect(close([]).componentInstance.finished).toBe(1);
  });

  it('waits for the running animation, also when it is cancelled', async () => {
    let cancel!: () => void;
    const finished = new Promise((_, reject) => (cancel = () => reject(new Error('cancelled'))));
    const fixture = close([{ finished }]);
    expect(fixture.componentInstance.finished).toBe(0);

    cancel();
    await vi.waitFor(() => expect(fixture.componentInstance.finished).toBe(1));
  });

  it('gives up after a second where animations cannot be read', () => {
    vi.useFakeTimers();
    const fixture = close();
    expect(fixture.componentInstance.finished).toBe(0);

    vi.advanceTimersByTime(1000);
    expect(fixture.componentInstance.finished).toBe(1);
  });

  it('ignores the animation that ends because the surface was opened again', async () => {
    let cancel!: () => void;
    const finished = new Promise((_, reject) => (cancel = () => reject(new Error('cancelled'))));
    const fixture = close([{ finished }]);

    // Removing the element cancels its animation before the effect sees the new state.
    fixture.componentInstance.isClosing.set(false);
    cancel();
    await new Promise((resolve) => setTimeout(resolve));
    expect(fixture.componentInstance.finished).toBe(0);
  });

  it('does not finish a surface that was opened again', () => {
    vi.useFakeTimers();
    const fixture = close();
    fixture.componentInstance.isClosing.set(false);
    fixture.detectChanges();

    vi.advanceTimersByTime(1000);
    expect(fixture.componentInstance.finished).toBe(0);
  });
});
