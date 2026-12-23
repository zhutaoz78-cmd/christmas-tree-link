(function () {
  "use strict";

  var idInput = document.getElementById("idInput");
  var signInput = document.getElementById("signInput");
  var signature = document.getElementById("signature");
  var idBadge = document.getElementById("idBadge");
  var idText = document.getElementById("idText");
  var tip = document.getElementById("tip");
  var treeImg = document.getElementById("treeImg");
  if (window.TREE_DATA) treeImg.src = window.TREE_DATA;

  var params = new URLSearchParams(location.search);
  var startId = params.get("id") || localStorage.getItem("tree-id") || "";
  var startSign = params.get("sign") || localStorage.getItem("tree-sign") || "";
  idInput.value = startId;
  signInput.value = startSign;

  function render() {
    var id = idInput.value.trim();
    var sign = signInput.value.trim();
    signature.textContent = sign;
    idText.textContent = id ? "@" + id : "";
    idBadge.classList.toggle("show", !!id);
    localStorage.setItem("tree-id", id);
    localStorage.setItem("tree-sign", sign);
  }
  idInput.addEventListener("input", render);
  signInput.addEventListener("input", render);
  render();

  function myLink() {
    var url = new URL(location.href);
    url.search = "";
    var id = idInput.value.trim();
    var sign = signInput.value.trim();
    if (id) url.searchParams.set("id", id);
    if (sign) url.searchParams.set("sign", sign);
    return url.toString();
  }

  document.getElementById("copyBtn").addEventListener("click", function () {
    var link = myLink();
    function done() { tip.textContent = "专属链接已复制，发给朋友打开就能看到你的 ID 和炫彩署名。"; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(done, function () { window.prompt("复制这个链接：", link); });
    } else {
      window.prompt("复制这个链接：", link);
    }
  });

  // 保存：先尝试直接下载，同时弹出生成好的照片，
  // 微信等内置浏览器拦下载时，长按预览图也能存进相册。
  var saveModal = document.getElementById("saveModal");
  var savePreview = document.getElementById("savePreview");
  var lastFile = null;

  function copyPhotoToClipboard(blob) {
    if (!blob || !navigator.clipboard || !window.ClipboardItem) return Promise.reject();
    return navigator.clipboard.write([
      new ClipboardItem({ "image/png": blob })
    ]);
  }

  function presentSave(canvas, name) {
    var dataUrl = canvas.toDataURL("image/png");
    savePreview.src = dataUrl;
    saveModal.hidden = false;
    canvas.toBlob(function (blob) {
      if (blob) {
        lastFile = new File([blob], name, { type: "image/png" });
        // 顺手把照片本身复制到剪贴板，粘贴时粘的是图，不是链接
        copyPhotoToClipboard(blob).then(function () {
          tip.textContent = "照片已复制，现在粘贴发送的就是图片本身。";
        }).catch(function () {});
      }
    }, "image/png");
    var a = document.createElement("a");
    a.href = dataUrl;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    tip.textContent = "照片生成好了。没有自动下载的话，长按弹出图保存。";
  }

  document.getElementById("closeSaveBtn").addEventListener("click", function () {
    saveModal.hidden = true;
  });
  saveModal.addEventListener("click", function (e) {
    if (e.target === saveModal) saveModal.hidden = true;
  });
  document.getElementById("copyPhotoBtn").addEventListener("click", function () {
    if (!lastFile) return;
    copyPhotoToClipboard(lastFile).then(function () {
      tip.textContent = "照片已复制，去微信或聊天框里粘贴发送吧。";
      saveModal.hidden = true;
    }).catch(function () {
      tip.textContent = "这个浏览器不让复制图片，长按上面的照片保存吧。";
    });
  });
  document.getElementById("shareSaveBtn").addEventListener("click", function () {
    if (lastFile && navigator.canShare && navigator.canShare({ files: [lastFile] })) {
      navigator.share({ files: [lastFile], title: "水晶圣诞树" }).catch(function () {});
    } else {
      tip.textContent = "长按上面的照片，就可以保存到相册。";
    }
  });

  function treeCanvas() {
    var canvas = document.createElement("canvas");
    canvas.width = treeImg.naturalWidth || 1264;
    canvas.height = treeImg.naturalHeight || 1792;
    canvas.getContext("2d").drawImage(treeImg, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  document.getElementById("saveRawBtn").addEventListener("click", function () {
    presentSave(treeCanvas(), "水晶圣诞树.png");
  });

  function drawSparkle(ctx, x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var ang = (Math.PI / 4) * i;
      var rad = i % 2 === 0 ? r : r * 0.32;
      var px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.shadowColor = color;
    ctx.shadowBlur = r * 1.4;
    ctx.fill();
    ctx.restore();
  }

  document.getElementById("saveBtn").addEventListener("click", function () {
      var canvas = treeCanvas();
      var W = canvas.width, H = canvas.height;
      var ctx = canvas.getContext("2d");

      // 飘雪与碎星
      var i, x, y, r;
      for (i = 0; i < 260; i++) {
        x = Math.random() * W; y = Math.random() * H; r = Math.random() * 4 + 1;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255," + (0.35 + Math.random() * 0.6) + ")";
        ctx.fill();
      }
      var colors = ["#ffe9a8", "#ffb3c2", "#7ee7ff", "#ffffff"];
      for (i = 0; i < 70; i++) {
        drawSparkle(ctx, Math.random() * W, Math.random() * H,
          Math.random() * 13 + 5, colors[i % colors.length]);
      }

      // 底部渐变，托住署名
      var grad = ctx.createLinearGradient(0, H * 0.78, 0, H);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(1, "rgba(0,0,0,0.55)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, H * 0.78, W, H * 0.22);

      var sign = signInput.value.trim();
      if (sign) {
        var size = Math.round(W * 0.05);
        ctx.font = "800 " + size + "px 'PingFang SC','Microsoft YaHei',sans-serif";
        while (ctx.measureText(sign).width > W * 0.55 && size > 24) {
          size -= 4;
          ctx.font = "800 " + size + "px 'PingFang SC','Microsoft YaHei',sans-serif";
        }
        var tg = ctx.createLinearGradient(W * 0.45, 0, W * 0.97, 0);
        tg.addColorStop(0, "#ffe9a8");
        tg.addColorStop(0.3, "#ffb3c2");
        tg.addColorStop(0.5, "#ff5f6d");
        tg.addColorStop(0.72, "#b18cff");
        tg.addColorStop(1, "#7ee7ff");
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(0,0,0,0.9)";
        ctx.shadowBlur = 18;
        ctx.fillStyle = tg;
        ctx.fillText(sign, W * 0.97, H * 0.957);
      }

      var id = idInput.value.trim();
      if (id) {
        // 昵称放左下角，前面戴一顶圣诞帽
        var label = "@" + id;
        ctx.font = "700 " + Math.round(W * 0.036) + "px 'PingFang SC','Microsoft YaHei',sans-serif";
        var tw = ctx.measureText(label).width;
        var hatW = W * 0.075, pad = W * 0.026, bh = W * 0.07;
        var bw = hatW + tw + pad * 2;
        var bx = W * 0.03, by = H - bh - H * 0.022;
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(10,10,20,0.58)";
        ctx.strokeStyle = "rgba(255,217,138,0.7)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, bh / 2);
        else ctx.rect(bx, by, bw, bh);
        ctx.fill(); ctx.stroke();
        // 圣诞帽：红帽身 + 白帽檐 + 白绒球
        var hx = bx + pad * 0.7, hy = by + bh * 0.16, hw = hatW, hh = bh * 0.68;
        ctx.fillStyle = "#e63946";
        ctx.beginPath();
        ctx.moveTo(hx + hw * 0.08, hy + hh * 0.82);
        ctx.quadraticCurveTo(hx + hw * 0.2, hy, hx + hw * 0.85, hy + hh * 0.08);
        ctx.quadraticCurveTo(hx + hw * 0.62, hy + hh * 0.34, hx + hw * 0.78, hy + hh * 0.82);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(hx + hw * 0.88, hy + hh * 0.1, hw * 0.14, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(hx, hy + hh * 0.78, hw * 0.92, hh * 0.24, hh * 0.12);
        else ctx.rect(hx, hy + hh * 0.78, hw * 0.92, hh * 0.24);
        ctx.fill();
        ctx.fillStyle = "#ffe9a8";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(label, bx + pad + hatW, by + bh / 2 + 2);
      }

      presentSave(canvas, "水晶圣诞树-" + (id || "圣诞快乐") + ".png");
  });

  // ---------- 星空雪花动态 ----------
  var canvas = document.getElementById("sky");
  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, flakes = [], stars = [], bursts = [];
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    var n = Math.min(170, Math.round(W * H / 9000));
    flakes = [];
    for (var i = 0; i < n; i++) {
      flakes.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 2.6 + 0.7,
        vy: Math.random() * 0.9 + 0.35,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.012 + 0.004,
        star: Math.random() < 0.16,
        hue: ["255,255,255", "255,233,168", "255,179,194", "126,231,255"][i % 4]
      });
    }
    stars = [];
    for (var j = 0; j < 90; j++) {
      stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.5 + 0.4, p: Math.random() * Math.PI * 2 });
    }
  }
  resize();
  window.addEventListener("resize", resize);

  // 点按/滑动时洒出一串碎星
  function burst(x, y) {
    for (var i = 0; i < 14; i++) {
      bursts.push({
        x: x, y: y,
        vx: (Math.random() - 0.5) * 2.4,
        vy: (Math.random() - 0.7) * 2.4,
        life: 1, r: Math.random() * 5 + 2,
        color: ["#ffe9a8", "#ffb3c2", "#7ee7ff", "#ff5f6d"][i % 4]
      });
    }
  }
  window.addEventListener("pointerdown", function (e) {
    if (e.target.closest(".panel")) return;
    burst(e.clientX, e.clientY);
  });

  var t = 0;
  function frame() {
    t += 0.016;
    ctx.clearRect(0, 0, W, H);
    var i, s, f;
    for (i = 0; i < stars.length; i++) {
      s = stars[i];
      var a = 0.25 + 0.75 * Math.abs(Math.sin(t * 1.6 + s.p));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,244,214," + a + ")";
      ctx.fill();
    }
    for (i = 0; i < flakes.length; i++) {
      f = flakes[i];
      f.y += f.vy;
      f.sway += f.swaySpeed;
      f.x += Math.sin(f.sway) * 0.55;
      if (f.y > H + 12) { f.y = -12; f.x = Math.random() * W; }
      if (f.x > W + 12) f.x = -12;
      if (f.x < -12) f.x = W + 12;
      if (f.star) {
        drawSparkle(ctx, f.x, f.y, f.r * 3.4, "rgba(" + f.hue + ",0.95)");
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + f.hue + ",0.9)";
        ctx.shadowColor = "rgba(255,255,255,0.8)";
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    bursts = bursts.filter(function (b) { return b.life > 0; });
    for (i = 0; i < bursts.length; i++) {
      var b = bursts[i];
      b.x += b.vx; b.y += b.vy; b.vy += 0.03; b.life -= 0.018;
      ctx.globalAlpha = Math.max(b.life, 0);
      drawSparkle(ctx, b.x, b.y, b.r, b.color);
      ctx.globalAlpha = 1;
    }
    if (!reduced) requestAnimationFrame(frame);
  }
  frame();
})();
