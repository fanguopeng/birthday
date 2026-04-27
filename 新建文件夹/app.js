const BLESSING_CONFIG = {
  particleTexts: ["Hi {name}", "祝你", "生日快乐", "happy birthday"],
  cakeText: "Happy Birthday {name}",
  cardText: "生日快乐！{name} · 幸运数字 {number}",
  cakeBlessings: [
    "生日快乐，愿你天天开心",
    "愿所有美好都如期而至",
    "新的一岁，平安顺遂",
    "愿你被爱包围，闪闪发光",
    "愿今天的你比昨天更幸福",
    "心想事成，万事胜意",
    "愿你笑容常在，好运常伴",
    "岁岁欢愉，年年胜意",
    "愿你前路灿烂，未来可期",
    "祝你生日快乐，永远少年"
  ],
  memoryTitle: "美好的时光",
  memorySubtitle: "Time Flies, Memories Stay",
  finalText: "生日快乐",
  backgroundMusic:
    "https://cdn.pixabay.com/download/audio/2022/03/10/audio_5887bfe8ef.mp3?filename=happy-birthday-royalty-free-music-11213.mp3",
  sceneDuration: {
    cake: 9000,
    final: 14000
  },
  timelineItems: [
    { date: "2023-01-02", text: "第一次一起过生日，蛋糕的甜和笑容一样难忘。", image: "" },
    { date: "2024-01-02", text: "把心愿写在光影里，愿你被岁月温柔收藏。", image: "" },
    { date: "2025-01-02", text: "每一次庆祝都在提醒我们，平凡日子也闪闪发光。", image: "" },
    { date: "2026-01-02", text: "愿你继续被爱包围，勇敢奔向更好的自己。", image: "" }
  ]
};

const els = {
  scenes: {
    login: document.getElementById("loginScene"),
    intro: document.getElementById("introScene"),
    cake: document.getElementById("cakeScene"),
    final: document.getElementById("finalScene")
  },
  nameInput: document.getElementById("nameInput"),
  numberInput: document.getElementById("numberInput"),
  enterBtn: document.getElementById("enterBtn"),
  editorNameInput: document.getElementById("editorNameInput"),
  editorNumberInput: document.getElementById("editorNumberInput"),
  editorFinalTextInput: document.getElementById("editorFinalTextInput"),
  editorMusicUrlInput: document.getElementById("editorMusicUrlInput"),
  publicBaseUrlInput: document.getElementById("publicBaseUrlInput"),
  editorMusicFileInput: document.getElementById("editorMusicFileInput"),
  editorImagesInput: document.getElementById("editorImagesInput"),
  editorCakeImagesInput: document.getElementById("editorCakeImagesInput"),
  previewBtn: document.getElementById("previewBtn"),
  shareBtn: document.getElementById("shareBtn"),
  downloadQrBtn: document.getElementById("downloadQrBtn"),
  qrCanvas: document.getElementById("qrCanvas"),
  qrHint: document.getElementById("qrHint"),
  loginError: document.getElementById("loginError"),
  introCanvas: document.getElementById("introCanvas"),
  cakeTitle: document.getElementById("cakeTitle"),
  floatingCards: document.getElementById("floatingCards"),
  fireworkCanvas: document.getElementById("fireworkCanvas"),
  finalTextCanvas: document.getElementById("finalTextCanvas"),
  restartBtn: document.getElementById("restartBtn"),
  musicToggleBtn: document.getElementById("musicToggleBtn"),
  bgMusic: document.getElementById("bgMusic")
};

const runtime = {
  name: "",
  number: "",
  fireworkRunner: null,
  finalTextRunner: null,
  musicReady: false,
  cakeCardImages: [],
  flowToken: 0,
  lastQrLink: "",
  hasQrReady: false
};

