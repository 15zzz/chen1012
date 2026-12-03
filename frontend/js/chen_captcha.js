/*
姓名：陈卓然 | 学号：24001011012 |
时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：canvas 图形验证码组件，供登录、注册页面复用。
*/

(function () {
  "use strict";

  const CHEN_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  function chen_random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function chen_create(canvas) {
    let chen_code = "";

    function chen_draw() {
      const width = canvas.width;
      const height = canvas.height;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#f7faf9";
      ctx.fillRect(0, 0, width, height);

      // 干扰线
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = "rgba(0,185,141," + (0.15 + Math.random() * 0.25) + ")";
        ctx.beginPath();
        ctx.moveTo(chen_random(0, width), chen_random(0, height));
        ctx.lineTo(chen_random(0, width), chen_random(0, height));
        ctx.stroke();
      }

      chen_code = "";
      for (let i = 0; i < 4; i++) {
        const char = CHEN_CHARS.charAt(chen_random(0, CHEN_CHARS.length - 1));
        chen_code += char;
        ctx.save();
        ctx.translate(18 + i * 25, 28);
        ctx.rotate((chen_random(-20, 20) * Math.PI) / 180);
        ctx.font = "bold " + chen_random(20, 24) + "px Arial";
        ctx.fillStyle = ["#009d77", "#1f2329", "#ff7a45", "#3b82f6"][i % 4];
        ctx.textAlign = "center";
        ctx.fillText(char, 0, 0);
        ctx.restore();
      }

      // 干扰点
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = "rgba(31,35,41,0.18)";
        ctx.beginPath();
        ctx.arc(chen_random(0, width), chen_random(0, height), 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      console.log("ChenCaptcha: 验证码已刷新");
    }

    chen_draw();
    canvas.addEventListener("click", chen_draw);
    canvas.title = "点击刷新验证码";

    return {
      refresh: chen_draw,
      check: function (input) {
        return String(input || "").trim().toUpperCase() === chen_code;
      }
    };
  }

  window.ChenCaptcha = { create: chen_create };
})();
