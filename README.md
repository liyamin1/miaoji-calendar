# 妙记

日历形式的日常生活记录工具。前端为微信小程序（uni-app），后端为 Next.js + Prisma + PostgreSQL。

## 项目结构

```
miaoji/
├── client/          # uni-app 小程序前端
├── server/          # Next.js API 服务
└── docker-compose.yml
```

## 页面

| 页面 | 路径 | 说明 |
|------|------|------|
| 首页 | `pages/index/index` | 卡片形式展示历史记录 |
| 记录详情 | `pages/detail/index` | 日历形式展示某条记录的详情 |
| 记录页 | `pages/record/index` | 新建 / 编辑记录 |
| 个人信息 | `pages/profile/index` | 用户资料 |

## 快速开始

### 1. 启动数据库

```bash
docker compose up -d postgres
```

### 2. 启动后端

```bash
cd server
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run dev
```

API 默认运行在 http://localhost:3000

### 3. 启动小程序前端

```bash
cd client
npm install
npm run dev:mp-weixin
```

用微信开发者工具打开 `client/dist/dev/mp-weixin` 目录。

### 4. 一键 Docker 启动（可选）

```bash
docker compose up -d
```

## 开发说明

- 小程序 API 地址配置在 `client/utils/request.js`
- 本地开发时在微信开发者工具中勾选「不校验合法域名」
- Tab 图标占位文件在 `client/static/tab/`，可后续替换为正式设计稿
