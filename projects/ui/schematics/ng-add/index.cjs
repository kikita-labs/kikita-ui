const { SchematicsException } = require('@angular-devkit/schematics');

const WORKSPACE_PATH = '/angular.json';
const PACKAGE_NAME = '@kikita-labs/ui';
/** Matches the stylesheet under any of its paths. */
const STYLE_REFERENCE = /@kikita-labs\/ui\/styles/;
const STYLE_ENTRYPOINT = 'node_modules/@kikita-labs/ui/styles/kikita-ui.css';
const PROVIDER_IMPORT = "import { provideKikitaUi } from '@kikita-labs/ui';";
const DEFAULT_PROVIDER_CALL = 'provideKikitaUi()';
const THEMED_PROVIDER_CALL = `provideKikitaUi({
      theme: {
        seeds: {
          color: {
            primary: 'oklch(0.52 0.25 285)',
            neutral: 'oklch(0.5 0.01 80)',
            success: 'oklch(0.54 0.16 145)',
            warning: 'oklch(0.56 0.15 65)',
            danger: 'oklch(0.54 0.22 25)',
            info: 'oklch(0.53 0.14 215)',
          },
          radius: 8,
          density: 'regular',
        },
      },
    })`;

function ngAdd(options = {}) {
  return (tree, context) => {
    const ts = loadTypescript();
    const workspace = readWorkspace(tree, ts);
    const projectName = resolveProjectName(workspace, options.project);
    const project = workspace.projects?.[projectName];

    if (!projectName) {
      throw new SchematicsException('The workspace has no application project.');
    }

    if (!project) {
      throw new SchematicsException(`Project "${projectName}" was not found.`);
    }

    if (project.projectType !== 'application') {
      throw new SchematicsException(`Project "${projectName}" is not an application.`);
    }

    if (!options.skipStyles) {
      addStyles(tree, ts, project, projectName);
    }

    if (!options.skipProvider) {
      addProvider(tree, ts, project, context, options);
    }

    return tree;
  };
}

function loadTypescript() {
  for (const load of [
    () => require('typescript'),
    () => require(require.resolve('typescript', { paths: [process.cwd()] })),
  ]) {
    try {
      const ts = load();
      // TypeScript 7 has no JavaScript compiler API.
      if (typeof ts.createSourceFile === 'function') return ts;
    } catch {
      // Try the next location.
    }
  }

  throw new SchematicsException(
    'A "typescript" package with the compiler API (6.x) could not be resolved. Install it in the workspace and try again.',
  );
}

function readWorkspace(tree, ts) {
  if (!tree.exists(WORKSPACE_PATH)) {
    throw new SchematicsException('Could not find angular.json.');
  }

  // angular.json may contain comments and trailing commas.
  const { config, error } = ts.parseConfigFileTextToJson(
    WORKSPACE_PATH,
    tree.readText(WORKSPACE_PATH),
  );

  if (error) {
    throw new SchematicsException(
      `Could not read angular.json: ${ts.flattenDiagnosticMessageText(error.messageText, ' ')}`,
    );
  }

  return config;
}

function resolveProjectName(workspace, requestedProject) {
  if (requestedProject) {
    return requestedProject;
  }

  if (workspace.defaultProject) {
    return workspace.defaultProject;
  }

  return Object.entries(workspace.projects ?? {}).find(([, project]) => {
    return project.projectType === 'application';
  })?.[0];
}

function addStyles(tree, ts, project, projectName) {
  const targetsKey = project.targets ? 'targets' : 'architect';
  const buildTarget = project[targetsKey]?.build;

  if (!buildTarget) {
    throw new SchematicsException(`Project "${projectName}" does not have a build target.`);
  }

  const styles = buildTarget.options?.styles ?? [];

  if (!Array.isArray(styles)) {
    throw new SchematicsException('Build target styles option must be an array.');
  }

  if (styles.some((style) => loadsKikitaStyles(tree, style))) {
    return;
  }

  // Edited in place, so that comments and formatting stay.
  const source = tree.readText(WORKSPACE_PATH);
  const file = ts.parseJsonText(WORKSPACE_PATH, source);
  const root = file.statements[0].expression;
  const build = ['projects', projectName, targetsKey, 'build'].reduce(
    (node, key) => jsonProperty(node, key),
    root,
  );
  const options = jsonProperty(build, 'options');
  const list = options && jsonProperty(options, 'styles');
  const entry = JSON.stringify(STYLE_ENTRYPOINT);

  const edited = list
    ? addToList(source, file, list, list.elements, entry)
    : options
      ? addToList(source, file, options, options.properties, `"styles": [${entry}]`)
      : addToList(source, file, build, build.properties, `"options": { "styles": [${entry}] }`);
  tree.overwrite(WORKSPACE_PATH, edited);
}

