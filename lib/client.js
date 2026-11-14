"use strict";
(() => {
  // src/shared.ts
  var SOURCE = "@dsh-plugin/dsh-context-menu";
  var NS = "askAgent";
  var INTERACTION_ID = "ask-agent";

  // src/client/interaction.ts
  var SOURCE_SELECTOR = "[data-text-interaction-source]";
  var USER_BUBBLE_SELECTOR = "[data-message-bubble]";
  function isAgentOutputSelection() {
    const selection = document.getSelection();
    const anchor = selection === null ? null : selection.anchorNode;
    const element = anchor === null ? null : anchor instanceof Element ? anchor : anchor.parentElement;
    const source = element === null ? null : element.closest(SOURCE_SELECTOR);
    if (source === null) return false;
    return source.closest(USER_BUBBLE_SELECTOR) === null;
  }
  function makeAskAgentInteraction(deps) {
    return {
      id: INTERACTION_ID,
      onInteraction(request) {
        if (request.trigger !== "contextmenu") return;
        if (!request.hasSelection || request.readText() === null) return;
        if (!isAgentOutputSelection()) return;
        const binding = deps.binding(request.sessionId);
        if (binding === void 0) return;
        const session = binding.session.getSnapshot();
        if (session.removed) return;
        const subagent = session.subagent;
        if (subagent !== null && subagent.address.mode !== "continuable") return;
        request.preventDefault();
        request.open();
      }
    };
  }

  // src/client/locales.ts
  var DICTS = {
    zh: {
      "action.ask": "\u8BE2\u95EEagent",
      "action.copy": "\u590D\u5236"
    },
    en: {
      "action.ask": "Ask agent",
      "action.copy": "Copy"
    }
  };

  // src/client/styles.ts
  var PREFIX = "dcm";
  var MENU_STYLES = `
.dcm-menu {
  box-sizing: border-box;
  min-width: 156px;
  padding: 4px;
  border-radius: 10px;
  corner-shape: round;
  background: var(--dsw-alias-bg-layer-2);
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l3);
  box-shadow: var(--dsw-elevation-panel);
  color: var(--dsw-alias-label-primary);
  font: var(--dsw-font-s-14);
}

.dcm-item {
  display: block;
  box-sizing: border-box;
  width: 100%;
  padding: 6px 10px;
  border: 0;
  border-radius: 6px;
  corner-shape: round;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  white-space: nowrap;
  cursor: pointer;
}

.dcm-item:focus-visible {
  outline: none;
  background: var(--dsw-alias-interactive-bg-hover);
}

@media (hover: hover) {
  .dcm-item:hover {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
`;

  // src/client/menu.ts
  function acceptsQuote(session) {
    if (session.removed) return false;
    const subagent = session.subagent;
    return subagent === null || subagent.address.mode === "continuable";
  }
  function makeAskAgentMenu(React) {
    const h = React.createElement;
    return function AskAgentMenu(props) {
      const { readText, dismiss, clearSelection, inputActions, useSession, t } = props;
      const writable = useSession(acceptsQuote);
      React.useEffect(() => {
        if (!writable) dismiss();
      }, [writable, dismiss]);
      if (!writable) return null;
      const ask = () => {
        const text = readText();
        if (text === null) {
          dismiss();
          return;
        }
        if (!inputActions.insertQuote(text)) return;
        clearSelection();
        dismiss();
      };
      const copy = () => {
        const text = readText();
        const clipboard = navigator.clipboard;
        if (text === null || clipboard === void 0) {
          dismiss();
          return;
        }
        void clipboard.writeText(text).then(() => {
          dismiss();
        }).catch(() => {
          dismiss();
        });
      };
      const rows = [
        { id: "ask", label: t("action.ask"), run: ask },
        { id: "copy", label: t("action.copy"), run: copy }
      ];
      return h(
        React.Fragment,
        null,
        h(
          "div",
          { className: `${PREFIX}-menu`, role: "menu" },
          ...rows.map((row) => h("button", {
            key: row.id,
            type: "button",
            role: "menuitem",
            className: `${PREFIX}-item`,
            // Keeping the selection alive matters more than focusing the row:
            // a default pointer-down would collapse the range the rows read.
            onPointerDown: (event) => {
              event.preventDefault();
            },
            onClick: row.run
          }, row.label))
        )
      );
    };
  }

  // src/client.ts
  var loader = globalThis.__ModuleLoader__;
  function installStyles(ctx) {
    ctx.effect(() => {
      if (typeof document === "undefined") return;
      const tag = document.createElement("style");
      tag.dataset.plugin = SOURCE;
      tag.dataset.pluginCss = `${SOURCE}/menu.css`;
      tag.textContent = MENU_STYLES;
      document.head.appendChild(tag);
      return () => {
        tag.remove();
      };
    }, "context-menu: menu.css");
  }
  loader.load({
    id: SOURCE,
    factory(requireModule) {
      const React = requireModule("react");
      const AskAgentMenu = makeAskAgentMenu(React);
      return {
        inject: ["slots", "locale", "sessions", "uiConversation"],
        apply(ctx) {
          ctx.effect(() => ctx.locale.register(NS, DICTS), "context-menu: dictionaries");
          installStyles(ctx);
          ctx.effect(() => ctx.uiConversation.interactions.register(makeAskAgentInteraction({
            binding: (sessionId) => ctx.sessions.binding(sessionId)
          })), "context-menu: ask-agent interaction");
          ctx.slots.inject("conversation.chat.text-interaction", () => ctx.slots.register({
            name: "conversation.chat.text-interaction",
            key: INTERACTION_ID,
            locale: NS
          }, AskAgentMenu));
        }
      };
    }
  });
})();
