/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：后台企业管理脚本。列表、搜索、分页、新增、编辑与删除企业。
*/

(function () {
  "use strict";

  const chen_companyState = { keyword: "", page: 1, size: 8, total: 0, list: [] };

  const chen_companyScaleOptions = ["少于50人", "50-99人", "100-499人", "500-999人", "1000-9999人", "10000人以上"];
  const chen_companyStageOptions = ["未融资", "天使轮", "A轮", "B轮", "C轮", "D轮及以上", "已上市", "不需要融资"];

  function chen_companyFormHtml(row) {
    const r = row || {};
    return '<form class="chen_admin_form" id="chen_company_form" novalidate>' +
      '<div class="chen_admin_form_grid">' +
        ChenAdmin.field({ name: "name", label: "企业名称", value: r.name, placeholder: "如：字节跳动", required: true }) +
        ChenAdmin.field({ name: "industry", label: "所属行业", value: r.industry, placeholder: "如：互联网", required: true }) +
        ChenAdmin.field({ name: "city", label: "所在城市", value: r.city, placeholder: "如：北京", required: true }) +
        ChenAdmin.field({ name: "scale", label: "企业规模", type: "select", value: r.scale || "1000-9999人", options: chen_companyScaleOptions }) +
        ChenAdmin.field({ name: "stage", label: "融资阶段", type: "select", value: r.stage || "不需要融资", options: chen_companyStageOptions }) +
        ChenAdmin.field({ name: "logo_color", label: "品牌色", type: "color", value: r.logo_color || "#00b98d", hint: "用于前台企业 Logo 背景" }) +
        ChenAdmin.field({ name: "jobs_count", label: "在招职位数", type: "number", value: r.jobs_count == null ? 0 : r.jobs_count, min: 0, step: 1 }) +
        ChenAdmin.field({ name: "tags", label: "企业标签", value: ChenAdmin.toArray(r.tags).join(", "), placeholder: "用英文逗号分隔，如：五险一金, 双休", full: true, hint: "英文逗号分隔，保存为数组" }) +
        ChenAdmin.field({ name: "desc", label: "企业简介", type: "textarea", rows: 5, value: r.desc, placeholder: "一句话介绍企业的主营业务与团队氛围", full: true }) +
      "</div>" +
    "</form>";
  }

  function chen_companyOpenForm(row) {
    const isEdit = Boolean(row);
    ChenAdmin.openModal({
      title: isEdit ? "编辑企业" : "新增企业",
      width: 700,
      submitText: isEdit ? "保存修改" : "新增企业",
      body: chen_companyFormHtml(row),
      onSubmit: async function (close, submitBtn) {
        const form = document.getElementById("chen_company_form");
        const valid = ChenAdmin.validate(form, [
          { name: "name", label: "企业名称", required: true },
          { name: "industry", label: "所属行业", required: true },
          { name: "city", label: "所在城市", required: true },
          { name: "jobs_count", label: "在招职位数", min: 0 }
        ]);
        if (!valid) return;
        const values = ChenAdmin.formValues(form);
        const payload = {
          name: values.name.trim(),
          industry: values.industry.trim(),
          scale: values.scale,
          stage: values.stage,
          city: values.city.trim(),
          logo_color: values.logo_color || "#00b98d",
          jobs_count: Number(values.jobs_count) || 0,
          tags: ChenAdmin.splitTags(values.tags),
          desc: values.desc.trim()
        };
        ChenAdmin.setLoading(submitBtn, true, "保存中…");
        const res = await ChenApi.adminSave(ChenAuth.getToken(), "companies", isEdit ? row.id : null, payload);
        ChenAdmin.setLoading(submitBtn, false);
        if (!ChenAdmin.handleResult(res, { success: isEdit ? "企业已更新" : "企业已新增" })) return;
        close();
        if (!isEdit) chen_companyState.page = 1;
        chen_companyLoad();
      }
    });
  }

  async function chen_companyDelete(row) {
    if (!window.confirm("确定删除企业「" + row.name + "」吗？该操作不可恢复。")) return;
    const res = await ChenApi.adminDelete(ChenAuth.getToken(), "companies", row.id);
    if (!ChenAdmin.handleResult(res, { success: "企业已删除" })) return;
    if (chen_companyState.list.length === 1 && chen_companyState.page > 1) chen_companyState.page -= 1;
    chen_companyLoad();
  }

  function chen_companyRenderTable() {
    const container = document.getElementById("chen_company_table");
    const pagination = document.getElementById("chen_company_pagination");
    ChenAdmin.renderTable(container, {
      rows: chen_companyState.list,
      columns: [
        {
          title: "ID",
          width: "60px",
          render: function (row) { return '<span class="chen_admin_id">#' + ChenAdmin.esc(row.id) + "</span>"; }
        },
        {
          title: "企业信息",
          render: function (row) {
            const name = String(row.name || "未命名企业");
            const color = row.logo_color || "#00b98d";
            return '<div class="chen_admin_company_cell">' +
              '<span class="chen_admin_logo_dot" style="background:' + ChenAdmin.esc(color) + '">' + ChenAdmin.esc(name.charAt(0)) + "</span>" +
              '<div><div class="chen_admin_cell_main">' + ChenAdmin.esc(name) + "</div>" +
              '<div class="chen_admin_cell_sub">' + ChenAdmin.formatText(row.industry) + " · " + ChenAdmin.formatText(row.city) + "</div></div>" +
            "</div>";
          }
        },
        {
          title: "规模 / 阶段",
          width: "150px",
          render: function (row) {
            return ChenAdmin.formatText(row.scale) + '<div class="chen_admin_cell_sub">' + ChenAdmin.formatText(row.stage) + "</div>";
          }
        },
        {
          title: "在招职位",
          width: "100px",
          render: function (row) { return '<span class="chen_admin_salary">' + ChenAdmin.esc(row.jobs_count || 0) + "</span> 个"; }
        },
        {
          title: "企业标签",
          width: "230px",
          render: function (row) { return ChenAdmin.tagsHtml(row.tags, 3); }
        },
        {
          title: "操作",
          width: "120px",
          render: function (row) {
            return '<div class="chen_admin_table_actions">' +
              '<button type="button" class="chen_admin_link_btn" data-chen-edit="' + ChenAdmin.esc(row.id) + '">编辑</button>' +
              '<button type="button" class="chen_admin_link_btn is-danger" data-chen-delete="' + ChenAdmin.esc(row.id) + '">删除</button>' +
            "</div>";
          }
        }
      ],
      emptyTitle: "没有找到企业",
      emptySub: "换个关键词试试，或点击右上角新增企业"
    });

    if (container) {
      container.querySelectorAll("[data-chen-edit]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = Number(btn.getAttribute("data-chen-edit"));
          const row = chen_companyState.list.find(function (item) { return Number(item.id) === id; });
          if (row) chen_companyOpenForm(row);
        });
      });
      container.querySelectorAll("[data-chen-delete]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = Number(btn.getAttribute("data-chen-delete"));
          const row = chen_companyState.list.find(function (item) { return Number(item.id) === id; });
          if (row) chen_companyDelete(row);
        });
      });
    }

    ChenAdmin.renderPagination(pagination, {
      total: chen_companyState.total,
      page: chen_companyState.page,
      size: chen_companyState.size,
      onChange: function (page) {
        chen_companyState.page = page;
        chen_companyLoad();
      }
    });
  }

  async function chen_companyLoad() {
    const container = document.getElementById("chen_company_table");
    const pagination = document.getElementById("chen_company_pagination");
    if (container) container.innerHTML = '<div class="chen_admin_table_loading"><span class="chen_admin_spinner"></span>加载中…</div>';
    if (pagination) pagination.innerHTML = "";

    let res;
    try {
      res = await ChenApi.adminList(ChenAuth.getToken(), "companies", chen_companyState.keyword, chen_companyState.page, chen_companyState.size);
    } catch (err) {
      console.error("企业列表加载异常", err);
      if (container) container.innerHTML = ChenAdmin.emptyHtml("加载失败", "请稍后重试");
      ChenAdmin.toast("企业列表加载失败", "error");
      return;
    }
    if (!ChenAdmin.handleResult(res)) {
      if (container) container.innerHTML = ChenAdmin.emptyHtml("加载失败", "请检查登录状态后重试");
      return;
    }

    const data = res.data || { total: 0, list: [], page: chen_companyState.page, size: chen_companyState.size };
    chen_companyState.total = Number(data.total) || 0;
    chen_companyState.list = Array.isArray(data.list) ? data.list : [];
    chen_companyState.page = Number(data.page) || chen_companyState.page;
    chen_companyState.size = Number(data.size) || chen_companyState.size;

    if (!chen_companyState.list.length && chen_companyState.total > 0 && chen_companyState.page > 1) {
      chen_companyState.page -= 1;
      chen_companyLoad();
      return;
    }
    chen_companyRenderTable();
  }

  function chen_companySearch() {
    const input = document.getElementById("chen_company_keyword");
    chen_companyState.keyword = input ? input.value.trim() : "";
    chen_companyState.page = 1;
    chen_companyLoad();
  }

  async function chen_companyInit() {
    const page = await ChenAdmin.initPage({ active: "companies", title: "企业管理" });
    if (!page) return;

    const addBtn = document.getElementById("chen_company_add");
    if (addBtn) addBtn.addEventListener("click", function () { chen_companyOpenForm(null); });

    const searchBtn = document.getElementById("chen_company_search");
    if (searchBtn) searchBtn.addEventListener("click", chen_companySearch);

    const resetBtn = document.getElementById("chen_company_reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        const input = document.getElementById("chen_company_keyword");
        if (input) input.value = "";
        chen_companyState.keyword = "";
        chen_companyState.page = 1;
        chen_companyLoad();
      });
    }

    const keywordInput = document.getElementById("chen_company_keyword");
    if (keywordInput) {
      keywordInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          chen_companySearch();
        }
      });
    }

    chen_companyLoad();
  }

  chen_companyInit();
})();
