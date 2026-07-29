export default function HomePage() {
  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
      <h1>妙记 API</h1>
      <p>后端服务运行中。可用接口：</p>
      <ul>
        <li>
          <code>GET /api/health</code> — 健康检查
        </li>
        <li>
          <code>GET /api/journals</code> — 获取记录本列表
        </li>
        <li>
          <code>GET /api/journals/:id</code> — 获取记录本详情（含日历条目）
        </li>
        <li>
          <code>POST /api/journals</code> — 创建记录本
        </li>
        <li>
          <code>POST /api/entries</code> — 创建 / 更新某日记录
        </li>
      </ul>
    </main>
  );
}
