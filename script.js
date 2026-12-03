(function () {
  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // 트리 애니메이션 구간(프레임)
  const TREE_INTRO = [0, 90];   // PART 1
  const TREE_LOOP = [90, 450];  // PART 2 (반복)
  // PART 3 = TREE_INTRO 구간을 역재생 (90 → 0)

  const id = (new URLSearchParams(location.search).get("id") || "")
    .trim()
    .padStart(2, "0");

  const src = Object.hasOwn(CONFIG.images, id) ? CONFIG.images[id] : null;

  const fail = (message) => {
    ["treeSec", "wreathSec", "reveal"].forEach((k) => ($(k).hidden = true));
    $("error").hidden = false;
    console.error("QR 이벤트 오류:", message);
  };

  if (!src) {
    fail("등록되지 않은 QR ID: " + id);
    return;
  }

  // ---------- 개인 이미지 미리 로딩 ----------
  const photo = $("photo");
  const imageReady = new Promise((resolve) => {
    const finish = (loaded) => {
      photo.onload = null;
      photo.onerror = null;
      resolve(loaded);
    };
    photo.onload = () => finish(true);
    photo.onerror = () => finish(false);
    photo.src = src;
    if (photo.complete) finish(photo.naturalWidth > 0);
  });

  // ---------- 유틸 ----------
  const loadJSON = (url) =>
    fetch(url).then((r) => {
      if (!r.ok) throw new Error(url + " (" + r.status + ")");
      return r.json();
    });

  // Lottie 이벤트를 한 번만 기다림
  const once = (anim, evt) =>
    new Promise((resolve) => {
      const handler = () => {
        anim.removeEventListener(evt, handler);
        resolve();
      };
      anim.addEventListener(evt, handler);
    });

  const makeAnim = (container, data) =>
    lottie.loadAnimation({
      container,
      renderer: "svg",
      loop: false,
      autoplay: false,
      animationData: data,
    });

  // ---------- 메인 시퀀스 ----------
  async function run() {
    // 겨우살이 JSON은 백그라운드로 미리 로딩 (트리 시작을 기다리게 하지 않음)
    const wreathDataPromise = loadJSON(CONFIG.wreath);
    wreathDataPromise.catch(() => {}); // 실제 에러 처리는 4단계에서

    let treeData;
    try {
      treeData = await loadJSON(CONFIG.tree);
    } catch (e) {
      fail("트리 애니메이션 로딩 실패: " + e.message);
      return;
    }

    const tree = makeAnim($("treeAnim"), treeData);

    // 1. 트리 PART 1 (0~90)
    tree.playSegments(TREE_INTRO, true);
    await once(tree, "complete");

    // 2. 트리 PART 2 (90~450 반복) + 버튼 표시
    tree.loop = true;
    tree.playSegments(TREE_LOOP, true);

    const btn = $("openBtn");
    btn.hidden = false;
    requestAnimationFrame(() => btn.classList.add("show"));

    await new Promise((resolve) =>
      btn.addEventListener("click", resolve, { once: true })
    );

    // 3. 트리 PART 3 (90 → 0 역재생)
    btn.disabled = true;
    btn.classList.remove("show");

    tree.loop = false;

    const reverseDone = once(tree, "complete"); // 재생 전에 리스너 먼저 등록
    tree.setDirection(-1);
    tree.playSegments(TREE_INTRO, true); // [0, 90] 구간을 역방향 → 90에서 시작해 0으로

    await reverseDone;

    // 4. 겨우살이 (처음 → 끝)
    let wreathData;
    try {
      wreathData = await wreathDataPromise;
    } catch (e) {
      fail("겨우살이 애니메이션 로딩 실패: " + e.message);
      return;
    }

    $("treeSec").classList.add("out");
    await wait(500);
    $("treeSec").hidden = true;

    $("wreathSec").hidden = false;
    const wreath = makeAnim($("wreathAnim"), wreathData);
    wreath.goToAndPlay(0, true);
    await once(wreath, "complete");

    // 5. 개인 이미지 표시
    const loaded = await imageReady;
    if (!loaded) {
      fail("이미지 파일을 불러오지 못함: " + src);
      return;
    }

    $("wreathSec").classList.add("out");
    await wait(500);
    $("wreathSec").hidden = true;

    $("reveal").hidden = false;
    requestAnimationFrame(() => $("reveal").classList.add("show"));
  }

  run().catch((e) => fail(e));

  // ---------- 눈 내리는 효과 ----------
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