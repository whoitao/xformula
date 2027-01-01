# XFormula Desktop 0.1.0

XFormula 桌面端首个版本：内嵌完整公式库与搜索索引，断网也能搜索并复制 LaTeX。

## 新增

- Tauri 2 桌面壳，内嵌 Web 静态导出产物（1171 条公式、搜索索引与 KaTeX 资源全部离线可用）。
- 原生剪贴板复制（Web 端自动优先走 `copy_text` 命令），支持 9 种复制格式。
- 单实例运行：重复启动聚焦已有窗口；自动记忆窗口位置与尺寸。
- 应用菜单 / 编辑菜单 / 视图菜单：关于、检查更新、自动检查更新开关、打开日志目录、清除网站数据、重新加载，以及撤销/重做/剪切/复制/粘贴/全选。
- 签名自动更新器：启动 12 秒后静默检查（最多每 24 小时一次），菜单可手动检查；Windows 采用 passive 安装模式。
- 日志与「关于」面板：显示壳版本、平台与内容版本。

## 安装说明（首期未做 OS 代码签名 / 公证）

- macOS：首次打开需在 Finder 中右键 XFormula →「打开」，或执行 `xattr -dr com.apple.quarantine /Applications/XFormula.app`。
- Windows：首次运行可能触发 Microsoft Defender SmartScreen，请点击「更多信息 → 仍要运行」。

## 已知限制

- 首期仅支持 macOS 13+（Universal）与 Windows 10/11 x64，不支持 Linux。
- 公式内容与界面随桌面版本通过签名更新器发布，网页端更新不会自动同步到桌面端。
