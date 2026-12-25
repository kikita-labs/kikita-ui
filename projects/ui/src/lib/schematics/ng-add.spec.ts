import { EmptyTree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';

import { DEFAULT_KUI_THEME } from '../theme/default-kui-theme.const';

const collectionPath = 'projects/ui/schematics/collection.json';

describe('ng-add schematic', () => {
  it('adds styles and provideKikitaUi() to the default application', async () => {
    const runner = new SchematicTestRunner('@kikita-labs/ui', collectionPath);
    const tree = createWorkspaceTree({
      styles: ['src/styles.css'],
      appConfig: `import { ApplicationConfig } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [],
};
`,
    });

    const result = await runner.runSchematic('ng-add', {}, tree);
    const workspace = JSON.parse(result.readContent('/angular.json'));
    const appConfig = result.readContent('/src/app/app.config.ts');

    expect(workspace.projects.app.architect.build.options.styles).toEqual([
      'src/styles.css',
      'node_modules/@kikita-labs/ui/styles/kikita-ui.css',
    ]);
    expect(appConfig).toContain("import { provideKikitaUi } from '@kikita-labs/ui';");
    expect(appConfig).toContain('providers: [provideKikitaUi()]');
  });

  it('preserves object style entries when adding the style entrypoint', async () => {
    const runner = new SchematicTestRunner('@kikita-labs/ui', collectionPath);
    const existingStyle = {
      input: 'src/legacy-theme.css',
      bundleName: 'legacy-theme',
      inject: false,
    };
    const tree = createWorkspaceTree({
      styles: [existingStyle],
    });

    const result = await runner.runSchematic('ng-add', { skipProvider: true }, tree);
    const workspace = JSON.parse(result.readContent('/angular.json'));

    expect(workspace.projects.app.architect.build.options.styles).toEqual([
      existingStyle,
      'node_modules/@kikita-labs/ui/styles/kikita-ui.css',
    ]);
  });

  it('does not duplicate styles or provider registration', async () => {
    const runner = new SchematicTestRunner('@kikita-labs/ui', collectionPath);
    const tree = createWorkspaceTree({
      styles: ['src/styles.css', 'node_modules/@kikita-labs/ui/styles/kikita-ui.css'],
      appConfig: `import { ApplicationConfig } from '@angular/core';
import { provideKikitaUi } from '@kikita-labs/ui';

export const appConfig: ApplicationConfig = {
  providers: [provideKikitaUi()],
};
`,
    });

    const result = await runner.runSchematic('ng-add', {}, tree);
    const workspace = JSON.parse(result.readContent('/angular.json'));
    const appConfig = result.readContent('/src/app/app.config.ts');

    expect(workspace.projects.app.architect.build.options.styles).toEqual([
      'src/styles.css',
      'node_modules/@kikita-labs/ui/styles/kikita-ui.css',
    ]);
    expect(appConfig.match(/provideKikitaUi/g)).toHaveLength(2);
  });

  it('supports skipStyles and skipProvider', async () => {
    const runner = new SchematicTestRunner('@kikita-labs/ui', collectionPath);
    const tree = createWorkspaceTree({
      styles: ['src/styles.css'],
    });

    const result = await runner.runSchematic(
      'ng-add',
      { skipStyles: true, skipProvider: true },
      tree,
    );
    const workspace = JSON.parse(result.readContent('/angular.json'));
    const appConfig = result.readContent('/src/app/app.config.ts');

    expect(workspace.projects.app.architect.build.options.styles).toEqual(['src/styles.css']);
    expect(appConfig).not.toContain('provideKikitaUi');
  });

  it('can scaffold the default theme seed configuration', async () => {
    const runner = new SchematicTestRunner('@kikita-labs/ui', collectionPath);
    const tree = createWorkspaceTree({
      styles: ['src/styles.css'],
    });

    const result = await runner.runSchematic('ng-add', { theme: true }, tree);
    const appConfig = result.readContent('/src/app/app.config.ts');

    expect(appConfig).toContain('provideKikitaUi({');
    expect(appConfig).toContain("primary: 'oklch(0.52 0.25 285)'");
    expect(appConfig).toContain("density: 'regular'");
  });

  it('scaffolds the same colour seeds as the default theme', async () => {
    const runner = new SchematicTestRunner('@kikita-labs/ui', collectionPath);
    const tree = createWorkspaceTree({
      styles: ['src/styles.css'],
    });

    const result = await runner.runSchematic('ng-add', { theme: true }, tree);
    const appConfig = result.readContent('/src/app/app.config.ts');

    for (const [role, seed] of Object.entries(DEFAULT_KUI_THEME.seeds?.color ?? {})) {
      expect(appConfig).toContain(`${role}: '${seed}'`);
    }
  });

  describe('unusual but valid workspaces', () => {
    const imports = "import { ApplicationConfig } from '@angular/core';\n";
    const config =
      'export const appConfig: ApplicationConfig = {\n  providers: [provideRouter(routes)],\n};\n';

    async function run(
      files: Record<string, string>,
    ): Promise<{ workspace: string; appConfig: string; warnings: string[] }> {
      const runner = new SchematicTestRunner('@kikita-labs/ui', collectionPath);
      const warnings: string[] = [];
      runner.logger.subscribe((entry) => {
        if (entry.level === 'warn') warnings.push(entry.message);
      });
      const tree = createWorkspaceTree({ styles: ['src/styles.css'], appConfig: imports + config });
      for (const [path, content] of Object.entries(files)) {
        if (tree.exists(path)) tree.overwrite(path, content);
        else tree.create(path, content);
      }
      const result = await runner.runSchematic('ng-add', {}, tree);

      return {
        workspace: result.readContent('/angular.json'),
        appConfig: result.readContent('/src/app/app.config.ts'),
        warnings,
      };
    }

    it('keeps the comments of angular.json', async () => {
      const { workspace } = await run({
        '/angular.json': `{
  // main workspace
  "projects": {
    "app": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "architect": { "build": { "options": { "outputPath": "dist", } } },
    },
  },
}`,
      });

      expect(workspace).toContain('// main workspace');
      expect(workspace).toContain(
        '"outputPath": "dist", "styles": ["node_modules/@kikita-labs/ui/styles/kikita-ui.css"],',
      );
    });

    it('does not add the stylesheet when a project stylesheet imports it', async () => {
      const { workspace } = await run({ '/src/styles.css': "@import '@kikita-labs/ui/styles';" });

      expect(workspace).not.toContain('kikita-ui.css');
    });

    it('ignores comments in app.config.ts', async () => {
      const { appConfig } = await run({
        '/src/app/app.config.ts': `${imports}// providers: [\n// provideKikitaUi()\n${config}`,
      });

      expect(appConfig).toContain('providers: [provideKikitaUi(), provideRouter(routes)]');
      expect(appConfig).toContain('// providers: [\n');
    });

    it('extends an import of the package that is already there', async () => {
      const { appConfig } = await run({
        '/src/app/app.config.ts': `import { KuiTheme } from "@kikita-labs/ui";\n${config}`,
      });

      expect(appConfig).toContain('import { KuiTheme, provideKikitaUi } from "@kikita-labs/ui";');
    });

    it('warns and still adds the styles when there is no providers array', async () => {
      const source = 'export const appConfig = mergeApplicationConfig(base, server);\n';
      const { appConfig, workspace, warnings } = await run({ '/src/app/app.config.ts': source });

      expect(appConfig).toBe(source);
      expect(workspace).toContain('kikita-ui.css');
      expect(warnings).toEqual([expect.stringContaining('add provideKikitaUi() manually')]);
    });
  });
});

function createWorkspaceTree(options: { styles: unknown[]; appConfig?: string }): EmptyTree {
  const tree = new EmptyTree();
  const workspace = {
    version: 1,
    defaultProject: 'app',
    projects: {
      app: {
        projectType: 'application',
        root: '',
        sourceRoot: 'src',
        architect: {
          build: {
            options: {
              styles: options.styles,
            },
          },
        },
      },
    },
  };

  tree.create('/angular.json', `${JSON.stringify(workspace, null, 2)}\n`);
  tree.create(
    '/src/app/app.config.ts',
    options.appConfig ??
      `import { ApplicationConfig } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [],
};
`,
  );

  return tree;
}
