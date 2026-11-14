/**
 * Every string the right-click menu shows.
 *
 * The label is the whole surface, so there is one key per language rather than a
 * namespace of fragments.
 */

/** The menu's dictionaries, keyed by locale. */
export const DICTS: Record<string, Record<string, string>> = {
  zh: {
    'action.ask': '询问agent',
  },
  en: {
    'action.ask': 'Ask agent',
  },
}
