
(function () {
  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const id = (new URLSearchParams(location.search).get("id") || "")
    .trim()
    .padStart(2, "0");

  const src = Object.hasOwn(CONFIG.images, id)
    ? CONFIG.images[id]
    : null;

  const fail = (message) => {
    ["cover", "unbox", "reveal"].forEach((k) => ($(k).hidden = true));
    $("error").hidden = false;
    console.error("QR 이벤트 오류:", message);
  };

  if (!src) {
    fail("등록되지 않은 QR ID: " + id);
    return;
  }

  const cover = $("coverImg");
  cover.onerror = () => {
    console.error("첫 화면 이미지 로딩 실패:", CONFIG.cover);
  };
  cover.src = CONFIG.cover;

  const photo = $("photo");

  // 이미지 주소를 먼저 지정하고 로딩 완료 여부 확인
  const ready = new Promise((resolve) => {
    const finish = (loaded) => {
      photo.onload = null;
      photo.onerror = null;
      resolve(loaded);
    };

    photo.onload = () => finish(true);
    photo.onerror = () => finish(false);

    photo.src = src;

    // 캐시된 이미지 등 이미 로딩이 끝난 경우 처리
    if (photo.complete) {
      finish(photo.naturalWidth > 0);
    }
  });

  $("openBtn").addEventListener("click", async function () {
    this.disabled = true;

    $("cover").classList.add("out");
    await wait(600);

    $("cover").hidden = true;
    $("unbox").hidden = false;

    const g = $("gift");
    requestAnimationFrame(() => g.classList.add("in"));

    await wait(700);
    g.classList.add("shake");

    await wait(900);
    g.classList.remove("shake");
    g.classList.add("open");

    $("flash").classList.add("go");

    await wait(CONFIG.openDelayMs);

    const loaded = await ready;

    if (!loaded) {
      fail("이미지 파일을 불러오지 못함: " + src);
      return;
    }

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
