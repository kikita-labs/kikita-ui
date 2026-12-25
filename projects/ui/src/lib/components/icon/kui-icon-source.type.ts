import type { KuiIconGlyph } from './kui-icon-glyph.type';

/**
 * The icon names of the application. Empty by default; declare the names you use to have every icon name
 * input checked and completed by the editor:
 *
 * ```ts
 * declare module '@kikita-labs/ui' {
 *   interface KuiIconNames {
 *     bell: true;
 *     'chevron-down': true;
 *   }
 * }
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- applications add the members
export interface KuiIconNames {}

/**
 * Icon name used to resolve an SVG from the Kikita UI icon registry: one of the names declared in
 * {@link KuiIconNames}, or any string while none is declared.
 */
export type KuiIconName = [keyof KuiIconNames] extends [never]
  ? string
  : Extract<keyof KuiIconNames, string>;

/** Trusted static inline SVG markup used as an icon source. */
export type KuiIconSource = string;

/**
 * Anything `kui-icon` can draw from a name or a `source`: trusted SVG markup, or {@link KuiIconGlyph}
 * data.
 *
 * Markup is inserted as trusted HTML, so it must be static application code. Glyph data is drawn
 * through an allowlist of SVG elements and attributes, so it is safe from any source, and it renders
 * synchronously, including on the server.
 */
export type KuiIconContent = KuiIconSource | KuiIconGlyph;

/** Resolves an icon name to icon content, or `undefined` if it has no match. */
export type KuiIconResolver = (name: KuiIconName) => Promise<KuiIconContent | undefined>;

/** Registry of icon names to icon content, or a resolver that looks them up lazily. */
export type KuiIconRegistry = Readonly<Record<KuiIconName, KuiIconContent>> | KuiIconResolver;
