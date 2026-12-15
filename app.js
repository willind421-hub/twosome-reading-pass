// 《프로젝트 헤일메리》 × 투썸플레이스 · 디지털 프로덕트 4화면 (12/10 개편)
// 01 케이크 선택 → 02 주문·결제 → 03 디지털 탑승권 → 04 매장 길 안내
// 가격·픽업 번호·매장 이름은 수업 시연값이다.
const CAKES = [
  { id: "blueberry", gate: "GATE 01 · BLUEBERRY GALAXY", name: "블루베리 은하수", price: 7200, img: "assets/cake-blueberry.webp",
    desc: "보랏빛 블루베리 글레이즈 위로 은빛 별가루가 흐르는 밤하늘 한 조각. 케이크와 함께 헤일메리 책갈피를 드려요." },
  { id: "orange", gate: "GATE 02 · ORANGE TAIL", name: "오렌지 꼬리", price: 7200, img: "assets/cake-orange.webp",
    desc: "오렌지 슬라이스가 혜성처럼 꼬리를 끄는 망고 생크림 아박. 케이크와 함께 헤일메리 책갈피를 드려요." },
  { id: "crater", gate: "GATE 03 · CRATER", name: "크레이터 케이크", price: 7200, img: "assets/cake-crater.webp",
    desc: "흑임자 크림 위에 달 표면의 구덩이를 새긴 쿠키 아박. 케이크와 함께 헤일메리 책갈피를 드려요." },
  { id: "blackhole", gate: "GATE 04 · BLACK HOLE", name: "블랙홀", price: 7200, img: "assets/cake-blackhole.webp",
    desc: "코코아 소용돌이 한가운데로 초콜릿이 빨려 드는 티라미수. 케이크와 함께 헤일메리 책갈피를 드려요." },
];
const won = (n) => n.toLocaleString("ko-KR") + "원";
const $ = (s) => document.querySelector(s);
const state = { cake: 0, pay: "카카오페이" };
try { Object.assign(state, JSON.parse(sessionStorage.getItem("hm-order") || "{}")); } catch {}
const save = () => sessionStorage.setItem("hm-order", JSON.stringify(state));

// 선택할 때 네트워크 응답을 기다리지 않도록 네 장을 미리 준비한다.
const cakeImages = CAKES.map(({ img }) => {
  const image = new Image();
  image.src = img;
  image.decode?.().catch(() => {});
  return image;
});

function renderCake() {
  const c = CAKES[state.cake];
  const hero = $("#cakeHero");
  hero.src = cakeImages[state.cake].src; hero.alt = c.name;
  $("#cakeGate").textContent = c.gate;
  $("#cakeName").textContent = c.name;
  $("#cakePrice").textContent = won(c.price);
  $("#cakeDesc").textContent = c.desc;
  $("#lensTag").textContent = `OPTICAL VIEW · 0${state.cake + 1}/0${CAKES.length}`;
  $("#rcCake").textContent = `${c.name} (1조각)`;
  $("#rcPrice").textContent = won(c.price);
  $("#rcTotal").textContent = won(c.price);
  $("#payBtn").textContent = `${won(c.price)} 결제하고 탑승권 받기 →`;
  $("#ticketCake").src = c.img; $("#ticketCake").alt = c.name;
  $("#stubLine").textContent = `${c.name} 1 · ${state.pay} 결제 완료`;
  document.querySelectorAll(".chip").forEach((b, i) => b.setAttribute("aria-pressed", String(i === state.cake)));
}

const chips = $("#chips");
CAKES.forEach((c, i) => {
  const b = document.createElement("button");
  b.className = "chip"; b.type = "button";
  b.textContent = `0${i + 1} ${c.name}`;
  b.addEventListener("click", () => { if (state.cake !== i) { state.cake = i; save(); renderCake(); } });
  chips.appendChild(b);
});

const payment = $("#payment");
let payTimer;
function resetPayment() {
  clearTimeout(payTimer);
  payment.close();
  $("#payBtn").disabled = false;
}
payment.addEventListener("cancel", resetPayment);

const preview = $("#ticketPreview");
const ticket = $("#ticket");
const ticketPosition = ticket.nextElementSibling;
$("#viewTicket").addEventListener("click", () => {
  preview.append(ticket);
  preview.showModal();
  preview.scrollTop = 0;
});
preview.addEventListener("close", () => {
  if (!preview.open) ticketPosition.before(ticket);
});

function show(n, push = true) {
  preview.close();
  resetPayment();
  document.querySelectorAll(".screen").forEach((s) => { s.hidden = s.dataset.screen !== String(n); });
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  if (push) history.pushState({ n, from: history.state?.n }, "", `#${n}`);
}
document.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => {
  const target = Number(b.dataset.go);
  if (target === history.state?.from) return history.back();
  if (target < history.state?.n) {
    history.replaceState({ n: target }, "", `#${target}`);
    show(target, false);
  } else show(target);
}));
window.addEventListener("popstate", (e) => show((e.state && e.state.n) || Number(location.hash.slice(1)) || 1, false));

document.querySelectorAll('input[name="pay"]').forEach((r) => {
  r.checked = r.value === state.pay;
  r.addEventListener("change", () => { state.pay = r.value; save(); renderCake(); });
});

$("#payBtn").addEventListener("click", () => {
  $("#payBtn").disabled = true;
  payment.classList.remove("done");
  $("#payStatus").textContent = "결제 중";
  $("#payDetail").textContent = `${state.pay} · ${won(CAKES[state.cake].price)}`;
  payment.showModal();
  payTimer = setTimeout(() => {
    payment.classList.add("done");
    $("#payStatus").textContent = "결제 완료";
    payTimer = setTimeout(() => { state.paid = true; save(); show(3); }, 1200);
  }, 1500);
});

$("#saveBtn").addEventListener("click", async () => {
  const c = CAKES[state.cake];
  const text = `헤일메리 × 투썸 디지털 탑승권\n픽업 번호 028 · ${c.name}\n투썸플레이스 역사점 · 도보 2분\n카운터에서 케이크와 헤일메리 책갈피를 함께 받아요.`;
  if (navigator.share) { try { await navigator.share({ title: "디지털 탑승권", text }); return; } catch {} }
  try { await navigator.clipboard.writeText(text); $("#saveBtn").textContent = "복사됨 ✓"; } catch { $("#saveBtn").textContent = "화면을 캡처해 주세요"; }
  setTimeout(() => ($("#saveBtn").textContent = "탑승권 저장"), 1800);
});

renderCake();
const start = Number(location.hash.slice(1));
show(start >= 1 && start <= 4 ? start : 1, false);
history.replaceState({ ...history.state, n: start >= 1 && start <= 4 ? start : 1 }, "");
