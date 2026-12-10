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

const state = {
  selectedCakeId: 1,
  payMethod: "kakao", // 'kakao' | 'toss'
  orderNumber: "028",
  activeSingleScreen: 1,
  viewMode: "board", // 'board' | 'single' | 'bridge'
};

function formatPrice(n) {
  return n.toLocaleString("ko-KR") + "원";
}

function getSelectedCake() {
  return MENU_ITEMS.find((m) => m.id === state.selectedCakeId) || MENU_ITEMS[0];
}

function getPayProviderLabel() {
  return state.payMethod === "kakao" ? "카카오페이" : "토스페이";
}

function renderBookshelfSlots() {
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

function syncDynamicText() {
  const cake = getSelectedCake();
  const priceText = formatPrice(cake.price);
  const payLabel = getPayProviderLabel();

  // Screen 2 footer
  const s2Code = document.getElementById("s2-selected-code");
  const s2Price = document.getElementById("s2-selected-price");
  if (s2Code) s2Code.textContent = `${cake.signal} · ${cake.name}`;
  if (s2Price) s2Price.textContent = priceText;

  // Screen 3 boarding pass preview & order summary
  const tSig = document.getElementById("ticket-signal-code");
  const tMenu = document.getElementById("ticket-selected-menu");
  const tTotal = document.getElementById("pay-total-amount");
  if (tSig) tSig.textContent = cake.signal;
  if (tMenu) tMenu.textContent = cake.name;
  if (tTotal) tTotal.textContent = priceText;

  // Screen 4 confirmed order ticket
  const cOrderNo = document.getElementById("s4-order-number");
  const cMenu = document.getElementById("s4-menu-summary");
  const cPrice = document.getElementById("s4-paid-amount");
  const cMethod = document.getElementById("s4-pay-method");
  const cSignal = document.getElementById("s4-signal-code");
  if (cOrderNo) cOrderNo.textContent = state.orderNumber;
  if (cMenu) cMenu.textContent = `${cake.shortName} 1개`;
  if (cPrice) cPrice.textContent = priceText;
  if (cMethod) cMethod.textContent = payLabel;
  if (cSignal) cSignal.textContent = `${cake.signal} · SEALED`;

  // Payment method state
  document.querySelectorAll(".pay-option").forEach((el) => {
    el.classList.toggle("is-selected", el.dataset.method === state.payMethod);
  });

  const payBtn = document.getElementById("pay-cta-btn");
  if (payBtn) {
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
  }
}

function selectCake(id) {
  state.selectedCakeId = id;
  renderBookshelfSlots();
  renderCakeList();
  syncDynamicText();
}

function selectPayMethod(method) {
  state.payMethod = method;
  syncDynamicText();
}

function setViewMode(mode) {
  state.viewMode = mode;
  document.body.classList.remove("mode-single", "mode-bridge");
  if (mode === "single") document.body.classList.add("mode-single");
  if (mode === "bridge") document.body.classList.add("mode-bridge");

  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === mode);
  });
  updateSingleActiveScreen();
}

function goToScreen(num) {
  state.activeSingleScreen = num;
  if (state.viewMode !== "single") {
    const col = document.getElementById(`col-screen-${num}`);
    if (col) {
      col.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }
  updateSingleActiveScreen();
}

function updateSingleActiveScreen() {
  [1, 2, 3, 4].forEach((n) => {
    const col = document.getElementById(`col-screen-${n}`);
    if (col) col.classList.toggle("is-active", n === state.activeSingleScreen);
  });
  document.querySelectorAll("[data-step-tab]").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.stepTab) === state.activeSingleScreen);
  });
}

