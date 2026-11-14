/**
 * Identity and locale facts both halves share.
 *
 * The loader registers the browser artifact under `SOURCE`, and the Chat
 * text-interaction Slot renders the menu under the same key the gesture handler
 * declares, so the id lives here rather than in either entry.
 */

/** This package's identity in the loader's module table. */
export const SOURCE = '@dsh-plugin/dsh-context-menu'

/** Locale namespace owned by the right-click menu copy. */
export const NS = 'askAgent'

/** Text-interaction id; the keyed Slot entry and the gesture handler share it. */
export const INTERACTION_ID = 'ask-agent'
