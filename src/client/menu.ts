/**
 * The menu the Chat text-interaction surface renders.
 *
 * The surface positions and dismisses itself, so this component owns only the
 * rows: hand the captured selection to the composer as a quote, or put it on the
 * clipboard. The copy row exists because opening this menu replaces the browser
 * menu, which is where copying a selection used to live.
 */

import type { AskAgentMenuProps, ReactLike, SessionSnapshotLike } from './api.ts'
import { PREFIX } from './styles.ts'

/**
 * Report whether a Session in this state accepts a quote.
 *
 * A removed Session has no composer, and a one-shot child is read-only, so the
 * menu dismisses itself in both cases instead of offering an action that cannot
 * land.
 * @param session - the current Session snapshot.
 * @returns whether the composer accepts a quote.
 */
export function acceptsQuote(session: SessionSnapshotLike): boolean {
  if (session.removed) return false
  const subagent = session.subagent
  return subagent === null || subagent.address.mode === 'continuable'
}

/** One row of the menu: its identity, its localized label, and what selecting it does. */
interface MenuRow {
  readonly id: string
  readonly label: string
  run(): void
}

/**
 * Build the menu component.
 * @param React - the loader's React.
 * @returns the component the keyed text-interaction Slot renders.
 */
export function makeAskAgentMenu(React: ReactLike): (props: AskAgentMenuProps) => unknown {
  const h = React.createElement
  return function AskAgentMenu(props: AskAgentMenuProps): unknown {
    const { readText, dismiss, clearSelection, inputActions, useSession, t } = props
    const writable = useSession(acceptsQuote)
    React.useEffect(() => {
      if (!writable) dismiss()
    }, [writable, dismiss])
    if (!writable) return null
    const ask = (): void => {
      const text = readText()
      if (text === null) {
        dismiss()
        return
      }
      // A refused insertion means the composer is not in plain mode; the quote
      // action of the shell behaves the same and leaves the surface up.
      if (!inputActions.insertQuote(text)) return
      clearSelection()
      dismiss()
    }
    const copy = (): void => {
      const text = readText()
      const clipboard: Clipboard | undefined = navigator.clipboard
      if (text === null || clipboard === undefined) {
        dismiss()
        return
      }
      // The row closes either way, and a refusal leaves the selection untouched.
      void clipboard.writeText(text).then(() => { dismiss() }).catch(() => { dismiss() })
    }
    const rows: readonly MenuRow[] = [
      { id: 'ask', label: t('action.ask'), run: ask },
      { id: 'copy', label: t('action.copy'), run: copy },
    ]
    return h(React.Fragment, null,
      h('div', { className: `${PREFIX}-menu`, role: 'menu' },
        ...rows.map(row => h('button', {
          key: row.id,
          type: 'button',
          role: 'menuitem',
          className: `${PREFIX}-item`,
          // Keeping the selection alive matters more than focusing the row:
          // a default pointer-down would collapse the range the rows read.
          onPointerDown: (event: { preventDefault(): void }) => { event.preventDefault() },
          onClick: row.run,
        }, row.label))))
  }
}
