(function () {
  const $ = (id) => document.getElementById(id);
  const raw = new URLSearchParams(location.search).get("id") || "";
  const id = raw.padStart(2, "0");
  const src = CONFIG.images[id];

  if (!src) { $("intro").hidden = true; $("error").hidden = false; return; }

  // 이미지 미리 로드 (기록 저장 없음: 매번 처음부터 시작)
  const img = $("photo");
  img.src = src;

  $("openBtn").addEventListener("click", function () {
    this.disabled = true;
    $("gift").classList.add("open");
    this.classList.add("hide");
    document.querySelector(".hint").classList.add("hide");
    setTimeout(function () {
      $("intro").hidden = true;
      $("reveal").hidden = false;
      requestAnimationFrame(() => $("reveal").classList.add("show"));
    }, CONFIG.openDelayMs);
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
