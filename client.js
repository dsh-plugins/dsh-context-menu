/** Browser half: offers "Ask agent" in the right-click menu over settled agent output. */
window.__ModuleLoader__.load({
  id: '@dsh-plugin/dsh-context-menu',
  factory(require) {
    const React = require('react')
    const { Fragment, createElement: h, useEffect } = React

    const NS = 'askAgent'
    const INTERACTION_ID = 'ask-agent'
    const SOURCE_SELECTOR = '[data-text-interaction-source]'
    const USER_BUBBLE_SELECTOR = '[data-message-bubble]'

    const STYLES = `
.dsh-context-menu__menu {
  min-width: 156px;
  padding: 4px;
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l3);
  box-shadow: var(--dsw-elevation-panel);
  color: var(--dsw-alias-label-primary);
  font: var(--dsw-font-s-14);
}
.dsh-context-menu__item {
  display: block;
  box-sizing: border-box;
  width: 100%;
  padding: 6px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-context-menu__item:focus-visible {
  outline: none;
  background: var(--dsw-alias-interactive-bg-hover);
}
@media (hover: hover) {
  .dsh-context-menu__item:hover {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
`

    /**
     * Report whether the live selection belongs to agent output rather than the user's own bubble.
     * @returns whether the selection anchor sits inside an assistant or reasoning source.
     */
    function isAgentOutputSelection() {
      const selection = window.getSelection()
      const anchor = selection === null ? null : selection.anchorNode
      const element = anchor === null ? null : anchor instanceof Element ? anchor : anchor.parentElement
      const source = element === null ? null : element.closest(SOURCE_SELECTOR)
      if (source === null) return false
      return source.closest(USER_BUBBLE_SELECTOR) === null
    }

    /**
     * Render the right-click menu that hands the selected text to the composer.
     * @param props - area-local text surface, standard composer seats, and menu copy.
     * @returns the single-entry menu, or null when the conversation cannot accept a quote.
     */
    function AskAgentMenu({ readText, dismiss, clearSelection, inputActions, useSession, t }) {
      const writable = useSession(session => !session.removed
        && (session.subagent === null || session.subagent.address.mode === 'continuable'))
      useEffect(() => {
        if (!writable) dismiss()
      }, [writable, dismiss])
      if (!writable) return null
      const ask = () => {
        const text = readText()
        if (text === null) {
          dismiss()
          return
        }
        if (!inputActions.insertQuote(text)) return
        clearSelection()
        dismiss()
      }
      return h(Fragment, null,
        h('style', { key: 'styles' }, STYLES),
        h('div', { key: 'menu', className: 'dsh-context-menu__menu', role: 'menu' },
          h('button', {
            type: 'button',
            role: 'menuitem',
            className: 'dsh-context-menu__item',
            onPointerDown: event => { event.preventDefault() },
            onClick: ask,
          }, t('action.ask'))))
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'uiConversation'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, {
          zh: { 'action.ask': '询问agent' },
          en: { 'action.ask': 'Ask agent' },
        }), 'context menu: dictionaries')
        ctx.effect(() => ctx.uiConversation.interactions.register({
          id: INTERACTION_ID,
          onInteraction(request) {
            if (request.trigger !== 'contextmenu') return
            if (!request.hasSelection || request.readText() === null) return
            if (!isAgentOutputSelection()) return
            const binding = ctx.sessions.binding(request.sessionId)
            if (binding === undefined) return
            const session = binding.session.getSnapshot()
            if (session.removed || (session.subagent !== null
              && session.subagent.address.mode !== 'continuable')) return
            request.preventDefault()
            request.open()
          },
        }), 'context menu: ask-agent interaction')
        ctx.slots.inject('conversation.chat.text-interaction', () => ctx.slots.register({
          name: 'conversation.chat.text-interaction', key: INTERACTION_ID, locale: NS,
        }, AskAgentMenu))
      },
    }
  },
})
