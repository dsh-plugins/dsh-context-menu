/**
 * Every string the right-click menu shows.
 *
 * The menu is short enough that one key per language covers it: the plugin's own
 * action, and the copy row that replaces the browser item the menu displaces.
 */

/** The menu's dictionaries, keyed by locale. */
export const DICTS: Record<string, Record<string, string>> = {
  zh: {
    'action.ask': '询问agent',
    'action.copy': '复制',
  },
  en: {
    'action.ask': 'Ask agent',
    'action.copy': 'Copy',
  },
}
