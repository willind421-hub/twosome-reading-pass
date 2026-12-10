const MENU_ITEMS = [
  {
    id: 1,
    signal: "SIGNAL 01",
    ribbonColor: "#7A1624",
    thumb: "assets/cake-01.png",
    name: "벨지안 가나슈 초콜릿",
    shortName: "벨지안 가나슈",
    scene: "눈을 떴는데, 이름이 기억나지 않을 때",
    price: 6700,
  },
  {
    id: 2,
    signal: "SIGNAL 02",
    ribbonColor: "#D68A1E",
    thumb: "assets/cake-02.png",
    name: "스트로베리 생크림 레이어",
    shortName: "스트로베리 생크림",
    scene: "작은 숫자로 첫 단서를 풀어갈 때",
    price: 6700,
  },
  {
    id: 3,
    signal: "SIGNAL 03",
    ribbonColor: "#145A4A",
    thumb: "assets/cake-03.png",
    name: "피스타치오 말차 가토",
    shortName: "피스타치오 말차",
    scene: "아무도 없는 곳에서 친구를 만날 때",
    price: 6500,
  },
  {
    id: 4,
    signal: "SIGNAL 04",
    ribbonColor: "#DCD7CC",
    thumb: "assets/cake-04.png",
    name: "바닐라 크림치즈 레이어",
    shortName: "바닐라 크림치즈",
    scene: "어두워지는 빛을 조용히 마주할 때",
    price: 6500,
  },
  {
    id: 5,
    signal: "SIGNAL 05",
    ribbonColor: "#24272F",
    thumb: "assets/cake-05.png",
    name: "클래식 레드벨벳",
    shortName: "클래식 레드벨벳",
    scene: "앞으로 갈 이유가 분명해질 때",
    price: 6500,
  },
];

const STORAGE_KEY = "hailmary_twosome_order_v1";

const state = {
  step: 1, // 1 | 2 | 3 | 4
  selectedCakeId: 1,
  payMethod: "kakao", // 'kakao' | 'toss'
  orderNumber: "028",
  orderTime: "",
  paid: false,
};

function formatPrice(n) {
  return n.toLocaleString("ko-KR") + "원";
}

function getSelectedCake() {
  return MENU_ITEMS.find((m) => m.id === state.selectedCakeId) || MENU_ITEMS[0];
}

function getPayLabel() {
  return state.payMethod === "kakao" ? "카카오페이" : "토스페이";
}

function nowTimeStr() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function restoreState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved && saved.selectedCakeId) state.selectedCakeId = saved.selectedCakeId;
    if (saved && (saved.payMethod === "kakao" || saved.payMethod === "toss")) {
      state.payMethod = saved.payMethod;
    }
    if (saved && saved.orderNumber) state.orderNumber = saved.orderNumber;
    if (saved && saved.orderTime) state.orderTime = saved.orderTime;
    if (saved && saved.paid) {
      state.paid = true;
      state.step = 4;
    }
  } catch (_) {}
}

function renderBookshelf() {
  const container = document.getElementById("bookshelf-slots");
  if (!container) return;
  container.innerHTML = `<div class="bookshelf-pad"></div>`;
  MENU_ITEMS.forEach((item) => {
    const active = item.id === state.selectedCakeId;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `bookshelf-slot${active ? " is-selected" : ""}`;
    btn.setAttribute("aria-label", `${item.signal} ${item.name}`);
    btn.innerHTML = `<span class="slot-pip">0${item.id}</span>`;
    btn.addEventListener("click", () => selectCake(item.id));
    container.appendChild(btn);
  });
  const padRight = document.createElement("div");
  padRight.className = "bookshelf-pad";
  container.appendChild(padRight);
}

