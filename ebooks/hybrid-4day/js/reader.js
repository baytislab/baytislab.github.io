/**
 * ============================================================
 * BAYTIS LAB — Flagship E-Book V2: HYBRID TRAINING & NUTRITION (22 Pages)
 * Protected Buyer-Only Web Reader (Anti-Forwarding + Cloud Sync)
 * ------------------------------------------------------------
 * - Zero Email OTP -> NEVER hits email rate limits
 * - Supabase Anonymous Session + Server-Side RPC claim_book_access
 * - Enforced 100% by Postgres RLS + 2-Hour Signed Private Storage URLs
 * - Tap-any-exercise Demo Popup (#detail) from Library & Workout Cards
 * - Full 12-Week Strength Card (#p18), Running Diary (#p19), Checklist (#p20)
 *   synced to BOTH localStorage AND Supabase reader_progress Cloud
 * ============================================================
 */

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://mxmydpcpljzoobtgkhuu.supabase.co";
const SUPABASE_KEY = "sb_publishable_bcQWCul4ML4yiRN_pXyqbQ_cYDdFYAj";
const BOOK_SLUG = "hybrid-4day";
const ASSET_FILES = [
  "cover.jpg",
  "04-warmup.jpg",
  "05-lower.jpg",
  "06-push.jpg",
  "07-pull.jpg",
  "08-core.jpg",
  "ch01-interference.jpg",
  "ch02-4day-map.jpg",
  "ch05-run-zones.jpg",
  "ch07-home-gym.jpg",
  "ch13-carb-cycling.jpg",
  "ch15-thai-meals.jpg",
  "ch17-recovery.jpg"
];

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const STORAGE_PAGE_KEY = "baytislab_hybrid4day_v2_last_page";
const STORAGE_SAVED_EMAIL = "baytislab_hybrid4day_buyer_email";
const STORAGE_SAVED_CODE = "baytislab_hybrid4day_access_code";
const TRACKER_PREFIX = "baytislab.hybrid.v2.";

/* ---------------- DOM References ---------------- */
const authGate = document.getElementById("authGate");
const stepLoading = document.getElementById("stepLoading");
const stepEmail = document.getElementById("stepEmail");

const unlockForm = document.getElementById("unlockForm");
const buyerEmailInput = document.getElementById("buyerEmailInput");
const accessCodeInput = document.getElementById("accessCodeInput");
const unlockStatus = document.getElementById("unlockStatus");
const unlockBtn = document.getElementById("unlockBtn");

const stage = document.getElementById("readerStage");
const topbarProgressLabel = document.getElementById("topbarProgressLabel");
const progressFill = document.getElementById("progressFill");
const pageCounter = document.getElementById("pageCounter");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const stagePrevBtn = document.getElementById("stagePrevBtn");
const stageNextBtn = document.getElementById("stageNextBtn");
const modeToggleBtn = document.getElementById("modeToggleBtn");
const modeToggleText = document.getElementById("modeToggleText");

const tocOpenBtn = document.getElementById("tocOpenBtn");
const tocCloseBtn = document.getElementById("tocCloseBtn");
const tocBackdrop = document.getElementById("tocBackdrop");
const tocDrawer = document.getElementById("tocDrawer");
const tocList = document.getElementById("tocList");
const tocPercentText = document.getElementById("tocPercentText");
const tocBuyerInfo = document.getElementById("tocBuyerInfo");
const signOutBtn = document.getElementById("signOutBtn");
const pageIndicatorWrap = document.getElementById("pageIndicatorWrap");
const toastEl = document.getElementById("readerToast");

const detailDialog = document.getElementById("detail");
const detailFocus = document.getElementById("focus");
const detailClose = document.getElementById("close");

const imgZoomDialog = document.getElementById("imgZoomDialog");
const imgZoomTarget = document.getElementById("imgZoomTarget");
const imgZoomCaption = document.getElementById("imgZoomCaption");
const imgZoomClose = document.getElementById("imgZoomClose");

/* ---------------- Reader State ---------------- */
let pages = [];
let pageFrames = [];
let currentIndex = 0;
let currentMode = "page"; // "page" (fit-to-screen single page) | "scroll" (mobile flow or desktop full-width scroll)
let currentUser = null;
let currentBuyerEmail = "";
let readerInitialized = false;
let cloudSyncTimer = null;
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function safeGet(key, fallback = "") {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? v : fallback;
  } catch { return fallback; }
}

function safeSet(key, val) {
  try { localStorage.setItem(key, String(val)); } catch {}
}

