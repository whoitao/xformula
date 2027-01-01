# 轻量埋点（M3）

Web 端仅上报两类匿名聚合事件，不含账号、设备标识、IP 存储逻辑或 Cookie：

- `copy`：复制成功后上报，含公式 ID、学科/学段/分类、复制格式、模式、结果类型（`text` / `html` / `image`）、页面来源与语言。
- `search_no_result`：搜索词去抖后无匹配结果时上报（词条截断到 64 字符，同一会话同一词条只报一次），含 `query` 与 `lang`。

## 配置

构建 Web 时设置 `NEXT_PUBLIC_ANALYTICS_ENDPOINT`（绝对或同源 URL）。未设置时埋点完全禁用，不发起任何请求。

```bash
NEXT_PUBLIC_ANALYTICS_ENDPOINT=https://analytics.example.com/xformula/events \
NEXT_PUBLIC_SITE_URL=https://xformula.whoitao.top \
pnpm build
```

## 请求格式

- 方法：`POST`
- `Content-Type: application/json`
- 请求体：`{ "events": [ ... ] }`，客户端按 10 条或 5 秒批量发送；使用 `fetch(..., { keepalive: true })`，失败静默丢弃，不影响交互。
- 若端点跨域，需允许站点来源的 CORS `POST` 与 `Content-Type` 预检。

示例：

```json
{
  "events": [
    {
      "type": "copy",
      "formulaId": "math-0039",
      "subject": "math",
      "stage": "secondary",
      "category": "geometry",
      "format": "mathml",
      "mode": "inline",
      "kind": "html",
      "surface": "detail",
      "lang": "zh"
    },
    { "type": "search_no_result", "query": "不存在的公式", "lang": "zh" }
  ]
}
```

`surface` 取值：`home`、`collection`、`favorites`、`detail`、`detail_related`。

## 范围说明

- 埋点仅在 Web 端接入；Chrome 扩展与桌面端复用核心 `createAnalytics`，但当前未配置端点、不上报。
- 静态导出站点本身不提供接收接口，需由外部隐私友好分析服务或自建端点接收上述批量 JSON。
- 相关实现：`packages/core/src/analytics.ts`（批量/传输，可注入 transport 便于测试）、`apps/web/lib/analytics.ts`（Web 端包装与无结果去重）。
