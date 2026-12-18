// OBSCURA NEW ARCHIVE
// キャラクターを追加するときは characters 配列にデータを追加してください。
// 画像はこのフォルダ内に images フォルダを作り、ファイル名を images/xxx.png の形で指定します。
const characters = [
  {
    id: "chloe",
    name: "白鐘クロエ",
    shortName: "クロエ",
    gender: "女性",
    age: "年齢別の姿を掲載",
    accent: "#e3a0c6",
    theme: "chloe",
    image: "",
    images: [],
    note: "黒髪と鮮やかなピンクのインナーカラー。螺旋を描く瞳が印象的なゴシックロリータの少女。",
    detail: "白鐘クロエ\n\n学生時代と大人になってからの姿を、ひとつのプロフィールにまとめた記録。\n\n外見：黒髪に鮮やかなピンクのインナーカラー。厚めの前髪と、くるくるとした髪型が特徴。瞳にはピンクの螺旋模様。\n\n性格：落ち着いた表情で丁寧に話す。控えめで、好きな相手の前では照れや反応がわかりやすい。\n\n好き：ホラー映画。ジャンルを問わず映画鑑賞。服のコーディネート。\n\n得意：服や小物の組み合わせを考えること。",
    prompts: [],
    libraryNote: "登録したイラストを一覧で閲覧できます。"
  }
];

const $ = (id) => document.getElementById(id);
const grid = $("characterGrid");
let activeCharacter = null;
let toastTimer;

function imagesOf(character) {
  return character.images?.length ? character.images : (character.image ? [character.image] : []);
}
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}
function renderCharacters() {
  const query = $("searchInput").value.trim().toLowerCase();
  const gender = $("genderFilter").value;
  const sort = $("sortFilter").value;
  let list = characters.filter(c =>
    (!gender || c.gender === gender) &&
    `${c.name} ${c.note || ""} ${c.detail || ""}`.toLowerCase().includes(query)
  );
  if (sort === "name") list.sort((a,b) => a.name.localeCompare(b.name, "ja"));
  $("recordCount").textContent = String(list.length).padStart(2, "0");
  grid.innerHTML = "";
  if (!list.length) {
    grid.innerHTML = '<div class="empty-state">NO RECORD FOUND<br>該当する記録はありません。</div>';
    return;
  }
  list.forEach((c, i) => {
    const card = document.createElement("article");
    card.className = "character-card";
    card.style.setProperty("--card-accent", c.accent || "#a6d7e8");
    const imgs = imagesOf(c);
    card.innerHTML = `<div class="card-art">${imgs[0] ? `<img src="${imgs[0]}" alt="">` : `<span class="card-glyph">✧</span>`}<span class="card-file">RECORD / ${String(i+1).padStart(3,"0")}</span></div><div class="card-info"><div class="card-name-row"><span class="card-name"></span><span class="card-number">NO. ${String(i+1).padStart(3,"0")}</span></div><div class="card-meta"></div><p class="card-note"></p></div>`;
    card.querySelector(".card-name").textContent = c.shortName || c.name;
    card.querySelector(".card-meta").textContent = [c.gender, c.age].filter(Boolean).join(" / ");
    card.querySelector(".card-note").textContent = c.note || "";
    card.addEventListener("click", () => openRecord(c, i+1));
    grid.appendChild(card);
  });
}
function openRecord(c, number) {
  activeCharacter = c;
  const modal = $("recordModal"), win = $("recordWindow");
  win.dataset.theme = c.theme || "default";
  win.style.setProperty("--accent", c.accent || "#a6d7e8");
  win.style.setProperty("--accent-soft", `${c.accent || "#a6d7e8"}22`);
  $("modalFileNo").textContent = `FILE / ${String(number).padStart(3,"0")}`;
  $("modalName").textContent = c.name;
  $("modalMeta").textContent = [c.gender, c.age].filter(Boolean).join(" / ");
  $("modalEyebrow").textContent = c.kicker || "RECORD IDENTIFIED";
  renderProfile(c);
  const imgs = imagesOf(c);
  const image = $("modalImage"), placeholder = $("visualPlaceholder");
  if (imgs.length) {
    image.src = imgs[0]; image.hidden = false; placeholder.hidden = true;
    $("modalImageCount").textContent = `01 / ${String(imgs.length).padStart(2,"0")}`;
  } else {
    image.hidden = true; placeholder.hidden = false;
    $("modalImageCount").textContent = "IMAGE PENDING";
  }
  renderPrompts(c); renderLibrary(c); setTab("profile");
  modal.classList.add("open"); modal.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
}
function closeRecord() {
  $("recordModal").classList.remove("open");
  $("recordModal").setAttribute("aria-hidden","true");
  document.body.style.overflow = "";
}
function setTab(tab) {
  document.querySelectorAll(".tab-button").forEach(b => {
    const active = b.dataset.tab === tab;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === `panel-${tab}`));
}

