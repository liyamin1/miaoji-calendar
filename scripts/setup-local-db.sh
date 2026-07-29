#!/bin/bash
# 妙记 · 本地 PostgreSQL 环境初始化
# 用法：在项目根目录执行  bash scripts/setup-local-db.sh

set -e

# 加载 Homebrew（Apple Silicon / Intel）
if [ -x /opt/homebrew/bin/brew ]; then
  eval "$(/opt/homebrew/bin/brew shellenv)"
elif [ -x /usr/local/bin/brew ]; then
  eval "$(/usr/local/bin/brew shellenv)"
fi

if ! command -v brew >/dev/null 2>&1; then
  echo "❌ 未检测到 Homebrew，请先安装："
  echo '   /bin/zsh -c "$(curl -fsSL https://brew-cn.mintimate.cn/install)"'
  echo "   安装完成后重新运行本脚本。"
  exit 1
fi

echo "→ 安装 PostgreSQL 16..."
brew install postgresql@16

echo "→ 启动 PostgreSQL 服务..."
brew services start postgresql@16

PG_BIN="$(brew --prefix postgresql@16)/bin"
export PATH="$PG_BIN:$PATH"

echo "→ 等待服务就绪..."
sleep 3

echo "→ 创建用户与数据库..."
psql postgres -tc "SELECT 1 FROM pg_roles WHERE rolname='miaoji'" | grep -q 1 || \
  psql postgres -c "CREATE USER miaoji WITH PASSWORD 'miaoji' CREATEDB;"

psql postgres -tc "SELECT 1 FROM pg_database WHERE datname='miaoji'" | grep -q 1 || \
  psql postgres -c "CREATE DATABASE miaoji OWNER miaoji;"

echo ""
echo "✅ PostgreSQL 已就绪"
echo "   连接串: postgresql://miaoji:miaoji@localhost:5433/miaoji"
echo ""
echo "下一步："
echo "   cd .. && docker compose up -d postgres   # 推荐，端口 5433（避免与本机 PostgreSQL 冲突）"
echo "   cd server"
echo "   npx prisma migrate deploy"
echo "   npm run dev"