function safeRemove(key) {
  try { localStorage.removeItem(key); } catch {}
}

function showAuthStep(stepEl) {
  authGate.classList.remove("hidden");
  document.body.classList.add("reader-locked");
  [stepLoading, stepEmail].forEach((el) => el.classList.toggle("hidden", el !== stepEl));
}

function hideAuthGate() {
  authGate.classList.add("hidden");
  document.body.classList.remove("reader-locked");
}

// Block context menu & Cmd/Ctrl+P print shortcut on book stage
document.addEventListener("contextmenu", (e) => {
  if (e.target.closest("#readerStage") || e.target.closest("#detail") || e.target.closest("#imgZoomDialog")) {
    e.preventDefault();
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "p") {
    e.preventDefault();
    showToast("เอกสารนี้สงวนสิทธิ์สำหรับอ่านบนเว็บสมาชิกเท่านั้นครับ");
  }
});

/* ---------------- Supabase Session & Book Hydration ---------------- */
async function ensureAuthSession() {
  const { data } = await supabase.auth.getSession();
  if (data && data.session) return data.session;

  const { data: anonData, error } = await supabase.auth.signInAnonymously();
  if (error || !anonData?.session) {
    throw new Error("กรุณาเปิด Allow anonymous sign-ins ใน Supabase Authentication ก่อนครับ");
  }
  return anonData.session;
}

async function loadUnlockedBook(session, emailLabel) {
  currentUser = session.user;
  currentBuyerEmail = emailLabel || session.user.email || safeGet(STORAGE_SAVED_EMAIL, "");

  const { data: book, error: bookErr } = await supabase
    .from("ebook_contents")
    .select("title, pages_html")
    .eq("book_slug", BOOK_SLUG)
    .maybeSingle();

  if (bookErr || !book) return false;

  const paths = ASSET_FILES.map((f) => `${BOOK_SLUG}/${f}`);
  const { data: signedList } = await supabase.storage
    .from("ebook-assets")
    .createSignedUrls(paths, 7200);

  const assetMap = {};
  if (Array.isArray(signedList)) {
    signedList.forEach((item, i) => {
      if (item && item.signedUrl) assetMap[ASSET_FILES[i]] = item.signedUrl;
    });
  }

  stage.innerHTML = book.pages_html;

  stage.querySelectorAll("img[data-asset]").forEach((img) => {
    const file = img.getAttribute("data-asset");
    if (assetMap[file]) img.src = assetMap[file];
  });

  // Stamp per-buyer Social DRM watermark on all 22 pages
  const wmEmail = currentBuyerEmail || "BAYTIS LAB Member";
  stage.querySelectorAll(".page").forEach((pageEl) => {
    const wmFoot = document.createElement("div");
    wmFoot.className = "reader-watermark";
    wmFoot.textContent = `Licensed to ${wmEmail} · Personal Use Only`;
    pageEl.appendChild(wmFoot);

    const wmDiag = document.createElement("div");
    wmDiag.className = "reader-watermark-diag";
    wmDiag.textContent = `${wmEmail} · BAYTIS LAB`;
    pageEl.appendChild(wmDiag);
  });

  tocBuyerInfo.textContent = `ผู้ถือสิทธิ์: ${wmEmail}`;
  await loadCloudProgress();
  hideAuthGate();
  initReaderRuntime();
  return true;
}

/* ---------------- Cloud Progress Sync (Page + 12-Week Cards & Checklist) ---------------- */
function collectTrackerPayload() {
  const payload = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(TRACKER_PREFIX)) {
        payload[k.slice(TRACKER_PREFIX.length)] = localStorage.getItem(k);
      }
    }
  } catch {}
  return payload;
}

async function loadCloudProgress() {
  if (!currentUser) return;
  try {
    const { data } = await supabase
      .from("reader_progress")
      .select("last_page, checklist_json")
      .eq("user_id", currentUser.id)
      .eq("book_slug", BOOK_SLUG)
      .maybeSingle();

    if (data) {
      if (typeof data.last_page === "number") safeSet(STORAGE_PAGE_KEY, data.last_page);
      if (data.checklist_json && typeof data.checklist_json === "object") {
        Object.entries(data.checklist_json).forEach(([k, v]) => {
          if (typeof v === "string") safeSet(TRACKER_PREFIX + k, v);
        });
      }
    }
  } catch {}
}