async function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("读取文件失败"));
    reader.readAsDataURL(file);
  });
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function buildShareLink() {
  const manualBase = els.publicBaseUrlInput.value.trim();
  let url;
  if (manualBase) {
    try {
      url = new URL(manualBase);
    } catch (_error) {
      throw new Error("INVALID_PUBLIC_URL");
    }
  } else {
    url = new URL(window.location.href);
  }

  if (url.protocol === "file:") {
    throw new Error("LOCAL_FILE_URL");
  }

  const name = els.editorNameInput.value.trim() || els.nameInput.value.trim();
  const number = els.editorNumberInput.value.trim() || els.numberInput.value.trim();
  if (name) {
    url.searchParams.set("name", name);
  } else {
    url.searchParams.delete("name");
  }
  if (number) {
    url.searchParams.set("number", number);
  } else {
    url.searchParams.delete("number");
  }
  return url.toString();
}

async function generateQrCode() {
  let link = "";
  try {
    link = buildShareLink();
  } catch (error) {
    if (String(error.message) === "INVALID_PUBLIC_URL") {
      els.qrHint.textContent = "公开访问地址格式不正确，请填写完整 https:// 地址。";
      els.loginError.style.color = "#dc2626";
      els.loginError.textContent = "二维码生成失败";
      return;
    }
    if (String(error.message) === "LOCAL_FILE_URL") {
      els.qrHint.textContent = "当前是本地文件地址，请先部署并填写公开访问地址再生成二维码。";
      els.loginError.style.color = "#dc2626";
      els.loginError.textContent = "请先部署后再分享";
      return;
    }
    throw error;
  }

  runtime.lastQrLink = link;
  runtime.hasQrReady = false;

  try {
    if (window.QRCode?.toCanvas) {
      await window.QRCode.toCanvas(els.qrCanvas, link, {
        width: 190,
        margin: 1,
        color: {
          dark: "#111111",
          light: "#ffffff"
        }
      });
      runtime.hasQrReady = true;
    } else {
      throw new Error("QRCode library unavailable");
    }

    els.qrHint.textContent = "二维码已生成，扫码即可打开页面。";
    els.loginError.style.color = "#166534";
    els.loginError.textContent = "二维码已更新";
  } catch (_error) {
    // Fallback: use online QR image service when local QR library fails.
    const fallbackUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
      link
    )}`;
    const img = new Image();
    img.crossOrigin = "anonymous";

    const fallbackOk = await new Promise((resolve) => {
      img.onload = () => {
        const ctx = els.qrCanvas.getContext("2d");
        ctx.clearRect(0, 0, els.qrCanvas.width, els.qrCanvas.height);
        ctx.drawImage(img, 0, 0, els.qrCanvas.width, els.qrCanvas.height);
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = fallbackUrl;
    });

    if (fallbackOk) {
      runtime.hasQrReady = true;
      els.qrHint.textContent = "二维码已生成（备用模式）。";
      els.loginError.style.color = "#166534";
      els.loginError.textContent = "二维码已更新";
      return;
    }

    els.qrHint.textContent = "二维码生成失败，请检查网络后重试。";
    els.loginError.style.color = "#dc2626";
    els.loginError.textContent = "二维码生成失败";
  }
}

function downloadQrCode() {
  if (!runtime.hasQrReady) {
    els.loginError.style.color = "#dc2626";
    els.loginError.textContent = "请先生成二维码";
    return;
  }

  const name = (els.editorNameInput.value.trim() || "birthday").replace(/[\\/:*?"<>|]/g, "_");
  try {
    const dataUrl = els.qrCanvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `${name}-qrcode.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch (_error) {
    if (runtime.lastQrLink) {
      const fallbackUrl = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&data=${encodeURIComponent(
        runtime.lastQrLink
      )}`;
      const a = document.createElement("a");
      a.href = fallbackUrl;
      a.download = `${name}-qrcode.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  }
}

