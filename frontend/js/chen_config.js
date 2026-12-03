/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：Supabase 连接配置。填入项目的 URL 与 anon key 后，页面将自动从云端数据库读取数据；
      留空时自动降级为本地模拟数据（chen_data.js），方便离线演示。
*/

window.CHEN_CONFIG = {
  chen_supabase_url: "https://azxwijlgacnfdukxzxoq.supabase.co",
  chen_supabase_anon_key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6eHdpamxnYWNuZmR1a3h6eG9xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MDY1MTQsImV4cCI6MjExMDk4MjUxNH0.SSUyEcdwXNP5LBSVQ-O2W_8dINUTI0JK3Ps2nJXOG1U",
  /* AI 简历诊断代理（Supabase Edge Function），密钥只保存在服务端环境变量中 */
  chen_llm_function: "chen_ai_review",
  chen_llm_model: "deepseek-ai/DeepSeek-V4-Flash",
  chen_tables: {
    jobs: "chen_jobs",
    companies: "chen_companies",
    categories: "chen_categories",
    students: "chen_students",
    applications: "chen_applications"
  }
};
