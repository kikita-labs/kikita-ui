import { OverlayContainer } from '@angular/cdk/overlay';
import { ApplicationRef, ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Subject, throwError } from 'rxjs';

import type { Observable } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { kuiConfirm } from './kui-confirm';
import type { KuiConfirmConfig } from './kui-confirm.types';
import type { KuiDialogRef } from './kui-dialog-ref';

describe('kuiConfirm', () => {
  const handleError = vi.fn();
  const results: (boolean | undefined)[] = [];

  beforeEach(() => {
    handleError.mockClear();
    results.length = 0;
    TestBed.configureTestingModule({
      providers: [{ provide: ErrorHandler, useValue: { handleError } }],
    });
  });

  afterEach(() => TestBed.inject(OverlayContainer).ngOnDestroy());

  function open(onConfirm?: KuiConfirmConfig['onConfirm']): KuiDialogRef<boolean> {
    const ref = TestBed.runInInjectionContext(() => kuiConfirm())({ title: 'Delete?', onConfirm });
    ref.subscribe((result) => results.push(result));
    TestBed.inject(ApplicationRef).tick();

    return ref;
  }

  function buttons(): HTMLButtonElement[] {
    return [...document.querySelectorAll<HTMLButtonElement>('.kui-dialog-footer button')];
  }

  /** Lets promises settle, renders, and ends the exit animation. */
  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.inject(ApplicationRef).tick();
    document
      .querySelector('.kui-dialog-backdrop--closing')
      ?.dispatchEvent(new Event('animationend'));
  }

  function press(): void {
    const confirm = buttons()[1];
    confirm.focus();
    confirm.click();
    TestBed.inject(ApplicationRef).tick();
  }

  it('closes at once without onConfirm', async () => {
    open();
    press();
    await settle();

    expect(results).toEqual([true]);
  });

  it('stays open and busy until the observable completes', async () => {
    const work = new Subject<string>();
    const onConfirm = vi.fn(() => work);
    open(onConfirm);
    press();

    const [cancel, confirm] = buttons();
    expect(confirm.getAttribute('aria-busy')).toBe('true');
    expect(cancel.disabled).toBe(true);
    expect(document.activeElement).toBe(document.querySelector('.kui-dialog'));

    confirm.click();
    work.next('progress');
    await settle();
    expect(results).toEqual([]);

    work.complete();
    await settle();
    expect(results).toEqual([true]);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it.each<[string, () => Promise<unknown> | void | boolean | Observable<unknown>]>([
    ['a resolved promise', () => Promise.resolve()],
    ['an empty return value', () => undefined],
    ['true', () => true],
  ])('closes with true after %s', async (_, onConfirm) => {
    open(onConfirm);
    press();
    await settle();

    expect(results).toEqual([true]);
  });

  it('shows no busy state for work that is over at once, and runs it only once', async () => {
    const onConfirm = vi.fn();
    open(onConfirm);
    press();
    expect(buttons()[1].hasAttribute('aria-busy')).toBe(false);

    buttons()[1].click();
    await settle();
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it.each<[string, () => Promise<unknown> | boolean]>([
    ['false', () => false],
    ['a promise of false', () => Promise.resolve(false)],
  ])('stays open and usable after %s', async (_, onConfirm) => {
    open(onConfirm);
    press();
    await settle();

    const [cancel, confirm] = buttons();
    expect(cancel.disabled).toBe(false);
    expect(confirm.hasAttribute('aria-busy')).toBe(false);
    expect(document.activeElement).toBe(confirm);
    expect(handleError).not.toHaveBeenCalled();

    cancel.click();
    await settle();
    expect(results).toEqual([false]);
  });

  it.each<[string, () => Promise<unknown> | Observable<unknown>]>([
    ['a rejected promise', () => Promise.reject(new Error('offline'))],
    ['a failed observable', () => throwError(() => new Error('offline'))],
    [
      'an exception',
      () => {
        throw new Error('offline');
      },
    ],
  ])('stays open and reports the error after %s', async (_, onConfirm) => {
    open(onConfirm);
    press();
    await settle();

    expect(handleError).toHaveBeenCalledExactlyOnceWith(new Error('offline'));
    expect(buttons()[1].disabled).toBe(false);
    expect(results).toEqual([]);
  });

  it('unsubscribes when the dialog is closed through its reference', async () => {
    const work = new Subject<void>();
    const ref = open(() => work);
    press();
    expect(work.observed).toBe(true);

    ref.close(false);
    await settle();
    expect(work.observed).toBe(false);
    expect(results).toEqual([false]);
  });
});
