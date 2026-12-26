import { Directive } from '@angular/core';

/**
 * Marks an `<svg>` or `<kui-icon>` inside `kui-avatar` as the picture of an entity without a photo, such
 * as a team, a bot or a project. It replaces the initials and the person silhouette, and takes the size of
 * the silhouette. A loaded image wins over it. It is decorative: the avatar is named by `alt` or `name`.
 *
 * @example
 * ```html
 * <kui-avatar name="Design team" shape="square">
 *   <kui-icon kuiAvatarIcon name="users" />
 * </kui-avatar>
 * ```
 */
@Directive({ selector: '[kuiAvatarIcon]', host: { class: 'kui-avatar__own-icon' } })
export class KuiAvatarIcon {}
