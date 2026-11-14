/**
 * The right-click gesture handler.
 *
 * Chat dispatches a `contextmenu` gesture for every right-click inside a text
 * source, and the first plugin that calls `open()` owns the surface. This one
 * takes the gesture only for a selection in agent output, and suppresses the
 * browser menu it replaces.
 */

import type { SessionBindingLike, TextInteractionDefinition, TextInteractionRequest } from './api.ts'
import { INTERACTION_ID } from '../shared.ts'

/** Elements Chat marks as offering text gestures. */
const SOURCE_SELECTOR = '[data-text-interaction-source]'

/** The user's own message bubble, which is a source but not agent output. */
const USER_BUBBLE_SELECTOR = '[data-message-bubble]'

/** What the handler needs from the plugin's context. */
export interface InteractionDeps {
  binding(sessionId: string): SessionBindingLike | undefined
}

/**
 * Report whether the live selection sits in agent output rather than the user's
 * own bubble.
 *
 * Chat marks settled assistant messages, their reasoning rows, and user bubbles
 * as sources; only the first two are output the reader can ask about.
 * @returns whether the selection anchor is inside an assistant or reasoning source.
 */
export function isAgentOutputSelection(): boolean {
  const selection = document.getSelection()
  const anchor = selection === null ? null : selection.anchorNode
  const element = anchor === null ? null : anchor instanceof Element ? anchor : anchor.parentElement
  const source = element === null ? null : element.closest(SOURCE_SELECTOR)
  if (source === null) return false
  return source.closest(USER_BUBBLE_SELECTOR) === null
}

/**
 * Build the gesture definition registered with the Conversation.
 * @param deps - Session lookup used to confirm the conversation accepts a quote.
 * @returns the definition whose id also names the Slot renderer.
 */
export function makeAskAgentInteraction(deps: InteractionDeps): TextInteractionDefinition {
  return {
    id: INTERACTION_ID,
    onInteraction(request: TextInteractionRequest): void {
      if (request.trigger !== 'contextmenu') return
      if (!request.hasSelection || request.readText() === null) return
      if (!isAgentOutputSelection()) return
      const binding = deps.binding(request.sessionId)
      if (binding === undefined) return
      const session = binding.session.getSnapshot()
      if (session.removed) return
      const subagent = session.subagent
      if (subagent !== null && subagent.address.mode !== 'continuable') return
      request.preventDefault()
      request.open()
    },
  }
}
