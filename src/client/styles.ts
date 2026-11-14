/**
 * Every rule this bundle draws, as one string.
 *
 * A dynamic client bundle cannot import CSS Modules, so the sheet is injected as
 * a `<style>` element owned by the plugin's effect and removed with it. Only
 * `--dsw-*` tokens are used, so light and dark themes follow the shell.
 */

/** Class prefix every rule and element of this bundle shares. */
export const PREFIX = 'dcm'

/** The menu's stylesheet. */
export const MENU_STYLES = `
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
`
