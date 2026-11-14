# dsh-context-menu

DeepSeek Harness 的右键菜单增强插件（`@dsh-plugin/dsh-context-menu`，仓库：<https://github.com/dsh-plugins/dsh-context-menu>）。

当前是**空壳脚手架**：包清单、Cordis 补丁、宿主半与浏览器半模块、中英文本地化与图标都已就位，但尚未注册任何菜单项。
安装并启用后不会改变任何现有右键菜单。

## 状态

| 项目 | 状态 |
| --- | --- |
| 包骨架（清单 / 补丁 / 导出 / 本地化 / 图标） | 已完成 |
| 浏览器半接入 `contextMenus` 服务 | 已声明依赖，未注册贡献 |
| 具体菜单项与操作 | 待实现 |

## 结构

```
.
├── package.json        # 包清单：bundle 补丁与 dsh.client 声明
├── cordis.patch.yml    # 插入插件行
├── index.js            # 宿主半：apply() 占位
├── client.js           # 浏览器半：模块加载器工厂，apply() 占位
├── locale/en.json      # 英文显示元数据
├── locale/zh.json      # 中文显示元数据
├── icon.svg            # 插件图标
└── AGENTS.md           # 仓库协作约定
```

## 开发

右键菜单的扩展点在 `@deepseek-ai/dsh-client-ui-context-menu`：浏览器半声明 `inject: ['contextMenus']`，
在 `apply` 内用 `ctx.effect(() => ctx.contextMenus.register({ id, target, order, resolve }))` 注册贡献，
`resolve` 返回带稳定 ID 的本地化操作。目标族（`session`、`file`、`directory`、`url`、`image`、`tab`）由该包定义，
新增目标族需要对其 `/client` 类型做声明合并。

本仓库当前只保留接线位置，未添加任何 `register` 调用。

## 许可

MIT
