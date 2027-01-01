# XFormula Desktop 0.1.1

macOS 改为按架构分包，安装包体积约减半；功能与 0.1.0 一致。

## 变化

- macOS 分架构发布：Apple Silicon（`aarch64`）与 Intel（`x64`）各一个安装包，单包体积约 50 MB（此前 Universal 单包约 99 MB）。
- 更新器按架构分发：`latest.json` 分别提供 `darwin-aarch64` 与 `darwin-x86_64` 键，已装 0.1.0 的机器可直接升级。
- 下载页 macOS 两个条目分别标注 Apple Silicon / Intel。

## 安装说明（首期未做 OS 代码签名 / 公证）

- macOS：请选择与机型匹配的安装包（Apple 芯片选 Apple Silicon，Intel 选 Intel）；首次打开需在 Finder 中右键 XFormula →「打开」，或执行 `xattr -dr com.apple.quarantine /Applications/XFormula.app`。
- Windows：首次运行可能触发 Microsoft Defender SmartScreen，请点击「更多信息 → 仍要运行」。

## 已知限制

- 支持 macOS 13+（Apple Silicon / Intel）与 Windows 10/11 x64，不支持 Linux。
- 公式内容与界面随桌面版本通过签名更新器发布，网页端更新不会自动同步到桌面端。
