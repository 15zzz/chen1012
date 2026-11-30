/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-11-30 | 大模型：DeepSeek-V4-Pro
*/

(function () {
  const chen_canvas = document.getElementById("chen_bg_canvas");
  const chen_ctx = chen_canvas.getContext("2d");

  let chen_width = 0;
  let chen_height = 0;
  let chen_particles = [];
  const chen_mouse = { x: null, y: null };

  const CHEN_PARTICLE_COUNT = 90;
  const CHEN_LINK_DISTANCE = 140;
  const CHEN_COLORS = ["#22d3ee", "#a78bfa", "#34d399", "#f472b6"];

  function chen_resize() {
    chen_width = chen_canvas.width = window.innerWidth;
    chen_height = chen_canvas.height = window.innerHeight;
  }

  function chen_init_particles() {
    chen_particles = [];
    const chen_count = Math.min(
      CHEN_PARTICLE_COUNT,
      Math.floor((chen_width * chen_height) / 14000)
    );
    for (let i = 0; i < chen_count; i++) {
      chen_particles.push({
        x: Math.random() * chen_width,
        y: Math.random() * chen_height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        r: Math.random() * 2 + 1,
        color: CHEN_COLORS[Math.floor(Math.random() * CHEN_COLORS.length)],
      });
    }
  }

  function chen_update() {
    for (const p of chen_particles) {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > chen_width) p.vx *= -1;
      if (p.y < 0 || p.y > chen_height) p.vy *= -1;

      if (chen_mouse.x !== null && chen_mouse.y !== null) {
        const dx = chen_mouse.x - p.x;
        const dy = chen_mouse.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 160 && dist > 0.001) {
          p.x += (dx / dist) * 0.4;
          p.y += (dy / dist) * 0.4;
        }
      }
    }
  }

  function chen_draw() {
    chen_ctx.clearRect(0, 0, chen_width, chen_height);

    for (let i = 0; i < chen_particles.length; i++) {
      for (let j = i + 1; j < chen_particles.length; j++) {
        const a = chen_particles[i];
        const b = chen_particles[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < CHEN_LINK_DISTANCE) {
          const alpha = (1 - dist / CHEN_LINK_DISTANCE) * 0.35;
          chen_ctx.strokeStyle = "rgba(148, 163, 184, " + alpha + ")";
          chen_ctx.lineWidth = 1;
          chen_ctx.beginPath();
          chen_ctx.moveTo(a.x, a.y);
          chen_ctx.lineTo(b.x, b.y);
          chen_ctx.stroke();
        }
      }
    }

    for (const p of chen_particles) {
      chen_ctx.fillStyle = p.color;
      chen_ctx.beginPath();
      chen_ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      chen_ctx.fill();
    }
  }

  function chen_loop() {
    chen_update();
    chen_draw();
    requestAnimationFrame(chen_loop);
  }

  function chen_bind_events() {
    window.addEventListener("resize", function () {
      chen_resize();
      chen_init_particles();
    });
    window.addEventListener("mousemove", function (e) {
      chen_mouse.x = e.clientX;
      chen_mouse.y = e.clientY;
    });
    window.addEventListener("mouseleave", function () {
      chen_mouse.x = null;
      chen_mouse.y = null;
    });
  }

  function chen_init() {
    chen_resize();
    chen_init_particles();
    chen_bind_events();
    chen_loop();
  }

  chen_init();
  console.log(
    "chen: 页面初始化完成，supabase 库已加载:",
    typeof window.supabase !== "undefined"
  );
})();
