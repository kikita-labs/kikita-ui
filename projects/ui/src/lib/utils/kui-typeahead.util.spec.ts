import { KuiTypeahead } from './kui-typeahead.util';

describe('KuiTypeahead', () => {
  const items = ['Apple', 'Apricot', 'Banana', 'Blueberry'].map((text) => {
    const element = document.createElement('div');
    element.textContent = ` ${text} `;
    return element;
  });

  function press(
    typeahead: KuiTypeahead,
    key: string,
    options: { from?: number; time?: number; init?: KeyboardEventInit } = {},
  ): string | undefined {
    const event = new KeyboardEvent('keydown', { key, ...options.init });
    Object.defineProperty(event, 'timeStamp', { value: options.time ?? 0 });
    Object.defineProperty(event, 'target', { value: items[options.from ?? -1] ?? null });

    return typeahead.match(event, items)?.textContent?.trim();
  }

  it('finds the item by its first letters', () => {
    const typeahead = new KuiTypeahead();

    expect(press(typeahead, 'b')).toBe('Banana');
    expect(press(typeahead, 'L', { from: 2, time: 100 })).toBe('Blueberry');
  });

  it('starts over after a pause', () => {
    const typeahead = new KuiTypeahead();

    press(typeahead, 'b');
    expect(press(typeahead, 'a', { from: 2, time: 1000 })).toBe('Apple');
  });

  it('cycles through the items while one letter is repeated', () => {
    const typeahead = new KuiTypeahead();

    expect(press(typeahead, 'a')).toBe('Apple');
    expect(press(typeahead, 'a', { from: 0, time: 100 })).toBe('Apricot');
    expect(press(typeahead, 'a', { from: 1, time: 200 })).toBe('Apple');
  });

  it('ignores shortcuts, named keys and letters nothing starts with', () => {
    const typeahead = new KuiTypeahead();

    expect(press(typeahead, 'a', { init: { ctrlKey: true } })).toBeUndefined();
    expect(press(typeahead, 'Enter')).toBeUndefined();
    expect(press(typeahead, 'z')).toBeUndefined();
  });
});
