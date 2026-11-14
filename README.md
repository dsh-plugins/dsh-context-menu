# dsh-context-menu

DeepSeek Harness 的右键菜单增强插件（`@dsh-plugin/dsh-context-menu`，仓库：<https://github.com/dsh-plugins/dsh-context-menu>）。

## 功能

在**已完成的 agent 输出**（回复正文或思考内容）中选中文字后右键，菜单出现 **询问agent** 与 **复制**。

- **询问agent**：选中文字以引用块形式进入输入框，光标停在引用之后，可直接继续输入要问的内容。
- **复制**：把选中文字放进剪贴板。这一项用来补回被本菜单替换掉的浏览器「复制」。

未选中文字、在选区之外右键，或在自己发送的消息里右键时，不拦截浏览器默认菜单。

## 状态

| 项目 | 状态 |
| --- | --- |
| 「询问agent」菜单项（agent 输出内、有选区时） | 已实现 |
| 选中内容以引用进入输入框并聚焦光标 | 已实现 |
| 「复制」菜单项（补回被替换的浏览器复制） | 已实现 |
| 中英文案 | 已实现 |
| 其他目标（文件、目录、会话、链接）的右键增强 | 未实现 |

## 使用

1. 安装并启用插件，刷新页面。
2. 在 agent 已完成的回复里选中一句话（也可以选思考内容）。
3. 在选区内右键，菜单出现 **询问agent**。
4. 点击后输入框里出现引用块，光标在引用末尾，继续输入即可。

## 开发

源码是 TypeScript，`tsc` 只做类型检查（`noEmit`），产物由 esbuild 打包：

```bash
pnpm install
pnpm run typecheck   # tsc -p tsconfig.json
pnpm run build       # tsc + node build.mjs → lib/index.js、lib/client.js
```

`lib/` 是构建产物并随仓库提交，安装插件时直接读它。

```
.
├── src/
│   ├── index.ts            # 宿主半：只有 apply()，不注册任何服务
│   ├── client.ts           # 浏览器半入口：loader.load + 注册
│   ├── shared.ts           # SOURCE / NS / INTERACTION_ID
│   └── client/
│       ├── api.ts          # 本地声明的 ReactLike、手势与服务类型
│       ├── interaction.ts  # 右键手势处理器与选区归属判断
│       ├── menu.ts         # 菜单组件
│       ├── locales.ts      # 中英文案
│       └── styles.ts       # 以 <style> 注入的样式表
├── lib/                    # 构建产物（index.js、client.js）
├── build.mjs               # 两个 esbuild 打包任务
├── tsconfig.json
├── cordis.patch.yml
├── locale/                 # 插件显示元数据（en/zh）
└── icon.svg
```

## 实现

- **手势**：`ctx.uiConversation.interactions.register()` 注册 `contextmenu` 处理器。只有同时满足以下条件才接管：
  选区落在 `[data-text-interaction-source]` 内（Chat 只给**已完成的** agent 消息和思考内容打这个标记）、
  有非空选区且右键点落在选区矩形内、选区不在 `[data-message-bubble]`（用户消息气泡）内、会话可写。
  满足时 `preventDefault()` 抑制原生菜单，再 `open()` 打开浮层。
- **浮层**：渲染在 `conversation.chat.text-interaction` 这个 keyed Slot 上，key 与手势 id 相同（`ask-agent`）。
  定位、滚动跟随、点别处关闭都由 Chat 的会话服务负责，插件不碰 DOM 定位。
- **询问agent**：调用 `inputActions.insertQuote(text)`——与内置「引用文本」浮动按钮同一条路径。
  它把选区作为引用块写入输入框，并自动聚焦、把光标停在引用之后。
- **复制**：调用 `navigator.clipboard.writeText(text)`，成功或失败都会关闭菜单；复制不改动选区。
  剪贴板不可用时该项只关闭菜单，不报错。
- **样式**：`src/client/styles.ts` 的字符串由 `ctx.effect` 注入为带 `data-plugin` 标记的 `<style>`，随插件卸载移除；只用 `--dsw-*` 令牌。
- **类型**：不 import 任何 Harness Client 包，`src/client/api.ts` 按运行中安装的实际接口本地声明，避免版本耦合。

## 已知限制

- 只接管 agent 输出内的选区；用户自己发送的消息保留浏览器默认菜单。
- 有选区时原生右键菜单会被替换为「询问agent」「复制」两项；浏览器自带的「全选」「在网页中搜索」等项不再出现。
- 输入框不处于普通编辑状态（例如正在提交）时，`insertQuote` 返回 false，本次点击不写入内容。

## 许可

MIT
