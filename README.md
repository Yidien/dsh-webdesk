# WebDesk · DSH 网页工作台

在 DeepSeek Harness 桌面版的右侧同时查看几个网站。左边切换 DSH 会话，右边复用已经打开的页面。适合把一条主对话、另一家模型的讨论和 GitHub Issue 放在一起对照。

**同一桌面窗口中的所有会话和工作区共享页面**，包括已登录的内容。用于不同客户或账号时请勿把工作区当作隔离边界。收起右栏只隐藏页面，不会退出账号。

## 安装

面向 DSH Desktop `^0.3.0-rc.5`，基于 Windows 桌面环境开发。下载 [Release](https://github.com/Yidien/dsh-webdesk/releases) 中的 `.tgz` 并解压，在插件管理器中安装包含 `package.json` 的 `package` 目录，保留该目录。也可以直接安装克隆的仓库根目录。无需构建。已装本地试用版的用户请先停用旧版，避免重复注册。

## 操作

1. 会话右上角选择 ChatGPT、Gemini、DeepSeek、GitHub Issues、Gmail，或直接点三格图标。默认三格是左侧主位和右侧两格。布局使用当前顺序的前几个站点，Gmail 默认不会随四屏打开。
2. 工作台内切换双栏、一主两辅、四屏、一主三辅。拖动 `⠿` 换位，双击放大或还原；用站名下拉框换入未显示的网站。拖分隔线调大小，双击恢复比例。一主三辅的右侧三格等高。
3. 设置中可修改五个快捷位，另加七个 HTTPS 站点。改网址会重新加载该页。名称、首页、顺序和尺寸写入 DSH 当前来源的 localStorage，请勿填写带有令牌的 URL。
4. 在支持的聊天页点 **MD**，核对纯文本预览后下载或复制。只在点击时借助桌面 WebView 读取 ChatGPT、Gemini 或 DeepSeek 当前已加载的消息 DOM，不导出 Gmail。滚动加载、页面改版、附件、公式和流式输出可能导致缺漏；下载受限时请复制。预览不发送给模型。

## 边界与验证

- 使用 DSH 桌面浏览器桥接和首次打开时的工作区分区，不读取系统浏览器 Cookie，不持久化登录。退出应用或重载可能丢失页面；网站可能拒绝嵌入登录。普通浏览器版仅降级为右栏浏览器标签，不能保证跨站嵌入。
- 第三方网页直接访问各自服务。插件无后台采集、宿主命令、安装脚本、原生程序或运行时依赖。旧版独立伴随窗口不包含在公开包中。
- `npm test` 检查脚本语法、地址、布局交换和导出范围，不替代真实账号、下载及跨会话切换测试。遇到兼容问题请附 DSH 版本、系统、布局及脱敏错误，不要粘贴登录数据。

## English

WebDesk is a community plugin for DeepSeek Harness Desktop. Install the unpacked release or repository folder in Plugin Manager. Open the session header icons to compare up to four sites, drag to swap, resize dividers, or preview loaded chat messages as Markdown. All sessions and workspaces in one window share the same pages and sign-in context. Use only trusted HTTPS home pages. Site compatibility, full chat history and sign-in persistence are not guaranteed. No native launcher or install scripts.