function scheduleCloudSync() {
  if (!currentUser) return;
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(async () => {
    try {
      await supabase.from("reader_progress").upsert({
        user_id: currentUser.id,
        book_slug: BOOK_SLUG,
        last_page: currentIndex,
        checklist_json: collectTrackerPayload(),
        updated_at: new Date().toISOString()
      });
    } catch {}
  }, 1000);
}

/* ---------------- Layout Scaling & Reading Modes (Fit-to-Screen vs Scroll/Flow) ---------------- */
function isMobileViewport() {
  return (document.documentElement.clientWidth || window.innerWidth) <= 820;
}

function applyScale() {
  if (!pageFrames.length) return;
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = window.innerHeight || document.documentElement.clientHeight;
  const mobile = vw <= 820;

  if (currentMode === "page") {
    const padX = vw >= 900 ? 156 : 24;
    const padY = 58 + 60 + 28; // topbar + bottombar + breathing room
    const availW = Math.max(260, vw - padX);
    const availH = Math.max(320, vh - padY);
    const s = Math.min(1, availW / 794, availH / 1123);
    const fw = Math.round(794 * s);
    const fh = Math.round(1123 * s);

    pageFrames.forEach((frame, i) => {
      const page = pages[i];
      frame.style.width = `${fw}px`;
      frame.style.height = `${fh}px`;
      page.style.transform = `scale(${s})`;
    });
  } else {
    // Scroll mode: on mobile (<= 820px) uses responsive .flow for pages #p02-#p22 + full-width scaled #p01 cover;
    // on desktop (> 820px) renders crisp full-width A4 pages stacked vertically.
    const useFlow = mobile;
    document.body.classList.toggle("flow", useFlow);
    const availW = Math.max(280, vw - (mobile ? 16 : 48));
    const s = Math.min(1, availW / 794);
    const fw = Math.round(794 * s);
    const fh = Math.round(1123 * s);

    pageFrames.forEach((frame, i) => {
      const page = pages[i];
      if (useFlow && i > 0) {
        frame.style.width = "";
        frame.style.height = "";
        page.style.transform = "";
      } else {
        frame.style.width = `${fw}px`;
        frame.style.height = `${fh}px`;
        page.style.transform = `scale(${s})`;
      }
    });
  }
  updateModeToggleLabel();
}

function updateModeToggleLabel() {
  if (!modeToggleText) return;
  const mobile = isMobileViewport();
  if (currentMode === "page") {
    modeToggleText.textContent = mobile ? "อ่านสบาย" : "ขยายเลื่อนอ่าน";
  } else {
    modeToggleText.textContent = "พอดีจอทีละหน้า";
  }
}

function setReadingMode(mode, notify = false) {
  currentMode = mode === "scroll" ? "scroll" : "page";
  const mobile = isMobileViewport();
  document.body.classList.toggle("mode-page", currentMode === "page");
  document.body.classList.toggle("mode-scroll", currentMode === "scroll");
  document.body.classList.toggle("flow", currentMode === "scroll" && mobile);

  applyScale();
  syncActiveFrame();

  if (currentMode === "scroll") {
    const targetFrame = pageFrames[currentIndex];
    if (targetFrame) {
      requestAnimationFrame(() => {
        const top = targetFrame.getBoundingClientRect().top + window.scrollY - 68;
        window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
      });
    }
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  updateChromeUI();

  if (notify) {
    if (currentMode === "page") {
      showToast("โหมดทีละหน้าพอดีจอ (กดปุ่ม ‹ › หรือลูกศรซ้าย-ขวาได้)");
    } else {
      showToast(mobile ? "โหมดอ่านสบายบนมือถือ" : "โหมดเลื่อนอ่านเต็มความกว้าง (เหมาะตอนกรอกสถิติ)");
    }
  }
}

function syncActiveFrame() {
  pageFrames.forEach((frame, i) => {
    frame.classList.toggle("is-active", i === currentIndex);
  });
}

function updateChromeUI() {
  if (!pages.length) return;
  const idx = currentIndex;
  const pageNum = idx + 1;
  const total = pages.length;
  const pct = Math.round((pageNum / total) * 100);

  topbarProgressLabel.textContent = `BAYTIS LAB · หน้า ${String(pageNum).padStart(2, "0")} / ${total}`;
  progressFill.style.width = `${pct}%`;
  pageCounter.textContent = `${pageNum} / ${total}`;
  tocPercentText.textContent = `ความคืบหน้า: ${pct}%`;

  const atFirst = idx === 0;
  const atLast = idx === total - 1;
  prevBtn.disabled = atFirst;
  nextBtn.disabled = atLast;
  if (stagePrevBtn) stagePrevBtn.disabled = atFirst;
  if (stageNextBtn) stageNextBtn.disabled = atLast;
  tocList.querySelectorAll(".toc-item").forEach((el, i) => el.classList.toggle("active", i === idx));

  safeSet(STORAGE_PAGE_KEY, idx);
}

function updatePositionFromScroll() {
  if (currentMode !== "scroll" || !pageFrames.length) return;
  const y = Math.min(window.innerHeight * 0.34, 280);
  let idx = pageFrames.reduce((last, f, i) => (f.getBoundingClientRect().top <= y ? i : last), 0);
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
    idx = pageFrames.length - 1;
  }
  if (idx !== currentIndex) {
    currentIndex = idx;
    updateChromeUI();
  }
}

