window.__ModuleLoader__.load({
  id: '@dsh-plugin/dsh-context-menu',
  factory() {
    return {
      inject: ['contextMenus'],
      apply() {
        // Menu contributions are registered here with ctx.contextMenus.register().
      },
    };
  },
});
