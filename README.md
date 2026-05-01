# 反应能力测试

一个基于 Cloudflare Pages 的反应能力测试应用，支持在线排行榜功能。

**在线体验**: [https://resp.tinger.host/](https://resp.tinger.host/)

## 🎮 功能特性

- ⚡ **反应时间测试**：5轮测试取平均值，准确评估你的反应能力
- 🛡️ **防作弊机制**：非绿色时点击会重新开始当前轮，防止提前点击
- 🎨 **干扰颜色循环**：随机显示多种非绿色颜色作为干扰，增加测试难度
- 🏆 **在线排行榜**：按平均时间、最快时间、最慢时间排序展示
- 📱 **响应式设计**：完美适配桌面端和移动端
- ⏰ **自动清理**：排行榜数据7天后自动过期

## 🚀 快速开始

### 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器（端口 8788）
npm run dev
```

访问 http://127.0.0.1:8788

### 部署到 Cloudflare Pages

```bash
# 部署到预览环境
npm run prev

# 部署到生产环境
npm run prod
```

## 📁 项目结构

```
├── public/                    # 静态资源（部署目录）
│   ├── index.html            # 主页面
│   ├── style.css             # 样式文件
│   ├── script.js             # 客户端逻辑
│   └── favicon.svg           # 网站图标
├── functions/                # Cloudflare Pages Functions
│   └── api/
│       └── leaderboard.js    # 排行榜 API（GET/POST）
├── .gitignore               # Git 忽略配置
├── LICENSE                  # 许可证
├── package.json             # 项目配置
├── package-lock.json        # 依赖锁定
└── wrangler-example.toml    # Cloudflare 配置模板
```

## 🔧 环境配置

1. **创建 KV 命名空间**：

```bash
wrangler kv namespace create RESP_TEST_KV
wrangler kv namespace create RESP_TEST_KV --preview
```

2. **创建 `wrangler.toml`**：

复制 `wrangler-example.toml` 为 `wrangler.toml`，并更新其中的 KV ID。

```toml
name = "resp-test"
main = "functions/"
compatibility_date = "2024-01-01"

[vars]
# 添加环境变量

[[kv_namespaces]]
binding = "KV"
id = "你的 KV 命名空间 ID"
preview_id = "你的预览 KV 命名空间 ID"
```

3. **添加自定义域名（可选）**：

在 Cloudflare Pages 项目设置中配置自定义域名。

## 🎯 测试玩法

1. 点击「开始测试」按钮
2. 等待屏幕变为**绿色**后立即点击
3. 注意：如果在变绿前点击（红色/其他颜色），本轮将重新开始
4. 完成5轮测试后，可查看你的反应时间统计
5. 输入代号上传成绩到排行榜

## 📊 排行榜功能

- **排序方式**：支持按平均时间、最快时间、最慢时间排序
- **数据保留**：成绩保留7天，自动清理过期记录
- **排名展示**：前三名分别显示金色、银色、铜色背景

## 🛠️ 技术栈

- **前端**: Vanilla JavaScript + CSS3
- **后端**: Cloudflare Pages Functions
- **存储**: Cloudflare KV Storage
- **部署**: Cloudflare Pages

## 📝 API 接口

### GET /api/leaderboard

获取排行榜数据（按平均时间升序排列，最多100条）

### POST /api/leaderboard

上传测试成绩

**请求体**:
```json
{
    "username": "玩家代号",
    "avgTime": 250,
    "minTime": 200,
    "maxTime": 300,
    "times": [250, 220, 280, 240, 260]
}
```

## 📄 许可证

MIT License