function jsonProperty(object, key) {
  return object.properties.find((property) => property.name.text === key)?.initializer;
}

/** Whether a style entry is the library stylesheet, or a stylesheet of the project that imports it. */
function loadsKikitaStyles(tree, style) {
  const path = typeof style === 'string' ? style : (style?.input ?? '');

  if (STYLE_REFERENCE.test(path)) {
    return true;
  }

  const file = normalizePath(path);
  return tree.exists(file) && STYLE_REFERENCE.test(stripCssComments(tree.readText(file)));
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

/** Adds an entry after the last one of a list or an object, on a line of its own if they are too. */
function addToList(source, file, container, entries, text) {
  const last = entries.at(-1);

  if (!last) {
    const start = container.getStart(file) + 1;
    return source.slice(0, start) + text + source.slice(start);
  }

  const start = last.getStart(file);
  const before = source.slice(container.getStart(file) + 1, entries[0].getStart(file));
  const lineStart = source.lastIndexOf('\n', start) + 1;
  const indent = /^\s*/.exec(source.slice(lineStart))[0];
  const separator = before.includes('\n') ? `,\n${indent}` : ', ';

  return source.slice(0, last.end) + separator + text + source.slice(last.end);
}

function addProvider(tree, ts, project, context, options) {
  const sourceRoot = project.sourceRoot ?? `${project.root}/src`;
  const appConfigPath = normalizePath(`${sourceRoot}/app/app.config.ts`);

  if (!tree.exists(appConfigPath)) {
    context.logger.warn(`Could not find ${appConfigPath}; add provideKikitaUi() manually.`);
    return;
  }

  const source = tree.readText(appConfigPath);
  const file = ts.createSourceFile(appConfigPath, source, ts.ScriptTarget.Latest, true);

  if (findNode(ts, file, (node) => isProviderCall(ts, node))) {
    return;
  }

  const providers = findNode(
    ts,
    file,
    (node) =>
      ts.isPropertyAssignment(node) &&
      node.name.getText(file) === 'providers' &&
      ts.isArrayLiteralExpression(node.initializer),
  );

  if (!providers) {
    context.logger.warn(
      `Could not find a providers array in ${appConfigPath}; add provideKikitaUi() manually.`,
    );
    return;
  }

  const providerCall = options.theme ? THEMED_PROVIDER_CALL : DEFAULT_PROVIDER_CALL;
  const list = providers.initializer;
  const insertAt = list.getStart(file) + 1;
  const separator = list.elements.length ? ', ' : '';
  // The later position first, so that the import does not move it.
  const withProvider =
    source.slice(0, insertAt) + providerCall + separator + source.slice(insertAt);
  tree.overwrite(appConfigPath, addImport(ts, file, withProvider));
}

function isProviderCall(ts, node) {
  return (
    ts.isCallExpression(node) &&
    ts.isIdentifier(node.expression) &&
    node.expression.text === 'provideKikitaUi'
  );
}

function findNode(ts, node, matches) {
  return matches(node) ? node : ts.forEachChild(node, (child) => findNode(ts, child, matches));
}

/** Imports the provider function. `file` is the source before the provider was inserted. */
function addImport(ts, file, source) {
  const imports = file.statements.filter((statement) => ts.isImportDeclaration(statement));
  const existing = imports.find((statement) => {
    const clause = statement.importClause;

    return (
      statement.moduleSpecifier.text === PACKAGE_NAME &&
      clause?.namedBindings &&
      ts.isNamedImports(clause.namedBindings) &&
      !statement.getText(file).startsWith('import type')
    );
  });

  if (existing) {
    const names = existing.importClause.namedBindings;

    if (names.elements.some((element) => element.name.text === 'provideKikitaUi')) {
      return source;
    }

    return addToList(source, file, names, names.elements, 'provideKikitaUi');
  }

  const last = imports.at(-1);

  return last
    ? `${source.slice(0, last.end)}\n${PROVIDER_IMPORT}${source.slice(last.end)}`
    : `${PROVIDER_IMPORT}\n${source}`;
}

function normalizePath(path) {
  return path.replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/?/, '/');
}

exports.ngAdd = ngAdd;