function goToPage(idx, smooth = true) {
  const clamped = Math.max(0, Math.min(pages.length - 1, idx));
  currentIndex = clamped;
  syncActiveFrame();
  updateChromeUI();
  scheduleCloudSync();

  if (currentMode === "scroll") {
    const targetFrame = pageFrames[clamped];
    if (targetFrame) {
      const top = targetFrame.getBoundingClientRect().top + window.scrollY - 68;
      window.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "instant" });
    }
  }
}

function openToc() {
  tocBackdrop.classList.add("open");
  tocDrawer.classList.add("open");
  tocBackdrop.setAttribute("aria-hidden", "false");
  tocDrawer.setAttribute("aria-hidden", "false");
  tocOpenBtn.setAttribute("aria-expanded", "true");
}

function closeToc() {
  tocBackdrop.classList.remove("open");
  tocDrawer.classList.remove("open");
  tocBackdrop.setAttribute("aria-hidden", "true");
  tocDrawer.setAttribute("aria-hidden", "true");
  tocOpenBtn.setAttribute("aria-expanded", "false");
}

/* ---------------- V2 Interactive Workout Cards (#p18, #p19), Checklist (#p20) & Exercise Demo ---------------- */
function bindV2Interactions() {
  const $s = (sel) => stage.querySelector(sel);
  const allS = (sel) => Array.from(stage.querySelectorAll(sel));

  // 1. Tap-any-exercise Demo Popup (#detail)
  allS("[data-demo]").forEach((btn) => {
    btn.setAttribute("aria-haspopup", "dialog");
    btn.addEventListener("click", () => {
      const card = document.getElementById(btn.dataset.demo);
      if (!card) return;
      const slot = card.querySelector(".slot")?.cloneNode(true);
      const desc = card.querySelector(".desc")?.cloneNode(true);
      detailFocus.replaceChildren(...[slot, desc].filter(Boolean));
      detailDialog.showModal();
      detailDialog.scrollTop = 0;
    });
  });

  // 2. Tap-to-zoom full strip illustrations
  allS("img.strip").forEach((img) => {
    img.style.cursor = "zoom-in";
    img.addEventListener("click", () => {
      if (!img.src) return;
      imgZoomTarget.src = img.src;
      imgZoomTarget.alt = img.alt || "";
      imgZoomCaption.textContent = img.alt || "";
      imgZoomDialog.showModal();
    });
  });

  // 3. Internal anchor jumps (Page 2 TOC -> #p03..#p22)
  allS('a[href^="#p"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href").slice(1);
      const idx = pages.findIndex((p) => p.id === id);
      if (idx >= 0) {
        e.preventDefault();
        goToPage(idx);
      }
    });
  });

  // 4. Dynamic 12-Week Workout Cards + Running Diary + Checklist (exact V2 logic + Cloud Sync)
  const schedule = [
    [
      [["51","3 × 8–10",7,120],["52","3 × 8–10",7,120],["53","2 × 8/ข้าง",7,90],["54","2 × 12–15",7,60]],
      [["61","3 × 8–10",7,90],["72","3 × 10",7,90],["71","2 × 10",7,75],["63","2 × 8",7,90]],
      ["01|20 นาที|30 นาที|วิ่ง 2 นาที เดิน 1 นาทีได้","02|25 นาที|30 นาที|เพิ่มเฉพาะ D2","03|25 นาที|35 นาที|เพิ่มเฉพาะ D4","04|30 นาที|40 นาที|ถ้ายังล้าให้ทำเท่า W3"]
    ],
    [
      [["51","3 × 6–8",8,150],["52","3 × 8–10",8,120],["53","2 × 8/ข้าง",8,90],["54","2 × 12–15",8,60]],
      [["62","3 × 8–10",8,120],["73","3 × 8/ข้าง",8,90],["71","2 × 10",8,90],["63","2 × 8–10",7,90]],
      ["05|18 นาที|Z2 เบา 24 นาที|เดินได้ตามต้องการ","06|30 นาที|Tempo 2 × 6 นาที|จ็อก 3 นาที","07|30–35 นาที|4 × 400 เมตร|จ็อก 2 นาที","08|35 นาที|3 × 800 เมตร|จ็อก 2–3 นาที"]
    ],
    [
      [["51","3 × 6–8",8,150],["52","3 × 8",8,120],["53","2 × 8/ข้าง",7,90],["54","2 × 12",7,60]],
      [["61","3 × 8–10",8,120],["72","3 × 8–10",8,90],["74","2 × 12–15",7,60],["64","2 × 12–15",7,60]],
      ["09|21 นาที|Z2 เบา 60% ของเวลา D4 ใน W8|ตามสบาย","10|35 นาที|Tempo 2 × 8 นาที|จ็อก 3 นาที","11|35–40 นาที|3 × 800 เมตร ที่เพซเป้าหมาย 10K|จ็อก 2–3 นาที","12|20 นาที|วิ่งคุมแรง 20 นาที หรือแข่ง 5K|ต่อเนื่อง"]
    ]
  ];

  const form = {
    "51":["Goblet Squat","เข่าตามปลายเท้า"],
    "52":["Dumbbell RDL","ดันสะโพกไปหลัง"],
    "53":["Bulgarian Split Squat","ดันผ่านเท้าหน้า"],
    "54":["Standing Calf Raise","เขย่งค้าง 1 วิ"],
    "61":["DB Chest Press","ข้อมืออยู่เหนือศอก"],
    "62":["Incline DB Press","พนักเอียง 15–30°"],
    "63":["DB Shoulder Press","เก็บซี่โครง"],
    "64":["DB Lateral Raise","กางถึงระดับไหล่"],
    "71":["Lat Pulldown","ดึงศอกลงข้างตัว"],
    "72":["Seated Cable Row","ดึงหาชายโครง"],
    "73":["Single-Arm DB Row","ไม่บิดลำตัว"],
    "74":["Cable Face Pull","แยกมือข้างขมับ"]
  };

  const read = (k) => safeGet(TRACKER_PREFIX + k, "");
  const save = (k, v) => {
    if (v === "") safeRemove(TRACKER_PREFIX + k);
    else safeSet(TRACKER_PREFIX + k, v);
    scheduleCloudSync();
  };

  let week = Number(read("week"));
  if (!Number.isInteger(week) || week < 1 || week > 12) week = 1;
  const isLight = (w) => w === 5 || w === 9;

  function planFor(w, d) {
    const phase = w <= 5 ? 0 : w <= 9 ? 1 : 2;
    return schedule[phase][d === 1 ? 0 : 1].map(([id, target, rpe, rest], i) => {
      const [sets, reps] = target.split(" × ");
      const count = isLight(w) ? (i < 2 ? 2 : 1) : w === 12 ? 2 : Number(sets);
      return { id, count, qty: (w === 12 ? "1–2" : count) + " × " + reps, rpe: w === 12 ? 7 : rpe, rest };
    });
  }

  function valid(key, v) {
    if (!v) return true;
    if (key.endsWith("pace")) return /^\d{1,3}:[0-5]\d$/.test(v) && !/^0+:00$/.test(v);
    if (key.endsWith("reps")) return /^\d{1,3}$/.test(v);
    return /^\d+(\.\d{1,2})?$/.test(v);
  }

  function preview(el) {
    const key = el.dataset.log;
    const v = el.value.trim().replace(",", ".");
    const ok = valid(key, v);
    const hint = key.endsWith("pace") ? "ใช้เพซ นาที:วินาที เช่น 6:30" : key.endsWith("reps") ? "ใช้จำนวนครั้งเต็ม" : "ใช้ตัวเลข เช่น 12.5";
    el.setCustomValidity(ok ? "" : hint);
    el.setAttribute("aria-invalid", String(!ok));
    el.title = hint;
    if (el.nextElementSibling) el.nextElementSibling.textContent = ok ? v : "";
    return ok;
  }

  function restore(el) {
    el.value = el.disabled ? "" : read("log." + el.dataset.log);
    preview(el);
  }

  const rows = allS(".strength tbody tr");
  const checks = allS("[data-check]");
  const labels = ["D2 · ระยะ (กม.)", "D2 · เพซ (นาที/กม.)", "D4 · ระยะ (กม.)", "D4 · เพซ (นาที/กม.)", "เอว (ซม.)", "น้ำหนักตัว (กก.)"];
  allS(".stats tbody td").forEach((cell, i) => { cell.dataset.head = labels[i % 6]; });

  function updateCount() {
    const count = checks.filter((x) => x.checked).length;
    const doneEl = $s("#done");
    const progEl = $s(".progressBox progress");
    if (doneEl) doneEl.textContent = `${count} / ${checks.length} สำเร็จ`;
    if (progEl) progEl.value = count;
  }

  function renderWeek(w) {
    week = w;
    save("week", String(w));
    allS("[data-w],[data-select]").forEach((el) => {
      const active = Number(el.dataset.w || el.dataset.select) === w;
      el.setAttribute("aria-pressed", String(active));
      if (el.dataset.select) el.closest("tr")?.classList.toggle("selected", active);
    });
    allS(".weekName").forEach((el) => {
      el.textContent = "W" + w + " · " + (isLight(w) ? "ลดงาน" : w === 12 ? "วัดผล" : w < 5 ? "วางฐาน" : w < 9 ? "เพิ่มงาน" : "เตรียมแข่ง");
    });
    const wHint = $s("#weightHint");
    if (wHint) {
      wHint.textContent = isLight(w)
        ? "ลด 40% · ใช้ท่าเดิม คงน้ำหนักเมื่อฟอร์มดี"
        : w === 12
          ? "เลือก 1–2 เซ็ตต่อท่า · งดท่าเสริม"
          : "ทำสองข้างให้ครบก่อนพัก · วอร์มก่อนเซ็ตจริง";
    }

    if (rows.length >= 8) {
      for (const d of [1, 3]) {
        planFor(w, d).forEach(({ id, count, qty, rpe, rest }, i) => {
          const row = rows[i + (d === 1 ? 0 : 4)];
          const btn = row.querySelector("button");
          if (btn) {
            btn.dataset.demo = "m" + id;
            btn.textContent = form[id][0];
          }
          const sm = row.querySelector("th small");
          if (sm) sm.textContent = form[id][1];
          [qty, rpe, rest].forEach((v, j) => { row.cells[j + 1].textContent = v; });
          for (let j = 1; j <= 3; j++) {
            const cell = row.cells[3 + j];
            cell.classList.toggle("unused", j > count);
            cell.querySelectorAll("input").forEach((el, k) => {
              el.disabled = j > count;
              el.dataset.log = [w, "D" + d, id, j, k ? "reps" : "kg"].join("-");
              el.setAttribute("aria-label", `W${w} D${d} ${form[id][0]} เซ็ต ${j}${k ? " จำนวนครั้ง" : " น้ำหนัก กก."}`);
              restore(el);
            });
          }
        });
      }
    }

    const [, easy, work, rest] = schedule[Math.floor((w - 1) / 4)][2][(w - 1) % 4].split("|");
    if ($s("#easy")) $s("#easy").textContent = `${easy} · คุยได้`;
    if ($s("#quality")) $s("#quality").textContent = work;
    if ($s("#runHint")) {
      $s("#runHint").textContent = w < 5
        ? `D4 · Z2 ระดับ 3–4/10 · ${rest}`
        : isLight(w)
          ? `งดช่วงเร็วและท่าเสริม · ${rest}`
          : w === 12
            ? "D4 เลือกอย่างเดียว แข่งเฉพาะเมื่อวิ่งครบระยะได้สบายแล้ว"
            : `ช่วงเร็ว ${work.includes("Tempo") ? "6–7" : "7–8"}/10 · พักระหว่างช่วง ${rest} · จ็อกก่อน 10 นาที หลัง 5–10 นาที`;
    }

    checks.forEach((el) => { el.checked = read(`check.${w}.${el.dataset.check}`) === "1"; });
    updateCount();
  }

  allS("[data-log]").forEach((el) => {
    if (el.closest(".stats")) restore(el);
    el.addEventListener("input", () => {
      if (preview(el)) save("log." + el.dataset.log, el.value.trim().replace(",", "."));
    });
    el.addEventListener("change", () => el.reportValidity());
  });

  allS("[data-w],[data-select]").forEach((el) => {
    el.addEventListener("click", () => {
      const bad = $s("[data-log]:invalid");
      if (bad) { bad.reportValidity(); return; }
      renderWeek(Number(el.dataset.w || el.dataset.select));
    });
  });

  checks.forEach((el) => {
    el.addEventListener("change", () => {
      save(`check.${week}.${el.dataset.check}`, el.checked ? "1" : "");
      updateCount();
    });
  });

  $s("#clear")?.addEventListener("click", () => {
    if (!confirm(`ล้างเฉพาะเช็กลิสต์ W${week} ใช่ไหม? สถิติเวทและวิ่งจะยังอยู่`)) return;
    checks.forEach((el) => {
      save(`check.${week}.${el.dataset.check}`, "");
      el.checked = false;
    });
    updateCount();
    showToast(`รีเซ็ตเช็กลิสต์ W${week} เรียบร้อย`);
  });

  $s("#export")?.addEventListener("click", () => {
    const invalid = $s("[data-log]:invalid");
    if (invalid) { invalid.reportValidity(); return; }
    const out = [["สัปดาห์", "วัน", "ท่า", "เซ็ต", "น้ำหนักยก (กก.)", "ครั้ง", "ระยะ (กม.)", "เพซ (นาที:วินาที/กม.)", "รอบเอว (ซม.)", "น้ำหนักตัว (กก.)"]];
    const metric = (k) => { const v = read("log." + k); return valid(k, v) ? v : ""; };
    for (let w = 1; w <= 12; w++) {
      for (const d of [1, 3]) {
        for (const { id, count } of planFor(w, d)) {
          for (let j = 1; j <= count; j++) {
            const k = `${w}-D${d}-${id}-${j}-`;
            const kg = metric(k + "kg"), reps = metric(k + "reps");
            if (kg || reps) out.push([w, "D" + d, form[id][0], j, kg, reps, "", "", "", ""]);
          }
        }
      }
      for (const d of [2, 4]) {
        const km = metric(`${w}-d${d}km`), pace = metric(`${w}-d${d}pace`);
        if (km || pace) out.push([w, "D" + d, "วิ่ง", "", "", "", km, pace, "", ""]);
      }
      const waist = metric(`${w}-waist`), mass = metric(`${w}-mass`);
      if (waist || mass) out.push([w, "", "สัดส่วน", "", "", "", "", "", waist, mass]);
    }
    if (out.length === 1) {
      showToast("ยังไม่มีสถิติ กรุณากรอกผลการซ้อมก่อนส่งออกครับ");
      return;
    }
    const csv = out.map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "BAYTIS-Hybrid-V2-training-log.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    showToast("ส่งออกบันทึกการซ้อม CSV เรียบร้อย!");
  });

  renderWeek(week);
}