async function applyEditorSettings() {
  const name = els.editorNameInput.value.trim();
  const number = els.editorNumberInput.value.trim();
  if (name) {
    els.nameInput.value = name;
    runtime.name = name;
  }
  if (number) {
    els.numberInput.value = number;
    runtime.number = number;
  }

  const finalText = els.editorFinalTextInput.value.trim();
  if (finalText) {
    BLESSING_CONFIG.finalText = finalText;
  }

  const musicUrl = els.editorMusicUrlInput.value.trim();
  if (musicUrl) {
    BLESSING_CONFIG.backgroundMusic = musicUrl;
    runtime.musicReady = false;
  }

  const musicFile = els.editorMusicFileInput.files?.[0];
  if (musicFile) {
    BLESSING_CONFIG.backgroundMusic = await readFileAsDataUrl(musicFile);
    runtime.musicReady = false;
  }

  const files = Array.from(els.editorImagesInput.files || []);
  if (files.length) {
    const imageUrls = await Promise.all(files.slice(0, 4).map(readFileAsDataUrl));
    imageUrls.forEach((src, index) => {
      BLESSING_CONFIG.timelineItems[index].image = src;
    });
  }

  const cakeCardFiles = Array.from(els.editorCakeImagesInput.files || []);
  if (cakeCardFiles.length) {
    runtime.cakeCardImages = await Promise.all(cakeCardFiles.slice(0, 8).map(readFileAsDataUrl));
  }

  if (runtime.name) {
    els.loginError.style.color = "#166534";
    els.loginError.textContent = "预览配置已更新";
    renderCakeCards();
  }
}

function fillTemplate(template) {
  return template
    .replaceAll("{name}", runtime.name)
    .replaceAll("{number}", runtime.number);
}

function showScene(key) {
  Object.values(els.scenes).forEach((scene) => scene.classList.remove("active"));
  els.scenes[key].classList.add("active");
}

function resizeCanvas(canvas, ctx) {
  const ratio = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { width, height };
}

function createTextTargets(text, width, height) {
  const off = document.createElement("canvas");
  off.width = width;
  off.height = height;
  const offCtx = off.getContext("2d");
  const fontSize = Math.max(56, Math.min(210, Math.floor(width / Math.max(text.length, 4) * 1.26)));
  offCtx.clearRect(0, 0, width, height);
  offCtx.fillStyle = "#fff";
  offCtx.textAlign = "center";
  offCtx.textBaseline = "middle";
  offCtx.font = `700 ${fontSize}px "Microsoft YaHei", sans-serif`;
  offCtx.fillText(text, width / 2, height / 2);

  const img = offCtx.getImageData(0, 0, width, height).data;
  const step = 6;
  const targets = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = img[(y * width + x) * 4 + 3];
      if (alpha > 130) targets.push({ x, y });
    }
  }
  return targets;
}

async function playParticleLines(canvas, lines, sceneColor) {
  const ctx = canvas.getContext("2d");
  const { width, height } = resizeCanvas(canvas, ctx);
  const particles = [];

  function drawBackground() {
    if (sceneColor === "transparent") {
      ctx.clearRect(0, 0, width, height);
      return;
    }
    ctx.fillStyle = sceneColor;
    ctx.fillRect(0, 0, width, height);
  }

  function animateToTargets(targets, duration) {
    particles.length = 0;
    targets.forEach((target) => {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        tx: target.x + (Math.random() - 0.5) * 1.5,
        ty: target.y + (Math.random() - 0.5) * 1.5
      });
    });

    return new Promise((resolve) => {
      const start = performance.now();
      function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        drawBackground();
        particles.forEach((pt) => {
          const ease = 0.09;
          pt.x += (pt.tx - pt.x) * ease;
          pt.y += (pt.ty - pt.y) * ease;
          pt.x += (Math.random() - 0.5) * 0.25;
          pt.y += (Math.random() - 0.5) * 0.25;
          ctx.fillStyle = "#f8fdff";
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.05, 0, Math.PI * 2);
          ctx.fill();
        });
        if (p < 1) {
          requestAnimationFrame(tick);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(tick);
    });
  }

  function hold(ms) {
    return new Promise((resolve) => {
      const start = performance.now();
      function tick(now) {
        drawBackground();
        particles.forEach((pt) => {
          pt.x += (Math.random() - 0.5) * 0.55;
          pt.y += (Math.random() - 0.5) * 0.55;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.05, 0, Math.PI * 2);
          ctx.fill();
        });
        if (now - start < ms) {
          requestAnimationFrame(tick);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(tick);
    });
  }

  for (const line of lines) {
    const targets = createTextTargets(line, width, height);
    await animateToTargets(targets, 850);
    await hold(1100);
  }
}

