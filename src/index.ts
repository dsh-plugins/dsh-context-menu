/**
 * Host half of the context-menu bundle.
 *
 * The feature lives entirely in the browser: the Chat text-interaction surface
 * draws the menu and the composer owns the quote. This half exists so the bundle
 * patch has a Host entry to mount, and registers nothing.
 */

/** Stable Cordis plugin name. */
export const name = '@dsh-plugin/dsh-context-menu'

/** No Host service is required, so activation never waits on one. */
export function apply(): void {}