/* ---------------- Initialize Reader ---------------- */
function initReaderRuntime() {
  pages = Array.from(stage.querySelectorAll(".page"));
  pageFrames = pages.map((pageEl, i) => {
    const frame = document.createElement("div");
    frame.className = i === 0 ? "page-frame is-cover-frame" : "page-frame";
    pageEl.parentNode.insertBefore(frame, pageEl);
    frame.appendChild(pageEl);
    return frame;
  });

  tocList.innerHTML = pages
    .map((p, i) => {
      const num = String(i + 1).padStart(2, "0");
      const title = i === 0 ? "ปก · Hybrid Visual Field Manual" : p.querySelector("h2")?.textContent?.trim() || `หน้า ${num}`;
      return `
        <button type="button" class="toc-item ${i === 0 ? "active" : ""}" data-toc-idx="${i}">
          <span class="toc-num">${num}</span>
          <span class="toc-item-title">${title}</span>
        </button>
      `;
    })
    .join("");

  bindV2Interactions();

  const savedIdx = Number(safeGet(STORAGE_PAGE_KEY, "0"));
  currentIndex = Number.isInteger(savedIdx) && savedIdx >= 0 && savedIdx < pages.length ? savedIdx : 0;

  // Desktop (> 820px): default to crisp Fit-to-Screen Single-Page Mode!
  // Mobile (<= 820px): default to comfortable Mobile Responsive Flow Mode!
  setReadingMode(isMobileViewport() ? "scroll" : "page", false);

  if (currentIndex > 0) {
    setTimeout(() => {
      if (currentMode === "scroll") goToPage(currentIndex, false);
      showToast(`อ่านต่อจากหน้า ${currentIndex + 1} ล่าสุด`);
    }, 120);
  }

  if (!readerInitialized) {
    readerInitialized = true;
    tocList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-toc-idx]");
      if (!btn) return;
      goToPage(Number(btn.dataset.tocIdx));
      closeToc();
    });
    prevBtn.addEventListener("click", () => goToPage(currentIndex - 1));
    nextBtn.addEventListener("click", () => goToPage(currentIndex + 1));
    if (stagePrevBtn) stagePrevBtn.addEventListener("click", () => goToPage(currentIndex - 1));
    if (stageNextBtn) stageNextBtn.addEventListener("click", () => goToPage(currentIndex + 1));
    if (modeToggleBtn) {
      modeToggleBtn.addEventListener("click", () => {
        setReadingMode(currentMode === "page" ? "scroll" : "page", true);
      });
    }
    tocOpenBtn.addEventListener("click", openToc);
    pageIndicatorWrap.addEventListener("click", openToc);
    tocCloseBtn.addEventListener("click", closeToc);
    tocBackdrop.addEventListener("click", closeToc);

    detailClose.addEventListener("click", () => detailDialog.close());
    detailDialog.addEventListener("click", (e) => { if (e.target === detailDialog) detailDialog.close(); });

    imgZoomClose.addEventListener("click", () => imgZoomDialog.close());
    imgZoomTarget.addEventListener("click", () => imgZoomDialog.close());
    imgZoomDialog.addEventListener("click", (e) => { if (e.target === imgZoomDialog) imgZoomDialog.close(); });

    // Keyboard Left/Right navigation in Single-Page Fit Mode
    document.addEventListener("keydown", (e) => {
      if (document.body.classList.contains("reader-locked")) return;
      if (detailDialog.open || imgZoomDialog.open || tocDrawer.classList.contains("open")) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (currentMode !== "page") return;
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        goToPage(currentIndex + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goToPage(currentIndex - 1);
      }
    });

    // Touch horizontal swipe in Single-Page Fit Mode
    let touchStartX = 0;
    let touchStartY = 0;
    stage.addEventListener("touchstart", (e) => {
      if (currentMode !== "page" || e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      if (currentMode !== "page" || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goToPage(currentIndex + 1);
        else goToPage(currentIndex - 1);
      }
    }, { passive: true });

    window.addEventListener("resize", applyScale);
    let scrollTick = false;
    window.addEventListener("scroll", () => {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        updatePositionFromScroll();
        scrollTick = false;
      });
    }, { passive: true });
  }
}