function fallbackImage(index) {
  const shades = ["#d8edf3", "#dfeef6", "#cfe8ef", "#ddeff5"];
  const color = shades[index % shades.length].replace("#", "");
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="#${color}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#6b8f9a" font-size="42">Happy Birthday</text></svg>`
  )}`;
}

function renderCakeCards() {
  els.floatingCards.innerHTML = "";
  const cardImages = runtime.cakeCardImages.length
    ? runtime.cakeCardImages
    : BLESSING_CONFIG.timelineItems.map((item) => item.image).filter(Boolean);
  const slots = [];
  const total = 24;
  const placements = [];
  const cardW = 10;
  const cardH = 16;
  const minGap = 1.2;
  const forbidden = { left: 31, right: 69, top: 28, bottom: 72 };

  function overlaps(a, b) {
    return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
  }

  for (let i = 0; i < total; i += 1) {
    let chosen = null;
    for (let attempt = 0; attempt < 140; attempt += 1) {
      const candidateLeft = 2 + Math.random() * 86;
      const candidateTop = 3 + Math.random() * 82;
      const rect = {
        left: candidateLeft - minGap,
        right: candidateLeft + cardW + minGap,
        top: candidateTop - minGap,
        bottom: candidateTop + cardH + minGap
      };
      if (overlaps(rect, forbidden)) continue;
      if (placements.some((p) => overlaps(rect, p))) continue;
      chosen = { left: candidateLeft, top: candidateTop, rect };
      break;
    }
    if (!chosen) {
      const fallbackLeft = i % 2 === 0 ? 6 + Math.random() * 18 : 76 + Math.random() * 10;
      const fallbackTop = 4 + Math.random() * 80;
      chosen = {
        left: fallbackLeft,
        top: fallbackTop,
        rect: {
          left: fallbackLeft - minGap,
          right: fallbackLeft + cardW + minGap,
          top: fallbackTop - minGap,
          bottom: fallbackTop + cardH + minGap
        }
      };
    }
    placements.push(chosen.rect);
    slots.push({ left: chosen.left, top: chosen.top });
  }

  for (let i = 0; i < slots.length; i += 1) {
    const card = document.createElement("article");
    card.className = "float-card";
    card.style.left = `${slots[i].left}%`;
    card.style.top = `${slots[i].top}%`;
    card.style.animationDelay = `${Math.random() * 2.2}s`;
    card.style.animationDuration = `${5.6 + Math.random() * 2.8}s`;

    const img = document.createElement("img");
    img.src = cardImages[i % Math.max(cardImages.length, 1)] || fallbackImage(i);
    img.alt = "生日卡片";
    const text = document.createElement("p");
    const randomBlessing =
      BLESSING_CONFIG.cakeBlessings[
        Math.floor(Math.random() * BLESSING_CONFIG.cakeBlessings.length)
      ];
    text.textContent = fillTemplate(randomBlessing);

    card.appendChild(img);
    card.appendChild(text);
    els.floatingCards.appendChild(card);
  }
}

