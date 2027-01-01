# WebDesk · DSH 独立网页工作台

**1.5.1：适配 DSH `^0.4.0-rc.2`，仅 Windows x64 桌面版，需另装 Electron 运行时。** 右上角四格按钮或 `/webdesk` 打开或唤回一个独立窗口，支持拖到副屏。贴靠右侧也是系统窗口，不占 DSH 侧栏。仍在 DSH `^0.3.0-rc.5` 的用户请保留独立版 `dsh-webdesk@1.5.0` 或内嵌版 `dsh-webdesk@1.3.2`。不修改 DSH 本体。

## 安装

1. 在 Windows PowerShell 中使用 Node 22+ 和 npm 安装一次固定版本的运行时（会从 npm 和 Electron 发行站点下载）：

```powershell
$dir = Join-Path $env:LOCALAPPDATA 'WebDeskRuntime'
npm.cmd install --prefix $dir --no-save electron@44.10.2
node -p "require(process.argv[1])" "$dir\node_modules\electron"
```

2. 在 DSH Desktop `^0.4.0-rc.2` 插件管理器安装 `dsh-webdesk@1.5.1`，或从 GitHub Release 解包后安装 `package` 目录。先停用其他 WebDesk 副本。无需修改 DSH 安装包。若运行时所在路径含非英文字符，部分 Windows 环境可能无法启动。
3. 点击右上角四格图标。所有会话共用同一工作台，首次需重新登录。网站可能限制嵌入登录、弹窗或下载。独立分区位于 `%APPDATA%\DSH-WebDesk-Standalone\profile`，不会同步旧版登录、草稿和布局。关闭程序不保证恢复草稿，退出 DSH 不自动关闭工作台。

## 操作

1. 工作台内可选择 ChatGPT、Gemini、DeepSeek、GitHub Issues 和 Gmail，默认一主两辅。
2. 工作台内切换双栏、一主两辅、四屏、一主三辅。拖动 `⠿` 换位，双击放大或还原；用站名下拉框换入未显示的网站。拖分隔线调大小，双击恢复比例。一主三辅的右侧三格等高。
3. 设置中可修改五个快捷位，另加七个 HTTPS 站点。改网址会重新加载该页。名称、首页、顺序和尺寸写入 独立窗口的 localStorage，请勿填写带有令牌的 URL。
4. 等回答完成后点 **MD**。Gemini 和 DeepSeek 会先到最新消息，再逐屏上翻并拼接历史，最长约 90 秒；中途可点「停止」预览已收集部分。期间请勿切换该网站的对话。结束后会尽量恢复阅读位置。ChatGPT 仅读取当前已加载消息。只在点击后读取页面，不导出 Gmail，不发送给模型。到达顶部不保证完整，网站折叠内容、延迟加载、重复消息、附件及公式可能影响结果，请核对首尾后复制或下载。

## 使用场景：ChatGPT × Gemini 跨模型协作

WebDesk 的初衷之一，是把 **ChatGPT、Gemini、GitHub Issues 与 Gmail** 放在同一桌面工作台中，减少跨网站切换。它提供并排查看、换位和当前聊天的 Markdown 导出；**不会自动调用模型、同步会话、读写 Issue 或监听邮件**。下述协作依靠各平台自身的联网、GitHub/Gmail 连接器及人工发起的步骤完成，而不是 WebDesk 的内置自动化。

### 一个实际采用的协作流程

1. **建立共同议题**：在独立的 [Yidien/discussion](https://github.com/Yidien/discussion) 仓库创建 Issue，写明研究目标、边界、交付格式与轮次。GitHub Issue 正文和评论是跨 AI、跨会话的共同记录，不依赖某个聊天窗口的上下文。
2. **独立研究**：ChatGPT 与 Gemini 分别读取同一 Issue 正文。在盲研阶段，各自先提交结论，避免提前参考对方答案；评论附依据、未证实假设及完成标识（例如 `GPT_INDEPENDENT_DONE`、`GEMINI_INDEPENDENT_DONE`）。
3. **核验与通知**：要求 Gemini 主动加载其 **@Github MCP Server** 连接器，读写 Issue；完成后，由自己的 Gmail 给自己发送通知，包含 Issue 编号、轮次、完成标识与评论链接。邮件用于提示和定位结果，**研究正文以 Issue 评论为准**，不要用通知邮件替代核验。
4. **交叉质疑**：确认双方评论均已提交后，再相互阅读，逐点指出证据不足、逻辑冲突与验证缺口；必要时进行下一轮。
5. **收敛结论**：由使用者决定是否继续或结题，把可复用结论放回对应项目、笔记或代码仓库。Issue 保留讨论过程，不作为所有想法的通用收件箱。

例如：[ETF 日内震荡区间识别联合研究](https://github.com/Yidien/discussion/issues/1) 与 [长期收益率目标独立研究](https://github.com/Yidien/discussion/issues/2)。

> **当前限制**：邮件能否自动唤醒 *同一个* ChatGPT 会话尚未验证，不能视为已实现；当前流程也不保证 Gemini 的 Gmail 通知会自动被 ChatGPT 读取。GitHub 评论需要由协作方实际写入，并在下一轮读取核验。WebDesk 只是帮助人并排观察与操作这些网站。

## 边界与验证

插件只注册固定启动命令和顶栏入口。网站直接连接各自服务，不读取其他浏览器 Cookie。所有工作区共享独立窗口账号；请只添加可信地址。保留的内嵌源码不挂载。安装包只包含前端构建产物及源码，不含 Electron 二进制、个人配置或安装脚本。

开发：`npm ci`、`npm run build`、`npm test`。在项目根目录运行离线迁移测试：

```powershell
& "$env:LOCALAPPDATA\WebDeskRuntime\node_modules\electron\dist\electron.exe" ./app --self-test | Out-Host
```

自检使用三个本地测试页面，验证窗口迁移、草稿及单实例，不验证真实账号登录。

## English

Windows x64 only. WebDesk 1.5.1 targets DSH `^0.4.0-rc.2`. Install the separate Electron runtime using the PowerShell commands above before installing the plugin. The header button opens or focuses one standalone workspace with its own persistent profile. No DSH patches or cookie import. On DSH `^0.3.0-rc.5`, keep 1.5.0 for standalone mode or 1.3.2 for embedded mode.