/* ---------------- Unlock Form Handler ---------------- */
unlockForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = buyerEmailInput.value.trim().toLowerCase();
  const code = accessCodeInput.value.trim().toUpperCase();
  if (!email || !code) return;

  unlockStatus.className = "auth-status";
  unlockStatus.textContent = "กำลังตรวจสอบสิทธิ์...";
  unlockBtn.disabled = true;

  try {
    const session = await ensureAuthSession();
    const { data: res, error } = await supabase.rpc("claim_book_access", {
      p_email: email,
      p_code: code,
      p_book_slug: BOOK_SLUG
    });

    if (error) throw new Error(error.message);
    if (!res || !res.ok) throw new Error(res?.error || "อีเมลหรือรหัสปลดล็อกไม่ถูกต้องครับ");

    safeSet(STORAGE_SAVED_EMAIL, email);
    safeSet(STORAGE_SAVED_CODE, code);
    const loaded = await loadUnlockedBook(session, email);
    if (!loaded) throw new Error("ไม่พบเนื้อหาหนังสือ กรุณาลองใหม่อีกครั้ง");
  } catch (err) {
    unlockStatus.className = "auth-status error";
    unlockStatus.textContent = err.message || "ไม่สามารถปลดล็อกได้ กรุณาลองใหม่";
  } finally {
    unlockBtn.disabled = false;
  }
});

signOutBtn.addEventListener("click", async () => {
  closeToc();
  await supabase.auth.signOut();
  safeRemove(STORAGE_SAVED_CODE);
  currentUser = null;
  stage.innerHTML = "";
  pages = [];
  pageFrames = [];
  accessCodeInput.value = "";
  unlockStatus.textContent = "";
  showAuthStep(stepEmail);
  showToast("ออกจากระบบเรียบร้อยแล้ว");
});

/* ---------------- Boot ---------------- */
(async function boot() {
  showAuthStep(stepLoading);
  const preEmail = safeGet(STORAGE_SAVED_EMAIL, "") || safeGet("baytislab_last_email", "");
  const preCode = safeGet(STORAGE_SAVED_CODE, "") || safeGet("baytislab_last_code", "");
  if (preEmail) buyerEmailInput.value = preEmail;
  if (preCode) accessCodeInput.value = preCode;

  try {
    const { data } = await supabase.auth.getSession();
    if (data && data.session) {
      const ok = await loadUnlockedBook(data.session, preEmail || data.session.user.email);
      if (ok) return;
    }
  } catch {}

  showAuthStep(stepEmail);
})();
