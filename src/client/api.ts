/**
 * Types the browser half needs, declared locally.
 *
 * No Harness Client package is imported: React arrives from the loader's module
 * table, and every service face below is the share of the running installation
 * this bundle calls. A version skew therefore surfaces as a runtime absence in
 * one place instead of as a build break against a peer's typings.
 */

/** One localized lookup, read against the active locale at call time. */
export type Translate = (key: string, params?: Record<string, unknown>) => string

/** The constructors and hooks this bundle uses from the loader's React. */
export interface ReactLike {
  readonly Fragment: unknown
  createElement(type: unknown, props?: unknown, ...children: unknown[]): unknown
  useEffect(effect: () => (() => void) | void, dependencies: readonly unknown[]): void
}

/** Browser gesture kinds the Conversation offers to text-interaction consumers. */
export type TextInteractionTrigger = 'selection' | 'contextmenu'

/** Synchronous browser gesture; reading text does not imply source-data offsets. */
export interface TextInteractionGesture {
  readonly trigger: TextInteractionTrigger
  readonly hasSelection: boolean
  readText(): string | null
  preventDefault(): void
}

/** Scoped gesture offered to one registered plugin. */
export interface TextInteractionRequest extends TextInteractionGesture {
  readonly sessionId: string
  open(): void
}

/** One consumer whose id also names its keyed Slot renderer. */
export interface TextInteractionDefinition {
  readonly id: string
  onInteraction(request: TextInteractionRequest): void
}

/** The Session facts this bundle reads. */
export interface SessionSnapshotLike {
  readonly removed: boolean
  readonly subagent: { readonly address: { readonly mode: string } } | null
}

/** Selector hook over one Session snapshot. */
export type UseSession = <T>(selector: (session: SessionSnapshotLike) => T) => T

/** Stable public input actions; only quote insertion is used here. */
export interface InputActionsLike {
  /**
   * Insert one nonblank quote.
   * @param text - selected text; the sent message carries it as a Markdown blockquote.
   * @param summary - readable display shown in the composer instead of `text`.
   * @returns whether editing accepted it.
   */
  insertQuote(text: string, summary?: unknown): boolean
}

/** Props the Chat text-interaction surface hands the menu. */
export interface AskAgentMenuProps {
  readonly trigger: TextInteractionTrigger
  readonly readText: () => string | null
  readonly dismiss: () => void
  readonly clearSelection: () => void
  readonly inputActions: InputActionsLike
  readonly useSession: UseSession
  readonly t: Translate
}

/** Options of one keyed Slot registration. */
export interface SlotRegistration {
  readonly name: string
  readonly key?: string
  readonly order?: number
  readonly locale?: string
}

/** One Session binding, as the menu's admission check reads it. */
export interface SessionBindingLike {
  readonly session: { getSnapshot(): SessionSnapshotLike }
}

/** Restricted Cordis context face of this dynamic client bundle. */
export interface AskAgentContext {
  effect(setup: () => (() => void) | void, label?: string): () => void
  locale: {
    register(ns: string, dicts: Record<string, Record<string, string>>): () => void
  }
  uiConversation: {
    interactions: {
      register(definition: TextInteractionDefinition): () => void
    }
  }
  slots: {
    inject(key: string, callback: () => (() => void) | Iterable<() => void>): () => void
    register(options: SlotRegistration, component: unknown): () => void
  }
  sessions: {
    binding(sessionId: string): SessionBindingLike | undefined
  }
}