function openPaySheet() {
  const cake = getSelectedCake();
  const providerName = getPayProviderLabel();
  const sheet = document.getElementById("pay-sheet");
  const title = document.getElementById("pay-sheet-title");
  const desc = document.getElementById("pay-sheet-desc");
  const details = document.getElementById("pay-sheet-details");
  if (!sheet) return;
  title.textContent = `${providerName}로 결제를 넘깁니다`;
  desc.textContent =
    "웹 자체 결제 없이 외부 간편결제 앱으로 주문 정보만 넘겨 결제합니다. 아래 시연 버튼을 누르면 결제 완료 후 돌아오는 4번 ‘주문 접수’ 화면으로 이어집니다.";
  details.innerHTML = `
    <div><span>결제 수단</span><strong>${providerName} (외부 앱 연결)</strong></div>
    <div><span>선택 메뉴</span><strong>${cake.name} (1조각)</strong></div>
    <div><span>동봉 매체</span><strong>독서 탑승권 · ${cake.signal} (제목 수령 시 공개)</strong></div>
    <div><span>결제 금액</span><strong>${formatPrice(cake.price)}</strong></div>
  `;
  sheet.classList.add("is-open");
}

function openSheet(id) {
  const sheet = document.getElementById(id);
  if (sheet) sheet.classList.add("is-open");
}

function closeSheets() {
  document.querySelectorAll(".sheet-backdrop").forEach((s) => s.classList.remove("is-open"));
}

function completePaymentDemo() {
  closeSheets();
  goToScreen(4);
}

let toastTimer = null;
function showSavedToast() {
  const toast = document.getElementById("s4-toast");
  if (!toast) return;
  const cake = getSelectedCake();
  toast.textContent = `주문번호 ${state.orderNumber} (${cake.shortName} · ${getPayProviderLabel()}) 내역을 저장했습니다.`;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function applyExportParams() {
  const params = new URLSearchParams(window.location.search);
  const exp = params.get("export");
  const pay = params.get("pay");
  const cake = params.get("cake");
  const mode = params.get("mode");

  if (cake && Number(cake) >= 1 && Number(cake) <= 5) {
    state.selectedCakeId = Number(cake);
  }
  if (pay === "kakao" || pay === "toss") {
    state.payMethod = pay;
  }

  if (exp === "1" || exp === "2" || exp === "3" || exp === "4") {
    document.body.classList.add("export-single");
    const target = document.getElementById(`col-screen-${exp}`);
    if (target) target.classList.add("is-export-target");
  } else if (exp === "board") {
    document.body.classList.add("export-board");
  } else if (mode === "single") {
    setViewMode("single");
  }
}

function init() {
  applyExportParams();
  renderBookshelfSlots();
  renderCakeList();
  syncDynamicText();
  updateSingleActiveScreen();

  // Studio top bar controls
  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => setViewMode(btn.dataset.view));
  });

  document.querySelectorAll("[data-step-tab]").forEach((btn) => {
    btn.addEventListener("click", () => goToScreen(Number(btn.dataset.stepTab)));
  });

  const gridBtn = document.getElementById("toggle-grid-btn");
  if (gridBtn) {
    gridBtn.addEventListener("click", () => {
      const on = document.body.classList.toggle("show-grid");
      gridBtn.classList.toggle("active", on);
    });
  }

  // Screen navigation buttons
  document.getElementById("s1-cta")?.addEventListener("click", () => goToScreen(2));
  document.getElementById("s1-route-btn")?.addEventListener("click", () => openSheet("route-sheet"));
  document.getElementById("s2-back")?.addEventListener("click", () => goToScreen(1));
  document.getElementById("s2-cta")?.addEventListener("click", () => goToScreen(3));
  document.getElementById("s3-back")?.addEventListener("click", () => goToScreen(2));
  document.getElementById("s4-back")?.addEventListener("click", () => goToScreen(3));
  document.getElementById("s4-route-btn")?.addEventListener("click", () => openSheet("s4-route-sheet"));
  document.getElementById("s4-save-btn")?.addEventListener("click", showSavedToast);

  // Payment method toggles
  document.querySelectorAll(".pay-option").forEach((btn) => {
    btn.addEventListener("click", () => selectPayMethod(btn.dataset.method));
  });

  document.getElementById("pay-cta-btn")?.addEventListener("click", openPaySheet);
  document.getElementById("pay-complete-demo-btn")?.addEventListener("click", completePaymentDemo);

  // Close sheet triggers
  document.querySelectorAll("[data-close-sheet]").forEach((btn) => {
    btn.addEventListener("click", closeSheets);
  });
  document.querySelectorAll(".sheet-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeSheets();
    });
  });
}

document.addEventListener("DOMContentLoaded", init);