function createFireworkRunner(canvas) {
  const ctx = canvas.getContext("2d");
  const sparks = [];
  const palette = [
    [120, 100, 58], // green
    [55, 100, 62], // yellow
    [285, 100, 63], // purple
    [185, 100, 60] // cyan
  ];
  let rafId = 0;
  let cooldown = 0;
  let pointerCooldown = 0;
  let width = window.innerWidth;
  let height = window.innerHeight;

  function resize() {
    const size = resizeCanvas(canvas, ctx);
    width = size.width;
    height = size.height;
  }

  function burst(x, y, intensity = 1) {
    const n = Math.floor((44 + Math.random() * 34) * intensity);
    const [h, s, l] = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < n; i += 1) {
      const angle = (Math.PI * 2 * i) / n;
      const speed = 1.8 + Math.random() * 3.6 * intensity;
      const ttl = 52 + Math.floor(Math.random() * 26);
      sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        size: 1.2 + Math.random() * 1.8,
        ttl,
        age: 0,
        color: `hsla(${h + (Math.random() - 0.5) * 18}, ${s}%, ${l}%, 1)`
      });
    }
  }

  function spawnAutoBurst() {
    const x = 60 + Math.random() * (width - 120);
    const y = 40 + Math.random() * (height * 0.58);
    burst(x, y, 1);
  }

  function onPointerMove(event) {
    pointerCooldown -= 1;
    if (pointerCooldown > 0) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    burst(x, y, 0.45);
    pointerCooldown = 5;
  }

  function onPointerClick(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    burst(x, y, 1.2);
  }

  function tick() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.fillRect(0, 0, width, height);
    cooldown -= 1;
    if (cooldown <= 0) {
      spawnAutoBurst();
      cooldown = 15 + Math.floor(Math.random() * 11);
    }
    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const p = sparks[i];
      p.px = p.x;
      p.py = p.y;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.992;
      p.vy = p.vy * 0.992 + 0.018;
      p.age += 1;
      p.alpha = Math.max(0, 1 - p.age / p.ttl);
      if (p.alpha < 0.02) {
        sparks.splice(i, 1);
        continue;
      }

      // Trailing light stroke
      ctx.globalAlpha = p.alpha;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = Math.max(0.8, p.size * 0.9);
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      // Core glowing particle
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    rafId = requestAnimationFrame(tick);
  }

  return {
    start() {
      resize();
      window.addEventListener("resize", resize);
      canvas.addEventListener("mousemove", onPointerMove);
      canvas.addEventListener("click", onPointerClick);
      tick();
    },
    stop() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", onPointerMove);
      canvas.removeEventListener("click", onPointerClick);
      sparks.length = 0;
      ctx.clearRect(0, 0, width, height);
    }
  };
}

