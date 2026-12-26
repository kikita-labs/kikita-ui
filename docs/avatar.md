# Avatar

`kui-avatar` renders a compact visual identity for a user or entity. It follows the Claude
Avatar spec: image first, initials fallback, icon fallback, tokenized palette slots, optional
presence status, and grouped avatar stacks.

## Import

```ts
import { KuiAvatar, KuiAvatarGroup } from '@kikita-labs/ui';
```

Import the public stylesheet once:

```scss
@import '@kikita-labs/ui/styles/kikita-ui.css';
```

## Basic Usage

```html
<kui-avatar src="/users/nikita.png" name="Nikita Repin" status="online" />
<kui-avatar name="Anya Murashova" />
<kui-avatar />
```

Image avatars render a native `<img>`. If the image fails to load, the component falls back to an
[own icon](#own-icon) when there is one, then to initials generated from `name`, then to the icon
fallback when no initials are available.

In a long list, `imageLoading="lazy"` leaves the images outside the viewport for later. It is the native
`loading` attribute; `loading` on the avatar itself is the skeleton state. `kui-avatar-group` takes the same
input for all its images.

```html
<kui-avatar src="/users/nikita.png" name="Nikita Repin" imageLoading="lazy" />
```

## Sizes And Shapes

```html
<kui-avatar name="Nikita Repin" size="xs" />
<kui-avatar name="Nikita Repin" size="sm" />
<kui-avatar name="Nikita Repin" size="md" />
<kui-avatar name="Nikita Repin" size="lg" />
<kui-avatar name="Nikita Repin" size="xl" />
<kui-avatar name="Nikita Repin" size="2xl" />

<kui-avatar name="Design Bot" shape="square" />
```

`circle` is the default shape for people. `square` is intended for entities such as bots,
teams, channels, and projects.

## Own Icon

Put an `<svg>` or a `kui-icon` marked with `kuiAvatarIcon` (import `KuiAvatarIcon`) inside the avatar of an
entity without a photo. The order is the image, this icon, the initials, the person icon.

```html
<kui-avatar name="Design team" shape="square">
  <kui-icon kuiAvatarIcon name="users" />
</kui-avatar>
```

The icon gets the size and color of the built-in one and is hidden from assistive technology, so keep `name`.

## Status

```html
<kui-avatar name="Nikita Repin" status="online" />
<kui-avatar name="Nikita Repin" status="away" />
<kui-avatar name="Nikita Repin" status="busy" />
<kui-avatar name="Nikita Repin" status="offline" />
```

The visual status dot is decorative and hidden from assistive technology. The status text is
included in the avatar accessible label.

## Avatar Group

```html
<kui-avatar-group [avatars]="members" [max]="4" size="sm" label="Project participants" />
```

```ts
readonly members = [
  { src: '/users/nikita.png', name: 'Nikita Repin', status: 'online' },
  { name: 'Anya Murashova', status: 'away' },
  { name: 'Timur Ognev' },
  { name: 'Vera Saltykova' },
  { name: 'Ilya Denisov' },
];
```

When the number of items exceeds `max`, the group renders a `+N` overflow avatar with an
accessible label such as `2 more`. Static numeric values are coerced; `max` below `1` and invalid
values use the default of `4`.

### Overflow Action

`ng-template[kuiAvatarOverflow]` (import `KuiAvatarOverflow`) draws the content of the `+N` circle, for
example a button that shows who the others are:

```html
<kui-avatar-group [avatars]="members" label="Project participants">
  <ng-template kuiAvatarOverflow let-count>
    <button type="button" [kuiPopoverFor]="rest" [attr.aria-label]="'+' + count + ' more people'">
      +{{ count }}
    </button>
  </ng-template>
</kui-avatar-group>

<kui-popover #rest ariaLabel="Other participants">
  @for (member of members.slice(4); track member.name) {
  <div>{{ member.name }}</div>
  }
</kui-popover>
```

| Context     | Type                       | Description                 |
| ----------- | -------------------------- | --------------------------- |
| `$implicit` | `number`                   | How many avatars are hidden |
| `avatars`   | `readonly KuiAvatarItem[]` | The hidden avatars          |

A `button` or link at the root of the template fills the circle and has hover, pressed and focus styles.
The template is drawn only when avatars are hidden.

## Button-Backed Avatar

Use a native button when the avatar is interactive.

```html
<button class="kui-avatar-action" type="button" aria-label="Open Nikita Repin profile">
  <kui-avatar src="/users/nikita.png" name="Nikita Repin" />
</button>
```

Do not make the custom `kui-avatar` element itself clickable. Keeping the button outside
preserves native keyboard and accessibility behavior.

## API

### `kui-avatar`

| Input          | Type                                            | Default     | Description                                                                                                     |
| -------------- | ----------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------- |
| `src`          | `string \| undefined`                           | `undefined` | Image URL. Falls back on load error.                                                                            |
| `name`         | `string \| undefined`                           | `undefined` | Used for initials, palette hashing, and label.                                                                  |
| `initials`     | `string \| undefined`                           | auto        | Explicit one or two character initials.                                                                         |
| `alt`          | `string \| undefined`                           | `name`      | Image alt and accessible label override.                                                                        |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`      | Fixed avatar size.                                                                                              |
| `messages`     | `Partial<KuiAvatarMessages>`                    | -           | Text overrides for this instance (the fallback name and the status words). See [Internationalization](i18n.md). |
| `shape`        | `'circle' \| 'square'`                          | `'circle'`  | Avatar shape.                                                                                                   |
| `status`       | `'online' \| 'away' \| 'busy' \| 'offline'`     | `undefined` | Optional presence indicator.                                                                                    |
| `paletteIndex` | `number \| undefined`                           | auto        | Static numeric values are coerced; finite values clamp to palette slots 1–7.                                    |
| `imageLoading` | `'eager' \| 'lazy' \| undefined`                | `undefined` | Native `loading` attribute of the image.                                                                        |
| `loading`      | `boolean`                                       | `false`     | Uses `[kuiSkeleton]` internally and hides avatar content.                                                       |

### `kui-avatar-group`

| Input          | Type                              | Default          | Description                                                                                  |
| -------------- | --------------------------------- | ---------------- | -------------------------------------------------------------------------------------------- |
| `avatars`      | `readonly KuiAvatarItem[]`        | `[]`             | Items rendered by the group.                                                                 |
| `max`          | `number`                          | `4`              | Maximum visible avatars before overflow; invalid or less-than-one values use `4`.            |
| `size`         | `KuiAvatarSize`                   | `'md'`           | Size applied to every avatar in the group.                                                   |
| `shape`        | `KuiAvatarShape`                  | `'circle'`       | Shape applied to every avatar in the group.                                                  |
| `imageLoading` | `'eager' \| 'lazy' \| undefined`  | `undefined`      | Native `loading` attribute of every image in the group.                                      |
| `label`        | `string`                          | `'Avatar group'` | Accessible group label.                                                                      |
| `messages`     | `Partial<KuiAvatarGroupMessages>` | -                | Text overrides for this instance (`label`, `overflow`). See [Internationalization](i18n.md). |

## Provider Defaults

Set `defaults.avatar` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    avatar: {/* options below */},
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    avatar: {/* options below */},
  }),
];
```

| Option  | Values                                          | Description                                                       |
| ------- | ----------------------------------------------- | ----------------------------------------------------------------- |
| `size`  | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | Component size. Takes precedence over the global `defaults.size`. |
| `shape` | `'circle' \| 'square'`                          | Default shape.                                                    |

Each option resolves as `local input > defaults.avatar.<option> > built-in default`. See [DI defaults](di-defaults.md).

Set `defaults.avatarGroup` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    avatarGroup: {/* options below */},
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    avatarGroup: {/* options below */},
  }),
];
```

| Option  | Values                                          | Description                                                       |
| ------- | ----------------------------------------------- | ----------------------------------------------------------------- |
| `size`  | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | Component size. Takes precedence over the global `defaults.size`. |
| `shape` | `'circle' \| 'square'`                          | Default shape.                                                    |
| `max`   | `number`                                        | Maximum avatars shown before the overflow counter.                |

Each option resolves as `local input > defaults.avatarGroup.<option> > built-in default`. See [DI defaults](di-defaults.md).

## Accessibility

- Image avatars render a native `<img>` with `alt` derived from `alt`, then `name`.
- Initials, a projected icon and the icon fallback expose `role="img"` and `aria-label`.
- Status is appended to the accessible label, for example `Nikita Repin, online`.
- The status dot is decorative.
- With `kuiAvatarOverflow` the circle has no role and no name of its own. Give the button a name that
  starts with the text it shows, and keep `size` at `md` or larger so that the target is at least 24px.
- Interactive avatars must use a native `<button>` wrapper with `aria-label`.

## Tokens

Avatar styles consume `--kui-*` variables only. Key component tokens:

- `--kui-avatar-size-*`
- `--kui-avatar-font-size-*`
- `--kui-avatar-radius-circle`
- `--kui-avatar-radius-square`
- `--kui-avatar-bg-fallback`
- `--kui-avatar-icon-color`
- `--kui-avatar-status-border`
- `--kui-avatar-status-size-*`
- `--kui-avatar-overflow-bg`
- `--kui-avatar-overflow-text`
- `--kui-avatar-p1-bg` through `--kui-avatar-p7-bg`
- `--kui-avatar-p1-fg` through `--kui-avatar-p7-fg`

Avatar loading uses the shared Skeleton primitive and `--kui-skeleton-*` tokens instead of
avatar-specific loading colors.

<!-- geometry-tokens:begin -->

## Geometry Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the scale token in the Default column.

| Token                        | Default             | Controls             |
| ---------------------------- | ------------------- | -------------------- |
| `--kui-avatar-status-radius` | `--kui-radius-full` | Status corner radius |

<!-- geometry-tokens:end -->
