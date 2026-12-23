(function () {
  "use strict";

  var tip = document.getElementById("tip");
  var treeImg = document.getElementById("treeImg");
  var decorLayer = document.getElementById("decorLayer");
  var snowRange = document.getElementById("snowRange");
  var glowRange = document.getElementById("glowRange");
  if (window.TREE_DATA) treeImg.src = window.TREE_DATA;

  // ---------- 风格与装饰定义 ----------
  var STYLES = {
    gold:    { name: "梦幻金", tint: "rgba(255,190,90,",  snow: ["255,255,255", "255,233,168", "255,179,194", "255,217,138"] },
    ice:     { name: "冰雪蓝", tint: "rgba(110,190,255,", snow: ["255,255,255", "168,230,255", "126,231,255", "200,240,255"] },
    rose:    { name: "玫瑰粉", tint: "rgba(255,120,160,", snow: ["255,255,255", "255,179,194", "255,150,180", "255,220,230"] },
    emerald: { name: "翡翠绿", tint: "rgba(70,200,130,",  snow: ["255,255,255", "159,232,184", "255,233,168", "180,255,210"] },
    violet:  { name: "星云紫", tint: "rgba(150,110,255,", snow: ["255,255,255", "201,168,255", "126,231,255", "255,179,255"] }
  };
  // 每种装饰在画面上的位置（百分比坐标）和大小
  var DECOR = {
    stars:   { icon: "⭐", spots: [[22, 30, 30], [78, 26, 26], [30, 52, 24], [72, 55, 30], [50, 16, 22], [16, 70, 22], [86, 72, 24]] },
    bells:   { icon: "🔔", spots: [[18, 42, 34], [84, 44, 34], [36, 24, 26], [64, 22, 26]] },
    gifts:   { icon: "🎁", spots: [[16, 90, 44], [30, 93, 34], [84, 90, 44], [70, 93, 34]] },
    candy:   { icon: "🍬", spots: [[12, 58, 36], [90, 58, 36], [26, 76, 28], [76, 76, 28]] },
    snowman: { icon: "⛄", spots: [[14, 84, 52]] },
    deer:    { icon: "🦌", spots: [[86, 84, 52]] },
    santa:   { icon: "🎅", spots: [[86, 14, 48]] },
    balls:   { icon: "🔴", spots: [[38, 38, 22], [62, 42, 22], [46, 60, 24], [58, 70, 20], [34, 68, 20]] }
  };

  var params = new URLSearchParams(location.search);
  var state = {
    style: STYLES[params.get("style")] ? params.get("style") : (localStorage.getItem("tree-style") || "gold"),
    decor: (params.get("decor") || localStorage.getItem("tree-decor") || "stars,gifts").split(",").filter(function (d) { return DECOR[d]; }),
    snow: Number(params.get("snow") || localStorage.getItem("tree-snow") || 55),
    glow: Number(params.get("glow") || localStorage.getItem("tree-glow") || 60)
  };
  if (!STYLES[state.style]) state.style = "gold";
  snowRange.value = state.snow;
  glowRange.value = state.glow;

  function render() {
    document.body.dataset.style = state.style;
    document.querySelectorAll("#styleChips .chip").forEach(function (c) {
      c.classList.toggle("on", c.dataset.style === state.style);
    });
    document.querySelectorAll("#decorChips .chip").forEach(function (c) {
      c.classList.toggle("on", state.decor.indexOf(c.dataset.decor) >= 0);
    });
    decorLayer.innerHTML = "";
    state.decor.forEach(function (key) {
      DECOR[key].spots.forEach(function (s, i) {
        var el = document.createElement("span");
        el.className = "decor-item";
        el.textContent = DECOR[key].icon;
        el.style.left = s[0] + "%";
        el.style.top = s[1] + "%";
        el.style.fontSize = s[2] + "px";
        el.style.animationDelay = (i * 0.35) + "s";
        decorLayer.appendChild(el);
      });
    });
    document.querySelector(".halo").style.opacity = 0.25 + state.glow / 100 * 0.75;
    localStorage.setItem("tree-style", state.style);
    localStorage.setItem("tree-decor", state.decor.join(","));
    localStorage.setItem("tree-snow", state.snow);
    localStorage.setItem("tree-glow", state.glow);
    resize();
  }

  document.getElementById("styleChips").addEventListener("click", function (e) {
    var chip = e.target.closest(".chip");
    if (!chip) return;
    state.style = chip.dataset.style;
    render();
  });
  document.getElementById("decorChips").addEventListener("click", function (e) {
    var chip = e.target.closest(".chip");
    if (!chip) return;
    var key = chip.dataset.decor;
    var i = state.decor.indexOf(key);
    if (i >= 0) state.decor.splice(i, 1); else state.decor.push(key);
    render();
  });
  snowRange.addEventListener("input", function () { state.snow = Number(snowRange.value); render(); });
  glowRange.addEventListener("input", function () { state.glow = Number(glowRange.value); render(); });

  document.getElementById("randomBtn").addEventListener("click", function () {
    var styles = Object.keys(STYLES);
    state.style = styles[Math.floor(Math.random() * styles.length)];
    state.decor = Object.keys(DECOR).filter(function () { return Math.random() < 0.45; });
    if (!state.decor.length) state.decor = ["stars"];
    state.snow = 30 + Math.round(Math.random() * 60);
    state.glow = 35 + Math.round(Math.random() * 60);
    snowRange.value = state.snow;
    glowRange.value = state.glow;
    render();
    tip.textContent = "随机搭配好了：" + STYLES[state.style].name + "风格，喜欢就点生成保存。";
  });

  function myLink() {
    var url = new URL(location.href);
    url.search = "";
    url.searchParams.set("style", state.style);
    if (state.decor.length) url.searchParams.set("decor", state.decor.join(","));
    url.searchParams.set("snow", state.snow);
    url.searchParams.set("glow", state.glow);
    return url.toString();
  }
  document.getElementById("copyBtn").addEventListener("click", function () {
    var link = myLink();
    function done() { tip.textContent = "搭配链接已复制，朋友打开就是你选的风格和装饰。"; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(done, function () { window.prompt("复制这个链接：", link); });
    } else {
      window.prompt("复制这个链接：", link);
    }
  });

  // ---------- 保存 ----------
  var saveModal = document.getElementById("saveModal");
  var savePreview = document.getElementById("savePreview");
  var saveVideo = document.getElementById("saveVideo");
  var lastFile = null;

  function copyPhotoToClipboard(blob) {
    if (!blob || !navigator.clipboard || !window.ClipboardItem) return Promise.reject();
    return navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
  }
  function presentSave(canvas, name) {
    var dataUrl = canvas.toDataURL("image/png");
    savePreview.src = dataUrl;
    savePreview.hidden = false;
    saveVideo.hidden = true;
    saveModal.hidden = false;
    canvas.toBlob(function (blob) {
      if (blob) {
        lastFile = new File([blob], name, { type: "image/png" });
        copyPhotoToClipboard(blob).then(function () {
          tip.textContent = "图片已复制，现在粘贴发送的就是图片本身。";
        }).catch(function () {});
      }
    }, "image/png");
    var a = document.createElement("a");
    a.href = dataUrl;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    tip.textContent = "图片生成好了。没有自动下载的话，长按弹出图保存。";
  }
  document.getElementById("closeSaveBtn").addEventListener("click", function () { saveModal.hidden = true; });
  saveModal.addEventListener("click", function (e) { if (e.target === saveModal) saveModal.hidden = true; });
  document.getElementById("copyPhotoBtn").addEventListener("click", function () {
    if (!lastFile) return;
    if (lastFile.type.indexOf("video") === 0) {
      tip.textContent = "视频不能复制粘贴，点下面「分享 / 保存到相册」保存。";
      return;
    }
    copyPhotoToClipboard(lastFile).then(function () {
      tip.textContent = "图片已复制，去微信或聊天框里粘贴发送吧。";
      saveModal.hidden = true;
    }).catch(function () {
      tip.textContent = "这个浏览器不让复制图片，长按上面的图片保存吧。";
    });
  });
  document.getElementById("shareSaveBtn").addEventListener("click", function () {
    if (lastFile && navigator.canShare && navigator.canShare({ files: [lastFile] })) {
      navigator.share({ files: [lastFile], title: "水晶圣诞树" }).catch(function () {});
    } else {
      tip.textContent = "长按上面的图片，就可以保存到相册。";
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
    var style = STYLES[state.style];

    // 风格色调 + 光晕
    var tint = ctx.createLinearGradient(0, 0, 0, H);
    tint.addColorStop(0, style.tint + (0.05 + state.glow / 100 * 0.12) + ")");
    tint.addColorStop(0.6, style.tint + "0.03)");
    tint.addColorStop(1, style.tint + (0.10 + state.glow / 100 * 0.18) + ")");
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, W, H);
    var halo = ctx.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.45, W * 0.75);
    halo.addColorStop(0, style.tint + (state.glow / 100 * 0.35) + ")");
    halo.addColorStop(1, style.tint + "0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    // 雪花与碎星（数量随滑杆）
    var i, x, y, r;
    var snowCount = Math.round(state.snow * 4.5);
    for (i = 0; i < snowCount; i++) {
      x = Math.random() * W; y = Math.random() * H; r = Math.random() * 4 + 1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(" + style.snow[i % style.snow.length] + "," + (0.35 + Math.random() * 0.6) + ")";
      ctx.fill();
    }
    for (i = 0; i < Math.round(state.snow * 1.1); i++) {
      drawSparkle(ctx, Math.random() * W, Math.random() * H,
        Math.random() * 13 + 5, "rgba(" + style.snow[i % style.snow.length] + ",0.95)");
    }

    // 装饰品
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    state.decor.forEach(function (key) {
      DECOR[key].spots.forEach(function (s) {
        var size = s[2] * (W / 460) * 1.15;
        ctx.font = size + "px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
        ctx.shadowColor = "rgba(0,0,0,0.7)";
        ctx.shadowBlur = 16;
        ctx.fillText(DECOR[key].icon, s[0] / 100 * W, s[1] / 100 * H);
      });
    });
    ctx.shadowBlur = 0;

    presentSave(canvas, "水晶圣诞树-" + style.name + ".png");
  });


  // ---------- 动态雪花视频 ----------
  document.getElementById("videoBtn").addEventListener("click", function () {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      tip.textContent = "这个浏览器不支持生成视频，换 Chrome 或 Safari 打开链接再试。";
      return;
    }
    var btn = document.getElementById("videoBtn");
    btn.disabled = true;
    var W = 720, H = 1020;
    var canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext("2d");
    var style = STYLES[state.style];
    var flakes = [];
    var count = Math.round(state.snow * 3.2);
    for (var i = 0; i < count; i++) {
      flakes.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 3.4 + 1,
        vy: Math.random() * 1.8 + 0.7, sway: Math.random() * Math.PI * 2,
        star: Math.random() < 0.18, hue: style.snow[i % style.snow.length] });
    }
    var mime = ["video/mp4", "video/webm;codecs=vp9", "video/webm"].filter(function (m) {
      return MediaRecorder.isTypeSupported(m);
    })[0] || "";
    var rec = new MediaRecorder(canvas.captureStream(30), mime ? { mimeType: mime, videoBitsPerSecond: 6000000 } : undefined);
    var chunks = [];
    rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      btn.disabled = false;
      btn.textContent = "🎬 生成动态雪花视频";
      var type = mime || "video/webm";
      var ext = type.indexOf("mp4") >= 0 ? "mp4" : "webm";
      var blob = new Blob(chunks, { type: type });
      var name = "水晶圣诞树-" + style.name + "-动态雪花." + ext;
      lastFile = new File([blob], name, { type: type });
      var url = URL.createObjectURL(blob);
      savePreview.hidden = true;
      saveVideo.src = url;
      saveVideo.hidden = false;
      saveModal.hidden = false;
      var a = document.createElement("a");
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      tip.textContent = "动态视频生成好了，雪花会一直飘。没有自动下载的话，点分享保存。";
    };
    var start = performance.now(), DUR = 5000;
    function draw(now) {
      var t = (now - start) / 1000;
      ctx.drawImage(treeImg, 0, 0, W, H);
      var tint = ctx.createLinearGradient(0, 0, 0, H);
      tint.addColorStop(0, style.tint + (0.05 + state.glow / 100 * 0.12) + ")");
      tint.addColorStop(1, style.tint + (0.10 + state.glow / 100 * 0.18) + ")");
      ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H);
      var halo = ctx.createRadialGradient(W/2, H*0.45, 10, W/2, H*0.45, W*0.75);
      halo.addColorStop(0, style.tint + (state.glow / 100 * 0.32) + ")");
      halo.addColorStop(1, style.tint + "0)");
      ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
      flakes.forEach(function (f) {
        f.y += f.vy; f.sway += 0.02; f.x += Math.sin(f.sway) * 0.8;
        if (f.y > H + 12) { f.y = -12; f.x = Math.random() * W; }
        if (f.star) drawSparkle(ctx, f.x, f.y, f.r * 3.4, "rgba(" + f.hue + ",0.95)");
        else {
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(" + f.hue + ",0.92)"; ctx.fill();
        }
      });
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      state.decor.forEach(function (key) {
        DECOR[key].spots.forEach(function (sp, idx) {
          var size = sp[2] * (W / 460) * 1.15;
          ctx.font = size + "px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
          ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 14;
          ctx.fillText(DECOR[key].icon, sp[0]/100*W, sp[1]/100*H + Math.sin(t*1.8 + idx) * 6);
        });
      });
      ctx.shadowBlur = 0;
      var left = Math.max(0, Math.ceil((DUR - (now - start)) / 1000));
      btn.textContent = "🎬 正在生成动态视频… " + left + "秒";
      if (now - start < DUR) requestAnimationFrame(draw);
      else rec.stop();
    }
    rec.start();
    requestAnimationFrame(draw);
  });

  // ---------- 星空雪花动态 ----------
  var canvas = document.getElementById("sky");
  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, flakes = [], stars = [], bursts = [];
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    var n = Math.round(state.snow * 2.6);
    flakes = [];
    for (var i = 0; i < n; i++) {
      flakes.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 2.6 + 0.7,
        vy: Math.random() * 0.9 + 0.35,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.012 + 0.004,
        star: Math.random() < 0.16,
        hue: STYLES[state.style].snow[i % 4]
      });
    }
    stars = [];
    for (var j = 0; j < 90; j++) {
      stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.5 + 0.4, p: Math.random() * Math.PI * 2 });
    }
  }
  window.addEventListener("resize", resize);

  function burst(x, y) {
    for (var i = 0; i < 14; i++) {
      bursts.push({
        x: x, y: y,
        vx: (Math.random() - 0.5) * 2.4,
        vy: (Math.random() - 0.7) * 2.4,
        life: 1, r: Math.random() * 5 + 2,
        color: "rgba(" + STYLES[state.style].snow[i % 4] + ",0.95)"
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
  render();
  frame();
})();
