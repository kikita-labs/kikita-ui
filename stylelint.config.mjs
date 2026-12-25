/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard-scss'],
  rules: {
    'custom-property-pattern': '^_?[a-z][a-z0-9]*(?:-[a-z0-9]+)*$',
    'declaration-empty-line-before': null,
    'alpha-value-notation': 'number',
    // Relative colours keep the unitless channels of `oklch(from ... l c h)`.
    'hue-degree-notation': null,
    'lightness-notation': null,
    'media-feature-range-notation': null,
    'no-empty-source': null,
    // Safari still needs several of them, and nothing adds prefixes to the published CSS.
    'property-no-vendor-prefix': null,
    'rule-empty-line-before': null,
    'at-rule-empty-line-before': null,
    'comment-empty-line-before': null,
    'custom-property-empty-line-before': null,
    // `:not(.a):not(.b)` and `:not(.a, .b)` differ in specificity.
    'selector-not-notation': null,
    'value-keyword-case': ['lower', { camelCaseSvgKeywords: true }],
    // Prettier decides where a long `calc()` breaks.
    'scss/operator-no-newline-after': null,
    'scss/double-slash-comment-empty-line-before': null,
    'selector-class-pattern':
      '^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:__[a-z][a-z0-9]*(?:-[a-z0-9]+)*)?(?:--[a-z][a-z0-9]*(?:-[a-z0-9]+)*)?$',
  },
};
