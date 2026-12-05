﻿﻿﻿/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：统一数据接口层。所有方法返回 { code, message, data }，优先访问 Supabase，
      失败或未配置时自动降级为本地模拟数据；登录、后台 CRUD、统计通过数据库函数完成。
*/

(function () {
  "use strict";

  const CHEN_CFG = window.CHEN_CONFIG || {};
  const CHEN_TABLES = CHEN_CFG.chen_tables || {};
  let chen_client = null;
  let chen_source = "local";

  function chen_ok(data, message) {
    return { code: 0, message: message || "ok", data: data === undefined ? null : data };
  }

  function chen_fail(code, message, err) {
    if (err) console.error("chen_api:", message, err);
    else console.error("chen_api:", message);
    return { code: code, message: message, data: null };
  }

  function chen_normalizeRow(row) {
    const out = {};
    Object.keys(row || {}).forEach(function (k) {
      out[k.indexOf("chen_") === 0 ? k.slice(5) : k] = row[k];
    });
    return out;
  }

  function chen_normalizeList(rows) {
    return (rows || []).map(chen_normalizeRow);
  }

  function chen_getClient() {
    if (chen_client) return chen_client;
    if (!CHEN_CFG.chen_supabase_url || !CHEN_CFG.chen_supabase_anon_key) {
      console.warn("chen_api: 未配置 Supabase，使用本地模拟数据");
      return null;
    }
    if (!window.supabase || !window.supabase.createClient) {
      console.error("chen_api: supabase-js 未加载");
      return null;
    }
    chen_client = window.supabase.createClient(CHEN_CFG.chen_supabase_url, CHEN_CFG.chen_supabase_anon_key);
    console.log("chen_api: Supabase 客户端已创建", CHEN_CFG.chen_supabase_url);
    return chen_client;
  }

  function chen_tableName(key) {
    return CHEN_TABLES[key] || key;
  }

  function chen_local(key) {
    const table = chen_tableName(key);
    return ((window.CHEN_DATA && window.CHEN_DATA[table]) || []).slice();
  }

  function chen_sourceName() {
    return chen_source;
  }

  /* ---------- 公共数据读取 ---------- */

  async function chen_selectAll(key) {
    const client = chen_getClient();
    const table = chen_tableName(key);
    if (client) {
      try {
        const { data, error } = await client.from(table).select("*");
        if (error) throw error;
        if (Array.isArray(data) && data.length) {
          chen_source = "supabase";
          console.log("chen_api: 读取 " + table + " 成功，" + data.length + " 条", data);
          return chen_normalizeList(data);
        }
        console.warn("chen_api: " + table + " 暂无数据，使用本地模拟数据");
      } catch (err) {
        console.error("chen_api: 读取 " + table + " 失败，使用本地模拟数据", err);
      }
    }
    const local = chen_local(key);
    console.log("chen_api: 本地模拟数据 " + table + "（" + local.length + " 条）");
    return local;
  }

  async function chen_loadAll() {
    const result = await Promise.all([
      chen_selectAll("jobs"),
      chen_selectAll("companies"),
      chen_selectAll("categories"),
      chen_selectAll("students"),
      chen_selectAll("applications")
    ]);
    return {
      jobs: result[0],
      companies: result[1],
      categories: result[2],
      students: result[3],
      applications: result[4]
    };
  }

  function chen_paginate(list, page, size) {
    const p = Math.max(1, Number(page) || 1);
    const s = Math.max(1, Number(size) || 8);
    return {
      total: list.length,
      page: p,
      size: s,
      list: list.slice((p - 1) * s, (p - 1) * s + s)
    };
  }

  async function chen_jobList(options) {
    const o = options || {};
    const all = await chen_selectAll("jobs");
    let list = all.filter(function (j) {
      if (o.city && j.city !== o.city) return false;
      if (o.category && j.category !== o.category) return false;
      if (o.job_type && j.job_type !== o.job_type) return false;
      if (o.degree && j.degree !== o.degree) return false;
      if (o.keyword) {
        const kw = String(o.keyword).toLowerCase();
        const text = [j.title, j.company_name, j.category, j.city, (j.tags || []).join(" ")].join(" ").toLowerCase();
        if (text.indexOf(kw) === -1) return false;
      }
      return true;
    });
    if (o.sort === "newest") list = list.slice().sort((a, b) => (a.publish_time < b.publish_time ? 1 : -1));
    else if (o.sort === "salary") list = list.slice().sort((a, b) => b.salary_max - a.salary_max);
    return chen_ok(chen_paginate(list, o.page, o.size));
  }

  async function chen_jobDetail(id) {
    const all = await chen_selectAll("jobs");
    const job = all.find((j) => Number(j.id) === Number(id));
    if (!job) return chen_fail(404, "未找到该职位");
    return chen_ok(job);
  }

  async function chen_companyList(options) {
    const o = options || {};
    const all = await chen_selectAll("companies");
    const list = all.filter(function (c) {
      if (o.industry && c.industry !== o.industry) return false;
      if (o.keyword) {
        const kw = String(o.keyword).toLowerCase();
        const text = [c.name, c.industry, c.city, (c.tags || []).join(" ")].join(" ").toLowerCase();
        if (text.indexOf(kw) === -1) return false;
      }
      return true;
    });
    return chen_ok(chen_paginate(list, o.page, o.size));
  }

  async function chen_companyDetail(id) {
    const all = await chen_selectAll("companies");
    const company = all.find((c) => Number(c.id) === Number(id));
    if (!company) return chen_fail(404, "未找到该企业");
    return chen_ok(company);
  }

  /* ---------- 登录 / 注册 / 鉴权（数据库函数） ---------- */

  async function chen_rpc(name, params) {
    const client = chen_getClient();
    if (!client) return chen_fail(503, "未连接数据库，无法调用接口 " + name);
    try {
      const { data, error } = await client.rpc(name, params || {});
      if (error) throw error;
      console.log("chen_api: RPC " + name + " 返回", data);
      return data || chen_fail(500, "接口 " + name + " 无返回数据");
    } catch (err) {
      return chen_fail(500, "接口 " + name + " 调用失败：" + (err.message || err), err);
    }
  }

  async function chen_login(email, password) {
    return chen_rpc("chen_login", { p_email: email, p_password: password });
  }

  async function chen_register(payload) {
    const p = payload || {};
    return chen_rpc("chen_register", {
      p_email: p.email,
      p_password: p.password,
      p_name: p.name,
      p_school: p.school || "",
      p_major: p.major || "",
      p_degree: p.degree || "本科",
      p_graduation_year: Number(p.graduation_year) || 2027,
      p_student_no: p.student_no || ""
    });
  }

  async function chen_registerAdmin(payload) {
    const p = payload || {};
    return chen_rpc("chen_register_admin", {
      p_email: p.email,
      p_password: p.password,
      p_name: p.name,
      p_school: p.school || ""
    });
  }

  async function chen_session(token) {    if (!token) return chen_fail(401, "未登录");
    return chen_rpc("chen_session", { p_token: token });
  }

  async function chen_logout(token) {
    if (!token) return chen_ok(null, "已退出登录");
    return chen_rpc("chen_logout", { p_token: token });
  }

  /* ---------- 后台接口 ---------- */

  async function chen_stats(token) {
    return chen_rpc("chen_stats", { p_token: token });
  }

  async function chen_adminList(token, entity, keyword, page, size) {
    const res = await chen_rpc("chen_admin_list", {
      p_token: token,
      p_entity: entity,
      p_keyword: keyword || "",
      p_page: Number(page) || 1,
      p_size: Number(size) || 8
    });
    if (res && res.code === 0 && res.data) {
      res.data.list = chen_normalizeList(res.data.list);
    }
    return res;
  }

  async function chen_adminSave(token, entity, id, data) {
    const res = await chen_rpc("chen_admin_save", {
      p_token: token,
      p_entity: entity,
      p_id: id == null ? null : Number(id),
      p_data: data || {}
    });
    if (res && res.code === 0 && res.data) res.data = chen_normalizeRow(res.data);
    return res;
  }

  async function chen_adminDelete(token, entity, id) {
    return chen_rpc("chen_admin_delete", { p_token: token, p_entity: entity, p_id: Number(id) });
  }

  async function chen_applyJob(token, jobId) {
    if (!token) return chen_fail(401, "请先登录后再投递");
    return chen_rpc("chen_apply_job", { p_token: token, p_job_id: Number(jobId) });
  }

  async function chen_myApplications(token) {
    if (!token) return chen_fail(401, "请先登录");
    return chen_rpc("chen_my_applications", { p_token: token });
  }

  /* ---------- LLM 代理 ---------- */

  async function chen_llm(payload) {
    const client = chen_getClient();
    if (!client || !client.functions) return chen_fail(503, "AI 服务未配置");
    try {
      const { data, error } = await client.functions.invoke(CHEN_CFG.chen_llm_function, { body: payload });
      if (error) throw error;
      console.log("chen_api: LLM 返回", data);
      if (!data || data.code !== 0) return chen_fail((data && data.code) || 500, (data && data.message) || "AI 服务返回异常");
      return data;
    } catch (err) {
      return chen_fail(500, "AI 服务调用失败：" + (err.message || err), err);
    }
  }

  window.ChenApi = {
    getClient: chen_getClient,
    getSource: chen_sourceName,
    loadAll: chen_loadAll,
    jobList: chen_jobList,
    jobDetail: chen_jobDetail,
    searchJobs: function (keyword, page, size) {
      return chen_jobList({ keyword: keyword, page: page, size: size });
    },
    companyList: chen_companyList,
    companyDetail: chen_companyDetail,
    categoryList: async function () { return chen_ok(await chen_selectAll("categories")); },
    studentList: async function () { return chen_ok(await chen_selectAll("students")); },
    applicationList: async function () { return chen_ok(await chen_selectAll("applications")); },
    overview: async function () {
      const data = await chen_loadAll();
      return chen_ok({
        jobs: data.jobs.length,
        companies: data.companies.length,
        categories: data.categories.length,
        students: data.students.length,
        applications: data.applications.length
      });
    },
    login: chen_login,
    register: chen_register,
    registerAdmin: chen_registerAdmin,
    session: chen_session,
    logout: chen_logout,
    stats: chen_stats,
    adminList: chen_adminList,
    adminSave: chen_adminSave,
    adminDelete: chen_adminDelete,
    applyJob: chen_applyJob,
    myApplications: chen_myApplications,
    llm: chen_llm
  };
})();

