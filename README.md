# dsh-context-menu

DeepSeek Harness 的右键菜单增强插件（`@dsh-plugin/dsh-context-menu`，仓库：<https://github.com/dsh-plugins/dsh-context-menu>）。

## 功能

在**已完成的 agent 输出**（回复正文或思考内容）中选中文字后右键，菜单出现 **询问agent**。
点击后，选中文字以引用块形式进入输入框，光标停在引用之后，可直接继续输入要问的内容。

未选中文字、在选区之外右键，或在自己发送的消息里右键时，不拦截浏览器默认菜单。

## 状态

| 项目 | 状态 |
| --- | --- |
| 「询问agent」菜单项（agent 输出内、有选区时） | 已实现 |
| 选中内容以引用进入输入框并聚焦光标 | 已实现 |
| 中英文案 | 已实现 |
| 其他目标（文件、目录、会话、链接）的右键增强 | 未实现 |

## 使用

1. 安装并启用插件，刷新页面。
2. 在 agent 已完成的回复里选中一句话（也可以选思考内容）。
3. 在选区内右键，菜单出现 **询问agent**。
4. 点击后输入框里出现引用块，光标在引用末尾，继续输入即可。

## 实现

- **浏览器半**（`client.js`）通过 `ctx.uiConversation.interactions.register()` 注册 `contextmenu` 手势处理器：
  只有在 `[data-text-interaction-source]` 内、有非空选区、且选区不在 `[data-message-bubble]`（用户消息气泡）内时才接管手势，
  先 `preventDefault()` 抑制原生菜单，再 `open()` 打开自己的浮层。
- 浮层渲染在 `conversation.chat.text-interaction` 这个 keyed Slot 上，key 与手势处理器 id 相同（`ask-agent`）。
  会话服务负责把它定位到鼠标位置，并在点击别处、滚动、选区变化时关闭。
- 点击菜单项调用 `inputActions.insertQuote(text)`：把选区作为引用块写入输入框，并自动聚焦、把光标停在引用之后。
  这条路径与内置的「引用文本」浮动按钮一致。
- 文案通过 `ctx.locale.register('askAgent', …)` 注册，界面只用 `--dsw-*` 主题令牌。
- **宿主半**（`index.js`）为空：本功能全部在浏览器侧完成。

## 已知限制

- 只接管 agent 输出内的选区；用户自己发送的消息保留浏览器默认菜单。
- 有选区时原生右键菜单会被替换为只含「询问agent」的菜单，因此该次右键不再提供浏览器自带的「复制」等项。
- 输入框不处于普通编辑状态（例如正在提交）时，`insertQuote` 返回 false，本次点击不写入内容。

## 许可

MIT
