const DEPRECATIONS = require('./deprecations.json');

const SCANNED = /\.(ts|html|css|scss|sass|less)$/;
const SKIPPED_SEGMENTS = ['/node_modules/', '/dist/', '/.angular/', '/out-tsc/', '/.git/'];

/**
 * 2.2.0 migration: names every use of an API or token that 3.0 removes, with its replacement. It only
 * reports; most replacements depend on the code around them, so nothing is rewritten.
 */
function reportDeprecations() {
  return (tree, context) => {
    let found = 0;

    tree.visit((filePath) => {
      if (!isCandidate(filePath)) return;

      const text = tree.read(filePath)?.toString('utf-8');
      if (!text) return;

      for (const message of findDeprecations(filePath, text)) {
        context.logger.warn(`${filePath}: ${message}`);
        found++;
      }
    });

    context.logger.info(
      found
        ? `Kikita UI: ${found} deprecated name(s) in use. They keep working in 2.x and are removed in 3.0.`
        : 'Kikita UI: no deprecated names in use.',
    );
    return tree;
  };
}

function isCandidate(filePath) {
  return (
    SCANNED.test(filePath) &&
    !filePath.endsWith('.d.ts') &&
    !SKIPPED_SEGMENTS.some((segment) => filePath.includes(segment))
  );
}

/** The messages for one file, one per deprecated name whatever the number of its uses. */
function findDeprecations(filePath, text) {
  const messages = [];
  const report = (name, replacement) => messages.push(`${name} is deprecated; use ${replacement}.`);

  if (filePath.endsWith('.ts') && text.includes('@kikita-labs/ui')) {
    for (const [name, replacement] of Object.entries(DEPRECATIONS.symbols)) {
      if (new RegExp(`\\b${name}\\b`).test(text)) report(name, replacement);
    }
  }

  // Templates live in .html files and inline in components.
  if (/\.(ts|html)$/.test(filePath)) {
    for (const [name, replacement] of Object.entries(DEPRECATIONS.attributes)) {
      if (new RegExp(`<[^>]*\\s${name}(?=[\\s=/>])`).test(text)) report(name, replacement);
    }

    for (const [element, inputs] of Object.entries(DEPRECATIONS.inputs)) {
      for (const [name, replacement] of Object.entries(inputs)) {
        if (new RegExp(`<${element}\\s[^>]*[\\s[(]${name}(Change)?[\\])]*=`).test(text)) {
          report(`${name} of ${element}`, `\`${replacement}\``);
        }
      }
    }
  }

  for (const [name, replacement] of Object.entries(DEPRECATIONS.tokens)) {
    if (new RegExp(`${name}(?![\\w-])`).test(text)) {
      messages.push(`${name} is deprecated; replacement: ${replacement}.`);
    }
  }

  return messages;
}

module.exports = { reportDeprecations };