function renderProfile(c) {
  const wrap = $("profileContent");
  wrap.innerHTML = "";
  const raw = c.detail || c.note || "記録はまだありません。";
  const lines = raw.split("\n").map(line => line.trim()).filter(Boolean);
  const rows = [];
  let intro = [];
  lines.forEach(line => {
    const match = line.match(/^([^：:]{1,12})[：:](.+)$/);
    if (match) rows.push([match[1], match[2].trim()]);
    else intro.push(line);
  });
  if (intro.length) {
    const lead = document.createElement("p");
    lead.className = "profile-lead";
    lead.textContent = intro.join(" ");
    wrap.append(lead);
  }
  if (rows.length) {
    const table = document.createElement("div");
    table.className = "profile-table";
    rows.forEach(([key, value], i) => {
      const row = document.createElement("div"); row.className = "profile-row";
      const label = document.createElement("div"); label.className = "profile-label"; label.textContent = key;
      const content = document.createElement("div"); content.className = "profile-value"; content.textContent = value;
      const index = document.createElement("span"); index.className = "profile-row-index"; index.textContent = String(i + 1).padStart(2, "0");
      row.append(index, label, content); table.append(row);
    });
    wrap.append(table);
  } else if (!intro.length) {
    const empty = document.createElement("p"); empty.className = "profile-lead"; empty.textContent = "記録はまだありません。"; wrap.append(empty);
  }
}

function renderPrompts(c) {
  const wrap = $("promptContent"), prompts = c.prompts || [];
  wrap.innerHTML = "";
  $("copyAllButton").disabled = !prompts.some(p => p.text?.trim());
  if (!prompts.length) {
    wrap.innerHTML = '<div class="empty-state">まだプロンプトは登録されていません。</div>';
    return;
  }
  prompts.forEach(p => {
    const item = document.createElement("div"); item.className = "prompt-item";
    const head = document.createElement("div"); head.className = "prompt-item-head";
    const title = document.createElement("span"); title.textContent = p.category || "PROMPT";
    const copy = document.createElement("button"); copy.className = "text-button"; copy.textContent = "COPY";
    copy.addEventListener("click", () => copyText(p.text || ""));
    head.append(title, copy);
    const area = document.createElement("textarea"); area.readOnly = true; area.value = p.text || "";
    item.append(head, area); wrap.append(item);
  });
}
function renderLibrary(c) {
  const wrap = $("libraryContent"), imgs = imagesOf(c);
  wrap.innerHTML = "";
  $("libraryNote").textContent = c.libraryNote || "登録したイラストを一覧で閲覧できます。";
  if (!imgs.length) {
    wrap.innerHTML = '<div class="empty-state">画像はまだ登録されていません。</div>';
    return;
  }
  imgs.forEach((src, i) => {
    const tile = document.createElement("button"); tile.className = "library-tile"; tile.textContent = "✧";
    tile.setAttribute("aria-label", `${c.name}の画像 ${i+1}`);
    tile.addEventListener("click", () => window.open(src, "_blank", "noopener"));
    wrap.append(tile);
  });
}
async function copyText(text) {
  if (!text) return;
  try { await navigator.clipboard.writeText(text); showToast("コピーしました"); }
  catch { showToast("コピーできませんでした"); }
}
$("copyAllButton").addEventListener("click", () => {
  const all = (activeCharacter?.prompts || []).filter(p => p.text?.trim()).map(p => `[${p.category || "PROMPT"}]\n${p.text.trim()}`).join("\n\n");
  copyText(all);
});
$("closeModal").addEventListener("click", closeRecord);
document.querySelectorAll("[data-close-modal]").forEach(el => el.addEventListener("click", closeRecord));
document.querySelectorAll(".tab-button").forEach(b => b.addEventListener("click", () => setTab(b.dataset.tab)));
[$("searchInput"), $("genderFilter"), $("sortFilter")].forEach(el => el.addEventListener("input", renderCharacters));
document.addEventListener("keydown", e => { if (e.key === "Escape") closeRecord(); });

function finishIntro() {
  $("introScreen").classList.add("hidden");
  sessionStorage.setItem("obscuraIntroSeen", "1");
}
$("skipIntro").addEventListener("click", finishIntro);
if (sessionStorage.getItem("obscuraIntroSeen")) {
  $("introScreen").classList.add("hidden");
} else {
  const steps = [
    ["SIGNAL DETECTED", "SOURCE : UNIDENTIFIED"],
    ["DECODING TRANSMISSION...", "PLEASE STAND BY"],
    ["ARCHIVE IDENTIFIED", "ACCESS GRANTED"]
  ];
  let step = 0;
  const title = $("signalTitle"), log = $("signalLog"), progress = $("signalProgress");
  const advance = () => {
    if (step >= steps.length) { setTimeout(finishIntro, 450); return; }
    title.textContent = steps[step][0]; log.textContent = steps[step][1];
    progress.style.width = `${(step+1)/steps.length*100}%`;
    step++; setTimeout(advance, 950);
  };
  setTimeout(advance, 350);
}
renderCharacters();
