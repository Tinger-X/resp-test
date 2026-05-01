# 反应能力测试

一个基于 Cloudflare Pages 的反应能力测试应用，支持排行榜功能。

直接测试：[https://resp.tinger.host/](https://resp.tinger.host/)。

## 功能特性

- ⚡ 反应时间测试（5轮取平均值）
- 🛡️ 防作弊机制（非绿色时点击重新开始当前轮）
- 🎨 无限循环干扰颜色
- 🏆 在线排行榜
- 📱 响应式设计

## 快速开始

### 本地开发

```bash
npm install
npm run dev
```

访问 http://127.0.0.1:8788

### 部署

```bash
npm run deploy
```

## 项目结构

```
├── public/              # 静态资源（部署目录）
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── favicon.svg
├── functions/           # Cloudflare Pages Functions
│   └── api/
│       └── leaderboard.js
├── src/                 # 源代码
├── wrangler.toml        # Cloudflare 配置
└── package.json
```

## 环境配置

1. 创建 KV 命名空间：
   ```bash
   wrangler kv namespace create RESP_TEST_KV
   wrangler kv namespace create RESP_TEST_KV --preview
   ```

2. 更新 `wrangler.toml` 中的 KV ID

3. 添加自定义域名（可选）：
   - 在 Cloudflare Pages 项目中配置自定义域名

## 技术栈

- Cloudflare Pages
- Cloudflare Workers / Functions
- Cloudflare KV Storage
- Vanilla JavaScript