/**
 * The one-entry menu the Chat text-interaction surface renders.
 *
 * The surface positions and dismisses itself, so this component owns only the
 * label and the click: hand the captured selection to the composer as a quote,
 * which focuses the editor and leaves the caret after the quote so the reader
 * keeps typing.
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
    return h(React.Fragment, null,
      h('div', { className: `${PREFIX}-menu`, role: 'menu' },
        h('button', {
          type: 'button',
          role: 'menuitem',
          className: `${PREFIX}-item`,
          // Keeping the selection alive matters more than focusing the button:
          // a default pointer-down would collapse the range the quote reads.
          onPointerDown: (event: { preventDefault(): void }) => { event.preventDefault() },
          onClick: ask,
        }, t('action.ask'))))
  }
}
