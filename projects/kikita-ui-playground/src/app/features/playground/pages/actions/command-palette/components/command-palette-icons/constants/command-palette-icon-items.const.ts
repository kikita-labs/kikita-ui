import type { KuiCommandItem } from '@kikita-labs/ui';

/** Commands with glyph data; `label` holds the scoped translation key. */
export const COMMAND_PALETTE_ICON_ITEMS: readonly KuiCommandItem[] = [
  {
    id: 'icon-create-task',
    label: 'commands.createTask',
    shortcut: ['C'],
    glyph: {
      node: [
        ['path', { d: 'M5 12h14' }],
        ['path', { d: 'M12 5v14' }],
      ],
    },
  },
  {
    id: 'icon-projects',
    label: 'commands.projects',
    glyph: {
      node: [
        [
          'path',
          {
            d: 'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z',
          },
        ],
      ],
    },
  },
  {
    id: 'icon-export',
    label: 'commands.export',
    disabled: true,
    glyph: {
      node: [
        ['path', { d: 'M12 3v12' }],
        ['path', { d: 'm17 8-5-5-5 5' }],
        ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
      ],
    },
  },
  {
    id: 'icon-delete',
    label: 'commands.delete',
    danger: true,
    glyph: {
      node: [
        ['path', { d: 'M3 6h18' }],
        ['path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6' }],
        ['path', { d: 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }],
      ],
    },
  },
];
