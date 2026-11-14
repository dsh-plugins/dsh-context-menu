/**
 * Client half of the context-menu bundle.
 *
 * One extension point, reached through two registrations that share an id:
 *
 * - `uiConversation.interactions.register` takes the right-click gesture when a
 *   selection sits in agent output, suppresses the browser menu it replaces, and
 *   opens the surface.
 * - `conversation.chat.text-interaction` draws that surface under the same key,
 *   so Chat mounts exactly the component belonging to the handler that opened it.
 *
 * The click hands the captured text to `inputActions.insertQuote`, the same path
 * the shell's own quote button takes: the text enters the composer as a quote,
 * the editor takes focus, and the caret lands after the quote.
 *
 * No Harness Client package is loaded as a module. React arrives from the
 * shell's module table, and the stylesheet is injected as a `<style>` element
 * the plugin's effect owns.
 */

import { INTERACTION_ID, NS, SOURCE } from './shared.ts'
import type { AskAgentContext, ReactLike } from './client/api.ts'
import { makeAskAgentInteraction } from './client/interaction.ts'
import { DICTS } from './client/locales.ts'
import { makeAskAgentMenu } from './client/menu.ts'
import { MENU_STYLES } from './client/styles.ts'

/** The bundle's loader entry point, absent from the standard DOM typings. */
interface ModuleLoaderHost {
  __ModuleLoader__: {
    load(registration: { id: string; factory: (require: (name: string) => unknown) => unknown }): void
  }
}

const loader = (globalThis as unknown as ModuleLoaderHost).__ModuleLoader__

/**
 * Mount the stylesheet as a `<style>` element the plugin's effect owns, so a
 * disabled or reloaded plugin leaves no rules behind.
 * @param ctx - the bundle's context.
 */
function installStyles(ctx: AskAgentContext): void {
  ctx.effect(() => {
    if (typeof document === 'undefined') return
    const tag = document.createElement('style')
    tag.dataset.plugin = SOURCE
    tag.dataset.pluginCss = `${SOURCE}/menu.css`
    tag.textContent = MENU_STYLES
    document.head.appendChild(tag)
    return () => { tag.remove() }
  }, 'context-menu: menu.css')
}

loader.load({
  id: SOURCE,
  factory(requireModule) {
    const React = requireModule('react') as ReactLike
    const AskAgentMenu = makeAskAgentMenu(React)

    return {
      inject: ['slots', 'locale', 'sessions', 'uiConversation'],
      apply(ctx: AskAgentContext) {
        ctx.effect(() => ctx.locale.register(NS, DICTS), 'context-menu: dictionaries')
        installStyles(ctx)
        ctx.effect(() => ctx.uiConversation.interactions.register(makeAskAgentInteraction({
          binding: sessionId => ctx.sessions.binding(sessionId),
        })), 'context-menu: ask-agent interaction')
        ctx.slots.inject('conversation.chat.text-interaction', () => ctx.slots.register({
          name: 'conversation.chat.text-interaction',
          key: INTERACTION_ID,
          locale: NS,
        }, AskAgentMenu))
      },
    }
  },
})
