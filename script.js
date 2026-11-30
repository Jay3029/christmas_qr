(function () {
  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const id = (new URLSearchParams(location.search).get("id") || "").trim().padStart(2, "0");
  const src = Object.hasOwn(CONFIG.images, id) ? CONFIG.images[id] : null;
  const fail = () => { ["cover", "unbox", "reveal"].forEach((k) => ($(k).hidden = true)); $("error").hidden = false; };
  if (!src) { fail(); return; }

  // 표지·개인 이미지 미리 로드 (기록 저장 없음: 매번 처음부터 시작)
  const cover = $("coverImg");
  cover.onerror = () => (cover.hidden = true);
  cover.src = CONFIG.cover;
  const photo = $("photo");
  const ready = new Promise((res) => { photo.onload = photo.onerror = res; });
  photo.src = src;

  $("openBtn").addEventListener("click", async function () {
    this.disabled = true;
    $("cover").classList.add("out");
    await wait(600);
    $("cover").hidden = true;
    $("unbox").hidden = false;
    const g = $("gift");
    requestAnimationFrame(() => g.classList.add("in"));
    await wait(700);
    g.classList.add("shake");           // 상자 흔들림
    await wait(900);
    g.classList.remove("shake");
    g.classList.add("open");            // 뚜껑 열림 + 빛
    $("flash").classList.add("go");
    await wait(CONFIG.openDelayMs);
    await ready;
    if (!photo.naturalWidth) { fail(); return; }
    $("unbox").hidden = true;
    $("reveal").hidden = false;
    requestAnimationFrame(() => $("reveal").classList.add("show"));
  });

  // 눈 내리는 효과
  const snow = $("snow");
  for (let i = 0; i < 40; i++) {
    const s = document.createElement("span");
    s.style.left = Math.random() * 100 + "%";
    s.style.animationDuration = 6 + Math.random() * 8 + "s";
    s.style.animationDelay = -Math.random() * 10 + "s";
    s.style.opacity = 0.3 + Math.random() * 0.6;
    s.style.setProperty("--sz", 2 + Math.random() * 4 + "px");
    snow.appendChild(s);
  }
})();
