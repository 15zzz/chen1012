/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：后台仪表盘脚本。统计数据来自 ChenApi.stats(token)，绘制分类柱状图与
      近 7 天投递趋势折线图，包含坐标轴、数值标签、DPR 适配与完成度动画。
*/

(function () {
  "use strict";

  const chen_dashboard_state = {
    categories: [],
    trend: []
  };

  function chen_easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function chen_canvasFont(size) {
    return size + 'px "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif';
  }

  function chen_prepareCanvas(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, Math.round(rect.width || canvas.clientWidth || 600));
    const height = Math.max(220, Math.round(rect.height || canvas.clientHeight || 300));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx: ctx, width: width, height: height };
  }

  function chen_roundTopRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, Math.max(0, height));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height);
    ctx.lineTo(x, y + height);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function chen_truncate(text, max) {
    const value = String(text == null ? "" : text);
    return value.length > max ? value.slice(0, max) + "…" : value;
  }

  function chen_drawEmptyChart(canvas, message) {
    if (!canvas) return;
    const size = chen_prepareCanvas(canvas);
    const ctx = size.ctx;
    ctx.fillStyle = "#9599a2";
    ctx.font = chen_canvasFont(13);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(message || "暂无数据", size.width / 2, size.height / 2);
  }

  function chen_drawGrid(ctx, box, yMax) {
    const gridCount = 4;
    ctx.save();
    ctx.font = chen_canvasFont(11);
    ctx.fillStyle = "#9599a2";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let i = 0; i <= gridCount; i += 1) {
      const y = box.top + box.height - (box.height * i) / gridCount;
      ctx.beginPath();
      ctx.strokeStyle = i === 0 ? "#e2e5ea" : "#eef0f3";
      ctx.lineWidth = 1;
      ctx.moveTo(box.left, y);
      ctx.lineTo(box.left + box.width, y);
      ctx.stroke();
      ctx.fillText(String(Math.round((yMax * i) / gridCount)), box.left - 10, y);
    }
    ctx.restore();
  }

  function chen_drawCategoryChart(canvas, list, progress) {
    if (!canvas) return;
    const items = Array.isArray(list) ? list : [];
    if (!items.length) {
      chen_drawEmptyChart(canvas, "暂无分类数据");
      return;
    }
    const p = progress == null ? 1 : Math.max(0, Math.min(1, progress));
    const size = chen_prepareCanvas(canvas);
    const ctx = size.ctx;
    let max = 0;
    items.forEach(function (item) {
      max = Math.max(max, Number(item.count) || 0);
    });
    const yMax = Math.max(4, Math.ceil(max / 4) * 4);
    const box = {
      left: 46,
      top: 26,
      width: Math.max(80, size.width - 64),
      height: Math.max(60, size.height - 96)
    };
    chen_drawGrid(ctx, box, yMax);

    const slot = box.width / items.length;
    const barWidth = Math.min(44, Math.max(8, slot * 0.55));
    const labelStep = items.length > 16 ? 2 : 1;

    items.forEach(function (item, index) {
      const count = Number(item.count) || 0;
      const barHeight = (count / yMax) * box.height * p;
      const x = box.left + slot * index + (slot - barWidth) / 2;
      const baseY = box.top + box.height;
      const y = baseY - barHeight;
      const gradient = ctx.createLinearGradient(0, y, 0, baseY);
      gradient.addColorStop(0, "#22d3b0");
      gradient.addColorStop(1, "#00b98d");
      ctx.fillStyle = gradient;
      chen_roundTopRect(ctx, x, y, barWidth, Math.max(0, barHeight), Math.min(6, barWidth / 2));
      ctx.fill();

      if (p > 0.35) {
        const alpha = Math.min(1, (p - 0.35) / 0.4);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#23262e";
        ctx.font = chen_canvasFont(11);
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(String(count), x + barWidth / 2, y - 5);
        ctx.restore();
      }

      if (index % labelStep === 0) {
        ctx.save();
        ctx.translate(x + barWidth / 2, baseY + 12);
        ctx.rotate(-Math.PI / 5);
        ctx.fillStyle = "#646a73";
        ctx.font = chen_canvasFont(11);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(chen_truncate(item.name, 8), 0, 4);
        ctx.restore();
      }
    });
  }

  function chen_drawTrendChart(canvas, list, progress) {
    if (!canvas) return;
    const items = Array.isArray(list) ? list : [];
    if (!items.length) {
      chen_drawEmptyChart(canvas, "暂无投递数据");
      return;
    }
    const p = progress == null ? 1 : Math.max(0, Math.min(1, progress));
    const size = chen_prepareCanvas(canvas);
    const ctx = size.ctx;
    let max = 0;
    items.forEach(function (item) {
      max = Math.max(max, Number(item.count) || 0);
    });
    const yMax = Math.max(4, Math.ceil(max / 4) * 4);
    const box = {
      left: 46,
      top: 30,
      width: Math.max(80, size.width - 72),
      height: Math.max(60, size.height - 82)
    };
    chen_drawGrid(ctx, box, yMax);

    const baseY = box.top + box.height;
    const stepX = items.length > 1 ? box.width / (items.length - 1) : 0;
    const points = items.map(function (item, index) {
      const count = Number(item.count) || 0;
      return {
        x: box.left + stepX * index,
        y: baseY - (count / yMax) * box.height * p,
        count: count,
        date: item.date
      };
    });

    const areaGradient = ctx.createLinearGradient(0, box.top, 0, baseY);
    areaGradient.addColorStop(0, "rgba(0, 185, 141, 0.18)");
    areaGradient.addColorStop(1, "rgba(0, 185, 141, 0.01)");
    ctx.beginPath();
    ctx.moveTo(points[0].x, baseY);
    points.forEach(function (point) { ctx.lineTo(point.x, point.y); });
    ctx.lineTo(points[points.length - 1].x, baseY);
    ctx.closePath();
    ctx.fillStyle = areaGradient;
    ctx.fill();

    ctx.beginPath();
    points.forEach(function (point, index) {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = "#00b98d";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    points.forEach(function (point) {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#00b98d";
      ctx.stroke();

      if (p > 0.35) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (p - 0.35) / 0.4);
        ctx.fillStyle = "#23262e";
        ctx.font = chen_canvasFont(11);
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(String(point.count), point.x, point.y - 10);
        ctx.restore();
      }

      ctx.fillStyle = "#9599a2";
      ctx.font = chen_canvasFont(11);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(String(point.date || ""), point.x, baseY + 12);
    });
  }

  function chen_animateChart(canvas, list, drawFn) {
    const duration = 800;
    const startTime = performance.now();
    function frame(now) {
      const raw = Math.min(1, (now - startTime) / duration);
      drawFn(canvas, list, chen_easeOutCubic(raw));
      if (raw < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function chen_animateStatNumber(element, target) {
    if (!element) return;
    const duration = 700;
    const total = Math.max(0, Number(target) || 0);
    const startTime = performance.now();
    function frame(now) {
      const raw = Math.min(1, (now - startTime) / duration);
      const value = Math.round(total * chen_easeOutCubic(raw));
      element.textContent = ChenAdmin.formatNumber(value);
      if (raw < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  async function chen_dashboardLoad() {
    const refreshBtn = document.getElementById("chen_dashboard_refresh");
    const categoryCanvas = document.getElementById("chen_chart_categories");
    const trendCanvas = document.getElementById("chen_chart_trend");
    ChenAdmin.setLoading(refreshBtn, true, "刷新中…");

    let res;
    try {
      res = await ChenApi.stats(ChenAuth.getToken());
    } catch (err) {
      console.error("仪表盘统计接口异常", err);
      ChenAdmin.setLoading(refreshBtn, false);
      ChenAdmin.toast("统计数据加载失败", "error");
      chen_drawEmptyChart(categoryCanvas, "数据加载失败");
      chen_drawEmptyChart(trendCanvas, "数据加载失败");
      return;
    }
    ChenAdmin.setLoading(refreshBtn, false);
    if (!ChenAdmin.handleResult(res)) {
      chen_drawEmptyChart(categoryCanvas, "数据加载失败");
      chen_drawEmptyChart(trendCanvas, "数据加载失败");
      return;
    }

    const data = res.data || {};
    const totals = data.totals || {};
    chen_animateStatNumber(document.getElementById("chen_stat_jobs"), totals.jobs);
    chen_animateStatNumber(document.getElementById("chen_stat_companies"), totals.companies);
    chen_animateStatNumber(document.getElementById("chen_stat_students"), totals.students);
    chen_animateStatNumber(document.getElementById("chen_stat_applications"), totals.applications);

    const categories = (Array.isArray(data.categories) ? data.categories : [])
      .map(function (item) {
        return { name: item && item.name ? String(item.name) : "未分类", count: Number(item && item.count) || 0 };
      });
    const trend = (Array.isArray(data.trend) ? data.trend : [])
      .map(function (item) {
        return { date: item && item.date ? String(item.date) : "", count: Number(item && item.count) || 0 };
      });

    chen_dashboard_state.categories = categories;
    chen_dashboard_state.trend = trend;
    chen_animateChart(categoryCanvas, categories, chen_drawCategoryChart);
    chen_animateChart(trendCanvas, trend, chen_drawTrendChart);
  }

  async function chen_dashboardInit() {
    const page = await ChenAdmin.initPage({ active: "dashboard", title: "仪表盘" });
    if (!page) return;

    const iconMap = {
      chen_stat_icon_jobs: "jobs",
      chen_stat_icon_companies: "companies",
      chen_stat_icon_students: "students",
      chen_stat_icon_applications: "applications"
    };
    Object.keys(iconMap).forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.innerHTML = ChenAdmin.icon(iconMap[id]);
    });

    const refreshBtn = document.getElementById("chen_dashboard_refresh");
    if (refreshBtn) refreshBtn.addEventListener("click", chen_dashboardLoad);

    let resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        const categoryCanvas = document.getElementById("chen_chart_categories");
        const trendCanvas = document.getElementById("chen_chart_trend");
        if (categoryCanvas && chen_dashboard_state.categories.length) {
          chen_drawCategoryChart(categoryCanvas, chen_dashboard_state.categories, 1);
        }
        if (trendCanvas && chen_dashboard_state.trend.length) {
          chen_drawTrendChart(trendCanvas, chen_dashboard_state.trend, 1);
        }
      }, 150);
    });

    chen_dashboardLoad();
  }

  chen_dashboardInit();
})();
