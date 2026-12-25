import type { WritableSignal } from '@angular/core';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { describe, expect, it } from 'vitest';

import { pushKuiModel, syncKuiModels } from './kui-sync-model.util';

describe('pushKuiModel', () => {
  it('copies the control into the part, also when the part appears later, and never back', () => {
    const own = signal(1);
    const target = signal(0);
    const part = signal<WritableSignal<number> | undefined>(undefined);
    TestBed.runInInjectionContext(() => pushKuiModel({ own, part }));
    TestBed.tick();
    expect(target()).toBe(0);

    part.set(target);
    TestBed.tick();
    expect(target()).toBe(1);

    target.set(5);
    TestBed.tick();
    expect(own()).toBe(1);
  });
});

describe('syncKuiModels', () => {
  it('lets whichever side changed last win', () => {
    const own = signal(1);
    const target = signal(0);
    TestBed.runInInjectionContext(() => syncKuiModels({ own, part: () => target }));
    TestBed.tick();
    expect([own(), target()]).toEqual([1, 1]);

    target.set(2);
    TestBed.tick();
    expect([own(), target()]).toEqual([2, 2]);

    own.set(3);
    TestBed.tick();
    expect([own(), target()]).toEqual([3, 3]);
  });

  it('keeps the object of each side when the two count as equal', () => {
    const first = new Date(5);
    const second = new Date(5);
    const own = signal(first);
    const target = signal(second);
    TestBed.runInInjectionContext(() =>
      syncKuiModels({
        own,
        part: () => target,
        equal: (a, b) => a.getTime() === b.getTime(),
      }),
    );
    TestBed.tick();

    expect(own()).toBe(first);
    expect(target()).toBe(second);
  });
});