function createFinalTextRunner(canvas, text) {
  const ctx = canvas.getContext("2d");
  let rafId = 0;
  let particles = [];
  let targets = [];
  let width = 0;
  let height = 0;
  let frame = 0;

  function rebuildTargets() {
    const resized = resizeCanvas(canvas, ctx);
    width = resized.width;
    height = resized.height;
    targets = createTextTargets(text, width, height);
    if (!targets.length) {
      targets = createTextTargets("生日快乐", width, height);
    }
    particles = targets.map((target) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      tx: target.x,
      ty: target.y
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    frame += 1;
    const twinkle = 0.72 + (Math.sin(frame * 0.08) + 1) * 0.14;

    // Fallback glow text layer so the words are always visible.
    const baseFontSize = Math.max(92, Math.min(220, Math.floor(width * 0.17)));
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${baseFontSize}px "Microsoft YaHei","PingFang SC",sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.shadowBlur = 26;
    ctx.shadowColor = "rgba(255,255,255,0.55)";
    ctx.fillText(text || "生日快乐", width / 2, height / 2);
    ctx.restore();

    particles.forEach((p) => {
      p.x += (p.tx - p.x) * 0.08 + (Math.random() - 0.5) * 0.2;
      p.y += (p.ty - p.y) * 0.08 + (Math.random() - 0.5) * 0.2;
      const alpha = twinkle + Math.random() * 0.18;
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.shadowBlur = 18;
      ctx.shadowColor = "rgba(255,255,255,0.95)";
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.15, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    rafId = requestAnimationFrame(tick);
  }

  return {
    start() {
      rebuildTargets();
      window.addEventListener("resize", rebuildTargets);
      tick();
    },
    stop() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", rebuildTargets);
      ctx.clearRect(0, 0, width, height);
      particles = [];
      targets = [];
    }
  };
}

async function runFlow() {
  if (runtime.fireworkRunner) {
    runtime.fireworkRunner.stop();
    runtime.fireworkRunner = null;
  }
  if (runtime.finalTextRunner) {
    runtime.finalTextRunner.stop();
    runtime.finalTextRunner = null;
  }

  const token = runtime.flowToken;
  showScene("intro");
  const lines = BLESSING_CONFIG.particleTexts.map((line) => fillTemplate(line));
  await playParticleLines(els.introCanvas, lines, "#7faab5");
  if (token !== runtime.flowToken) return;

  showScene("cake");
  els.cakeTitle.textContent = fillTemplate(BLESSING_CONFIG.cakeText);
  renderCakeCards();
  await wait(BLESSING_CONFIG.sceneDuration.cake);
  if (token !== runtime.flowToken) return;

  showScene("final");
  runtime.fireworkRunner = createFireworkRunner(els.fireworkCanvas);
  runtime.fireworkRunner.start();
  runtime.finalTextRunner = createFinalTextRunner(
    els.finalTextCanvas,
    fillTemplate(BLESSING_CONFIG.finalText)
  );
  runtime.finalTextRunner.start();
  await wait(BLESSING_CONFIG.sceneDuration.final);
}

function stopAllRunners() {
  if (runtime.fireworkRunner) {
    runtime.fireworkRunner.stop();
    runtime.fireworkRunner = null;
  }
  if (runtime.finalTextRunner) {
    runtime.finalTextRunner.stop();
    runtime.finalTextRunner = null;
  }
}

function restartFromBeginning() {
  runtime.flowToken += 1;
  stopAllRunners();
  showScene("login");
  els.enterBtn.disabled = false;
  els.loginError.style.color = "#334155";
  els.loginError.textContent = "已重置，可重新开始";
}

function prepareMusic() {
  if (runtime.musicReady) return;
  els.bgMusic.src = BLESSING_CONFIG.backgroundMusic;
  runtime.musicReady = true;
}

function toggleMusic() {
  prepareMusic();
  if (els.bgMusic.paused) {
    els.bgMusic.play().catch(() => {});
    return;
  }
  els.bgMusic.pause();
}

async function onEnter() {
  const name = els.nameInput.value.trim();
  const number = els.numberInput.value.trim();
  if (!name) {
    els.loginError.style.color = "#dc2626";
    els.loginError.textContent = "请先输入名字";
    return;
  }
  if (!number) {
    els.loginError.style.color = "#dc2626";
    els.loginError.textContent = "请先输入你喜欢的数字";
    return;
  }

  runtime.name = name;
  runtime.number = number;
  runtime.flowToken += 1;
  els.loginError.textContent = "";
  els.enterBtn.disabled = true;
  prepareMusic();
  els.bgMusic.play().catch(() => {});
  await runFlow();
}

function initialize() {
  const params = new URLSearchParams(window.location.search);
  const presetName = params.get("name");
  const presetNumber = params.get("number");
  if (presetName) els.nameInput.value = presetName;
  if (presetNumber) els.numberInput.value = presetNumber;
  if (presetName) els.editorNameInput.value = presetName;
  if (presetNumber) els.editorNumberInput.value = presetNumber;
  els.editorFinalTextInput.value = BLESSING_CONFIG.finalText;
  els.editorMusicUrlInput.value = BLESSING_CONFIG.backgroundMusic;

  els.enterBtn.addEventListener("click", onEnter);
  els.shareBtn.addEventListener("click", generateQrCode);
  els.downloadQrBtn.addEventListener("click", downloadQrCode);
  els.previewBtn.addEventListener("click", applyEditorSettings);
  els.restartBtn.addEventListener("click", restartFromBeginning);
  els.nameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") onEnter();
  });
  els.numberInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") onEnter();
  });
  els.musicToggleBtn.addEventListener("click", toggleMusic);
  generateQrCode();
}

initialize();
