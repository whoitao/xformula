# XFormula 桌面端发布指南

桌面端基于 Tauri 2，复用 `apps/web` 的静态导出产物（`apps/web/out`），仅原生能力与生命周期由 Rust 壳实现。发布流程参考 Snap3D 的 tag 触发草稿发布流水线。

## 一次性配置

1. **更新签名密钥**（只存 GitHub Secrets 并离线备份）：
   ```bash
   pnpm --filter @xformula/desktop tauri signer generate -w ~/.tauri/xformula.key
   ```
   - 将私钥内容（或文件内容）写入仓库 Secrets：`TAURI_SIGNING_PRIVATE_KEY`
   - 将密钥密码写入 `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`（无密码则留空）
   - 将生成的**公钥**替换 `apps/desktop/src-tauri/tauri.conf.json` 中 `plugins.updater.pubkey` 的占位值 `REPLACE_WITH_TAURI_UPDATER_PUBLIC_KEY`，并提交。
2. **更新端点**：`tauri.conf.json` 的 `plugins.updater.endpoints` 默认指向 `https://xformula.whoitao.top/desktop/latest.json`。如需修改，必须随新版客户端一起发布（旧客户端仍请求旧端点）。
3. **仓库与 Release**：流水线使用 `github.com/whoitao/xformula` 的 Releases 存放安装包与清单，仓库需为公开仓库（或改用自有对象存储/CDN 并同步修改 `scripts/desktop-manifest.mjs` 的下载地址前缀与 `/desktop/[asset]` 数据源）。
4. **站点域名**：部署时设置 `NEXT_PUBLIC_SITE_URL`（默认 `https://xformula.whoitao.top`），`/download`、`hreflang`、sitemap 与 `/desktop/[asset]` 均基于该变量。

## 发版步骤

1. 更新版本号（桌面端 `apps/desktop/package.json`，Changesets 管理）：
   ```bash
   pnpm --filter @xformula/desktop exec changeset version   # 或手动修改 package.json
   node scripts/sync-desktop-version.mjs
   node scripts/check-desktop-version.mjs desktop-vX.Y.Z
   ```
2. 更新 `docs/desktop-release-notes.md`（供 GitHub Release 与 `latest.json` / `desktop.json` 复用）。
3. 提交并打 tag 推送：
   ```bash
   git commit -am "chore(desktop): release vX.Y.Z"
   git tag desktop-vX.Y.Z
   git push origin main desktop-vX.Y.Z
   ```
4. 流水线 `.github/workflows/desktop.yml` 自动执行：
   - `check-desktop-version.mjs` 校验 tag 与 package / tauri.conf / Cargo.toml / Cargo.lock 一致；
   - 创建 **draft** Release；
   - 矩阵构建：`macos-15` × 2（`--target aarch64-apple-darwin` 与 `--target x86_64-apple-darwin`，分架构出包）与 `windows-latest`（NSIS），上传安装包、`.app.tar.gz` 与 `.sig`；
   - 生成 `latest.json`（Tauri 更新清单）与 `desktop.json`（官网下载页清单）并回传 Release。
5. 人工审阅草稿资产（macOS `XFormula_X.Y.Z_aarch64.dmg` / `XFormula_X.Y.Z_x64.dmg` 与各自 `.app.tar.gz` / `.sig`，Windows `*-setup.exe` / `.sig`，两份 manifest），确认后手动 **Publish**。
6. 发布后刷新站点下载数据（流水线自动完成）：
   - `manifest` 任务的 `Sync site snapshots` 步骤把 `latest.json` / `desktop.json` 提交为 `apps/web/data/desktop/latest.json` 与 `apps/web/data/desktop/releases.json`，提交到 main 会自动触发 Vercel 生产构建。
   - 静态导出的 `/desktop/[asset]` 路由直接读取仓库内这两份快照，因此构建过程不再依赖 GitHub 网络。
   - 打开 `/download` 核对版本号、大小与 SHA256 与 Release 资产一致（`sha256sum` / `shasum -a 256`）。
   - 验证 `https://<域名>/desktop/latest.json` 与 `https://<域名>/desktop/releases.json` 可访问。

## 回滚

- **草稿期发现问题**：删除草稿 Release 与 tag（`git push origin :refs/tags/desktop-vX.Y.Z`），修复后重发。
- **已发布但尚未有用户升级**：在该 Release 设为 prerelease（`releases/latest` 自动回退到上一稳定版），修复后发布更高版本。
- **已有用户升级**：只能发布更高版本修复，Tauri 更新器不支持降级。

## 已知限制

- 首期不做 OS 代码签名 / 公证：macOS 首次需右键「打开」（或 `xattr -dr com.apple.quarantine`），Windows 可能触发 SmartScreen；下载页与发布说明已写明步骤。
- 首期仅支持 macOS 13+（Apple Silicon `aarch64` 与 Intel `x64` 各一个包）与 Windows 10/11 x64（自动补装 WebView2 Bootstrapper），不支持 Linux。
- macOS 不再出 Universal 单包：Universal 会把内嵌 Web 资产与 Rust 代码各存两份，安装包体积接近翻倍（实测 99.4 MB vs 单架构约 50 MB）。
- 桌面端内嵌静态站，公式内容与界面更新随桌面版本经签名更新器发布，网页部署不会直接影响桌面端。
- 静态导出站点无法做运行时反向代理：`/desktop/latest.json`、`/desktop/releases.json` 读取仓库内快照 `apps/web/data/desktop/*.json`，发版流水线自动提交更新；手工发布 Release 时需同步更新这两份文件。

## 检查清单

- [ ] `apps/desktop/package.json` 版本与 `docs/desktop-release-notes.md` 标题一致
- [ ] `node scripts/sync-desktop-version.mjs` 已执行，`node scripts/check-desktop-version.mjs desktop-vX.Y.Z` 通过
- [ ] `plugins.updater.pubkey` 已替换为正式公钥（非占位值），Secrets 已配置
- [ ] 草稿 Release 资产齐全：macOS `aarch64` / `x64` 两个 `.dmg` 与各自 `.app.tar.gz`、`.sig`；Windows `*-setup.exe`、`.sig`；`latest.json`、`desktop.json`
- [ ] 下载页 SHA256 与 Release 资产一致
- [ ] 安装后断网可搜索并复制；重启保留窗口位置；重复启动聚焦已有窗口
- [ ] 从上一版本升级：签名验真、版本号变化、重启后数据保留
- [ ] `https://<域名>/desktop/latest.json` 与 `/desktop/releases.json` 返回最新版本
- [ ] 首次打开步骤（macOS 右键打开 / Windows SmartScreen）已在下载页与说明中
