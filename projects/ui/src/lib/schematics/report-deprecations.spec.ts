import { EmptyTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { createKuiTheme } from '../theme/create-kui-theme';
import { DEFAULT_KUI_THEME } from '../theme/default-kui-theme.const';

interface Deprecations {
  readonly symbols: Readonly<Record<string, string>>;
  readonly attributes: Readonly<Record<string, string>>;
  readonly inputs: Readonly<Record<string, Readonly<Record<string, string>>>>;
  readonly tokens: Readonly<Record<string, string>>;
}

const deprecations = JSON.parse(
  readFileSync('projects/ui/schematics/ng-update/deprecations.json', 'utf-8'),
) as Deprecations;

async function report(files: Record<string, string>): Promise<{
  readonly warnings: readonly string[];
  readonly unchanged: boolean;
}> {
  const runner = new SchematicTestRunner(
    '@kikita-labs/ui',
    'projects/ui/schematics/migration.json',
  );
  const warnings: string[] = [];
  runner.logger.subscribe((entry) => {
    if (entry.level === 'warn') warnings.push(entry.message);
  });

  const tree = new EmptyTree();
  for (const [path, content] of Object.entries(files)) tree.create(path, content);

  const result = await runner.runSchematic('report-deprecations', {}, tree);

  return {
    warnings,
    unchanged: Object.entries(files).every(([path, text]) => result.readContent(path) === text),
  };
}

describe('report-deprecations migration', () => {
  it('names the deprecated exports, attributes, inputs and tokens in use and changes nothing', async () => {
    const { warnings, unchanged } = await report({
      '/src/app.config.ts': `import { kuiProvideFieldOptions } from '@kikita-labs/ui';
export const providers = [kuiProvideFieldOptions({ clearable: true })];
`,
      '/src/page.html': `<kui-tabs class="wide" [(selected)]="tab"></kui-tabs>
<button kuiFieldAction type="button">x</button>`,
      '/src/styles.css': '.box { color: var(--kui-color-on-fill); }',
    });

    expect(unchanged).toBe(true);
    expect(warnings).toEqual([
      expect.stringContaining('/src/app.config.ts: kuiProvideFieldOptions is deprecated'),
      expect.stringContaining('/src/page.html: kuiFieldAction is deprecated'),
      expect.stringContaining('/src/page.html: selected of kui-tabs is deprecated'),
      expect.stringContaining('/src/styles.css: --kui-color-on-fill is deprecated'),
    ]);
  });

  it('leaves names alone that only look similar', async () => {
    const { warnings } = await report({
      '/src/other.ts': `import { KuiFieldAction } from './mine';\nexport { KuiFieldAction };\n`,
      '/src/page.html': `<kui-tabs [value]="selected"></kui-tabs>
<table kuiTable [selected]="rows"></table>`,
      '/src/styles.css': '.box { color: var(--kui-color-on-fill-strong); }',
      '/node_modules/lib/a.css': '.box { color: var(--kui-color-on-fill); }',
    });

    expect(warnings).toEqual([]);
  });

  it('matches the tables of docs/removals-v3.md', () => {
    const documented = [
      ...readFileSync('docs/removals-v3.md', 'utf-8').matchAll(/^\| (`.*?) +\| (.*?) +\|$/gmu),
    ].map(([, name, replacement]) => [name, replacement]);

    expect(documented).toEqual([
      ...rows(deprecations.symbols),
      ...rows(deprecations.attributes),
      ...Object.entries(deprecations.inputs).flatMap(([element, inputs]) =>
        Object.entries(inputs).map(([name, next]) => [
          `\`${name}\` of \`${element}\``,
          `\`${next}\``,
        ]),
      ),
      ...rows(deprecations.tokens),
    ]);
  });

  it('lists only tokens the theme still generates', () => {
    const { light, component } = createKuiTheme(DEFAULT_KUI_THEME);
    const generated = new Set([...Object.keys(light), ...Object.keys(component)]);

    expect(Object.keys(deprecations.tokens).filter((token) => !generated.has(token))).toEqual([]);
  });
});

function rows(entries: Readonly<Record<string, string>>): string[][] {
  return Object.entries(entries).map(([name, replacement]) => [`\`${name}\``, replacement]);
}