function renderCakeList() {
  const list = document.getElementById("cake-list");
  if (!list) return;
  list.innerHTML = "";
  MENU_ITEMS.forEach((item) => {
    const active = item.id === state.selectedCakeId;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cake-item${active ? " is-selected" : ""}`;
    btn.innerHTML = `
      <span class="cake-ribbon" style="background:${item.ribbonColor}"></span>
      <img class="cake-thumb" src="${item.thumb}" alt="${item.name}" />
      <div class="cake-info">
        <div class="cake-top-row">
          <span class="cake-sig">${item.signal}</span>
          <span class="cake-name">${item.name}</span>
        </div>
        <div class="cake-scene">${item.scene}</div>
      </div>
      <div class="cake-right">
        <span class="cake-price">${formatPrice(item.price)}</span>
        <span class="cake-radio" aria-hidden="true"></span>
      </div>
    `;
    btn.addEventListener("click", () => selectCake(item.id));
    list.appendChild(btn);
  });
}

function syncUI() {
  const cake = getSelectedCake();
  const priceText = formatPrice(cake.price);
  const payLabel = getPayLabel();

  // Step 2
  document.getElementById("s2-selected-code").textContent = `${cake.signal} · ${cake.name}`;
  document.getElementById("s2-selected-price").textContent = priceText;

  // Step 3
  document.getElementById("ticket-signal-code").textContent = cake.signal;
  document.getElementById("ticket-selected-menu").textContent = cake.name;
  document.getElementById("pay-total-amount").textContent = priceText;

  document.querySelectorAll(".pay-option").forEach((el) => {
    el.classList.toggle("is-selected", el.dataset.method === state.payMethod);
  });

  const payBtn = document.getElementById("pay-cta-btn");
  payBtn.classList.toggle("is-kakao", state.payMethod === "kakao");
  payBtn.classList.toggle("is-toss", state.payMethod === "toss");
  if (state.payMethod === "kakao") {
    payBtn.innerHTML = `
      <svg width="18" height="16" viewBox="0 0 24 22" fill="none" aria-hidden="true">
        <path d="M12 1C5.92 1 1 4.92 1 9.75c0 3.11 2.05 5.84 5.14 7.38l-1.3 4.78a.45.45 0 0 0 .68.5l5.55-3.68c.3.03.61.04.93.04 6.08 0 11-3.92 11-8.75S18.08 1 12 1Z" fill="#191919"/>
      </svg>
      <span>카카오페이로 ${priceText} 결제 연결</span>
      <span aria-hidden="true">↗</span>
    `;
  } else {
    payBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="rgba(255,255,255,0.2)"/>
        <path d="M8.5 13.5c1.8-4.2 5.2-6 7.5-5.5-.8 3.6-2.8 6.8-6.2 8.2-1.1.4-1.8-1.5-1.3-2.7Z" fill="#FFFFFF"/>
      </svg>
      <span>토스페이로 ${priceText} 결제 연결</span>
      <span aria-hidden="true">↗</span>
    `;
  }

  // Step 4
  document.getElementById("s4-order-number").textContent = state.orderNumber;
  document.getElementById("s4-menu-summary").textContent = `${cake.shortName} 1개`;
  document.getElementById("s4-paid-amount").textContent = priceText;
  document.getElementById("s4-pay-method").textContent = payLabel;
  document.getElementById("s4-signal-code").textContent = `${cake.signal} · SEALED`;
  const timeEl = document.getElementById("s4-order-time");
  if (timeEl) {
    timeEl.textContent = state.orderTime ? `결제 완료 · ${state.orderTime}` : "결제 완료";
  }
}

function setStep(targetStep, pushHistory = true) {
  const prev = state.step;
  state.step = targetStep;

  [1, 2, 3, 4].forEach((n) => {
    const el = document.getElementById(`view-${n}`);
    if (!el) return;
    el.classList.remove("is-active", "is-left");
    if (n === targetStep) {
      el.classList.add("is-active");
      const scroller = el.querySelector(".view-scroll");
      if (scroller) scroller.scrollTop = 0;
    } else if (n < targetStep) {
      el.classList.add("is-left");
    }
  });

  // Update theme-color meta for real mobile browser chrome blending
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    const colors = { 1: "#E1DEDA", 2: "#0B0D12", 3: "#E1DEDA", 4: "#171D28" };
    themeMeta.setAttribute("content", colors[targetStep] || "#E1DEDA");
  }

  if (pushHistory && prev !== targetStep) {
    try {
      history.pushState({ step: targetStep }, "", `#step-${targetStep}`);
    } catch (_) {}
  }
  saveState();
}

function selectCake(id) {
  state.selectedCakeId = id;
  renderBookshelf();
  renderCakeList();
  syncUI();
  saveState();
}

function selectPayMethod(method) {
  state.payMethod = method;
  syncUI();
  saveState();
}

/* External Payment Handoff Overlay */
function openPayOverlay() {
  const cake = getSelectedCake();
  const priceText = formatPrice(cake.price);
  const overlay = document.getElementById("pay-overlay");
  const modal = document.getElementById("pay-modal");
  const brand = document.getElementById("pay-modal-brand");
  const amount = document.getElementById("pay-modal-amount");
  const summary = document.getElementById("pay-modal-summary");
  const confirmBtn = document.getElementById("pay-confirm-btn");

  modal.classList.toggle("is-kakao", state.payMethod === "kakao");
  modal.classList.toggle("is-toss", state.payMethod === "toss");

  if (state.payMethod === "kakao") {
    brand.innerHTML = `
      <svg width="20" height="18" viewBox="0 0 24 22" fill="none" aria-hidden="true">
        <path d="M12 1C5.92 1 1 4.92 1 9.75c0 3.11 2.05 5.84 5.14 7.38l-1.3 4.78a.45.45 0 0 0 .68.5l5.55-3.68c.3.03.61.04.93.04 6.08 0 11-3.92 11-8.75S18.08 1 12 1Z" fill="#191919"/>
      </svg>
      <span>카카오페이 결제</span>
    `;
  } else {
    brand.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="rgba(255,255,255,0.22)"/>
        <path d="M8.5 13.5c1.8-4.2 5.2-6 7.5-5.5-.8 3.6-2.8 6.8-6.2 8.2-1.1.4-1.8-1.5-1.3-2.7Z" fill="#FFFFFF"/>
      </svg>
      <span>토스페이 결제</span>
    `;
  }

  amount.textContent = priceText;
  summary.innerHTML = `
    <div class="pay-summary-row"><span>주문 매장</span><strong>투썸플레이스 역사점</strong></div>
    <div class="pay-summary-row"><span>주문 메뉴</span><strong>${cake.name} 1개</strong></div>
    <div class="pay-summary-row"><span>동봉 매체</span><strong>독서 탑승권 · ${cake.signal}</strong></div>
    <div class="pay-summary-row"><span>결제 방식</span><strong>${getPayLabel()} 앱 결제</strong></div>
  `;

  confirmBtn.disabled = false;
  confirmBtn.innerHTML = `<span>${priceText} 결제하기</span>`;
  overlay.classList.add("is-open");
}

function closePayOverlay() {
  document.getElementById("pay-overlay").classList.remove("is-open");
}

function runPaymentApproval() {
  const confirmBtn = document.getElementById("pay-confirm-btn");
  confirmBtn.disabled = true;
  confirmBtn.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${getPayLabel()} 승인 중...</span>`;

  setTimeout(() => {
    confirmBtn.innerHTML = `<span>✓ 결제 완료 · 주문 접수 중</span>`;
    setTimeout(() => {
      // Increment order number naturally when repeating orders
      if (state.paid) {
        const nextNum = ((parseInt(state.orderNumber, 10) || 28) + 1) % 1000;
        state.orderNumber = String(nextNum).padStart(3, "0");
      } else {
        state.orderNumber = "028";
      }
      state.paid = true;
      state.orderTime = nowTimeStr();
      syncUI();
      closePayOverlay();
      setStep(4, true);
    }, 450);
  }, 850);
}

/* Route Map Bottom Sheet */
function openRouteSheet() {
  document.getElementById("route-overlay").classList.add("is-open");
}

function closeRouteSheet() {
  document.getElementById("route-overlay").classList.remove("is-open");
}

/* Save Order Ticket as Real PNG Download via Canvas */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("app-toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2600);
}

function downloadOrderTicket() {
  const cake = getSelectedCake();
  const canvas = document.createElement("canvas");
  canvas.width = 780;
  canvas.height = 560;
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = "#171D28";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Ticket Card
  ctx.fillStyle = "#F3F0EA";
  ctx.beginPath();
  ctx.roundRect(50, 56, 680, 448, 24);
  ctx.fill();

  // Side notches
  ctx.fillStyle = "#171D28";
  ctx.beginPath();
  ctx.arc(50, 326, 20, 0, Math.PI * 2);
  ctx.arc(730, 326, 20, 0, Math.PI * 2);
  ctx.fill();

  // Dashed line
  ctx.strokeStyle = "rgba(23,26,33,0.22)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(86, 326);
  ctx.lineTo(694, 326);
  ctx.stroke();
  ctx.setLineDash([]);

  // Texts
  ctx.fillStyle = "#78736A";
  ctx.font = "600 20px sans-serif";
  ctx.fillText("TWOSOME PLACE · 주문번호", 92, 114);

  ctx.fillStyle = "#171A21";
  ctx.font = "700 84px sans-serif";
  ctx.fillText(state.orderNumber, 90, 214);

  ctx.fillStyle = "#4E4B45";
  ctx.font = "500 22px sans-serif";
  ctx.fillText(`${cake.name} 1개 · 독서 탑승권 1매 포함`, 92, 268);

  ctx.fillStyle = "#8F1D2C";
  ctx.font = "700 20px monospace";
  ctx.fillText(`${cake.signal} · SEALED (수령 시 제목 공개)`, 92, 304);

  ctx.fillStyle = "#78736A";
  ctx.font = "500 20px sans-serif";
  ctx.fillText("결제 금액", 92, 384);
  ctx.fillText("결제 수단", 520, 384);

  ctx.fillStyle = "#171A21";
  ctx.font = "700 32px monospace";
  ctx.fillText(formatPrice(cake.price), 92, 430);
  ctx.font = "700 30px sans-serif";
  ctx.fillText(getPayLabel(), 520, 430);

  ctx.fillStyle = "#78736A";
  ctx.font = "500 18px sans-serif";
  ctx.fillText("픽업 장소: 투썸플레이스 역사점 (대합실 층 · 출발 전광판 옆)", 92, 476);

  try {
    const link = document.createElement("a");
    link.download = `twosome-reading-pass-order-${state.orderNumber}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast(`주문번호 ${state.orderNumber} 티켓 이미지를 저장했어요.`);
  } catch (_) {
    showToast(`주문번호 ${state.orderNumber} 내역을 저장했어요.`);
  }
}

function resetNewOrder() {
  state.paid = false;
  state.orderTime = "";
  saveState();
  setStep(1, true);
  showToast("새 주문을 시작할 수 있어요.");
}

function init() {
  restoreState();

  // Check URL hash or query param (?step=1..4)
  const params = new URLSearchParams(window.location.search);
  const qStep = Number(params.get("step"));
  const hashMatch = window.location.hash.match(/^#step-([1-4])$/);
  let initialStep = state.step;
  if (qStep >= 1 && qStep <= 4) initialStep = qStep;
  else if (hashMatch) initialStep = Number(hashMatch[1]);

  renderBookshelf();
  renderCakeList();
  syncUI();
  document.querySelectorAll(".view").forEach((v) => v.classList.add("no-anim"));
  setStep(initialStep, false);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.querySelectorAll(".view").forEach((v) => v.classList.remove("no-anim"));
    });
  });

  try {
    history.replaceState({ step: initialStep }, "", `#step-${initialStep}`);
  } catch (_) {}

  // Browser back/forward support
  window.addEventListener("popstate", (e) => {
    const s = e.state && e.state.step ? e.state.step : 1;
    closePayOverlay();
    closeRouteSheet();
    setStep(s, false);
  });

  // Navigation wiring
  document.getElementById("s1-cta").addEventListener("click", () => setStep(2, true));
  document.getElementById("s1-route-btn").addEventListener("click", openRouteSheet);

  document.getElementById("s2-back").addEventListener("click", () => setStep(1, true));
  document.getElementById("s2-cta").addEventListener("click", () => setStep(3, true));

  document.getElementById("s3-back").addEventListener("click", () => setStep(2, true));
  document.querySelectorAll(".pay-option").forEach((btn) => {
    btn.addEventListener("click", () => selectPayMethod(btn.dataset.method));
  });
  document.getElementById("pay-cta-btn").addEventListener("click", openPayOverlay);

  // Payment modal actions
  document.getElementById("pay-modal-close").addEventListener("click", closePayOverlay);
  document.getElementById("pay-confirm-btn").addEventListener("click", runPaymentApproval);
  document.getElementById("pay-overlay").addEventListener("click", (e) => {
    if (e.target.id === "pay-overlay") closePayOverlay();
  });

  // Step 4 actions
  document.getElementById("s4-route-btn").addEventListener("click", openRouteSheet);
  document.getElementById("s4-save-btn").addEventListener("click", downloadOrderTicket);
  document.getElementById("s4-reset-btn").addEventListener("click", resetNewOrder);

  // Route sheet actions
  document.getElementById("route-close-btn").addEventListener("click", closeRouteSheet);
  document.getElementById("route-overlay").addEventListener("click", (e) => {
    if (e.target.id === "route-overlay") closeRouteSheet();
  });

  // Escape key closes overlays
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closePayOverlay();
      closeRouteSheet();
    }
  });
}

document.addEventListener("DOMContentLoaded", init);
