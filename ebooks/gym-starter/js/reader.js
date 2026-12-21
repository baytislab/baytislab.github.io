/**
 * ============================================================
 * BAYTISLAB — Book 03: ตารางเวทมือใหม่ 3 วัน/สัปดาห์
 * Access-Code Buyer-Only E-Book Web Reader
 * ------------------------------------------------------------
 * - Zero Email OTP needed -> NEVER hits email rate limits
 * - Supabase Anonymous Session + Server-Side RPC claim_book_access
 * - Enforced 100% by Postgres RLS + Private Storage Signed URLs
 * - Built-in Gym Rest Timer + Tap-to-Zoom + 4-Week Cloud Checklist
 * ============================================================
 */

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://mxmydpcpljzoobtgkhuu.supabase.co";
const SUPABASE_KEY = "sb_publishable_bcQWCul4ML4yiRN_pXyqbQ_cYDdFYAj";
const BOOK_SLUG = "gym-starter";
const CANVAS_W = 540;
const ASSET_FILES = [
  "cover.jpg",
  "page02-fullbody.jpg",
  "page03-patterns.jpg",
  "page04-warmup.jpg",
  "page06-dayA.jpg",
  "page07-dayB.jpg",
  "page08-dayC.jpg",
  "page11-recovery.jpg"
];

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const STORAGE_PAGE_KEY = "baytislab_gym-starter_last_page";
const STORAGE_MODE_KEY = "baytislab_gym-starter_read_mode";
const STORAGE_WEEK_KEY = "baytislab_gym-starter_active_week";
const STORAGE_SAVED_EMAIL = "baytislab_gym-starter_buyer_email";
const STORAGE_SAVED_CODE = "baytislab_gym-starter_access_code";
const CHECKLIST_PREFIX = "baytis_gym_starter_";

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
const pageDots = document.getElementById("pageDots");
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
const tocChecklistBadge = document.getElementById("tocChecklistBadge");
const tocBuyerInfo = document.getElementById("tocBuyerInfo");
const resetChecklistBtn = document.getElementById("resetChecklistBtn");
const signOutBtn = document.getElementById("signOutBtn");
const pageIndicatorWrap = document.getElementById("pageIndicatorWrap");
const toastEl = document.getElementById("readerToast");

const imgZoomDialog = document.getElementById("imgZoomDialog");
const imgZoomTarget = document.getElementById("imgZoomTarget");
const imgZoomCaption = document.getElementById("imgZoomCaption");
const imgZoomClose = document.getElementById("imgZoomClose");

const restTimerDialog = document.getElementById("restTimerDialog");
const restTimerTitle = document.getElementById("restTimerTitle");
const restTimerExercise = document.getElementById("restTimerExercise");
const restTimerClock = document.getElementById("restTimerClock");
const restTimerPause = document.getElementById("restTimerPause");
const restTimerEnd = document.getElementById("restTimerEnd");

/* ---------------- Reader State ---------------- */
let sheets = [];
let totalPages = 0;
let currentIndex = 0;
let readMode = "page";
let activeWeek = 1;
let checklistInputs = [];
let weekTabs = [];
let checklistProgress = null;
let checklistOutput = null;
let currentUser = null;
let currentBuyerEmail = "";
let readerInitialized = false;
let cloudSyncTimer = null;
let toastTimer = null;

// Rest timer state
let restTickId = null;
let restDeadline = 0;
let restRemaining = 0;
let restPaused = false;

/* ---------------- Helpers ---------------- */
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
}

function safeGet(key, fallback = null) {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? v : fallback;
  } catch {
    return fallback;
  }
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
  [stepLoading, stepEmail].forEach((el) => {
    el.classList.toggle("hidden", el !== stepEl);
  });
}

function hideAuthGate() {
  authGate.classList.add("hidden");
  document.body.classList.remove("reader-locked");
}

document.addEventListener("contextmenu", (e) => {
  if (e.target.closest("#readerStage") || e.target.closest("#imgZoomDialog")) {
    e.preventDefault();
  }
});

/* ---------------- Ensure Authenticated Session ---------------- */
async function ensureAuthSession() {
  const { data } = await supabase.auth.getSession();
  if (data && data.session) return data.session;

  const { data: anonData, error } = await supabase.auth.signInAnonymously();
  if (error || !anonData?.session) {
    throw new Error("กรุณาเปิด Allow anonymous sign-ins ใน Supabase Authentication ก่อนครับ");
  }
  return anonData.session;
}

/* ---------------- Hydrate Protected Book Content & Signed Private Images ---------------- */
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

  // Subtle per-buyer Social DRM watermark
  const wmEmail = currentBuyerEmail || "BAYTISLAB Member";
  stage.querySelectorAll(".sheet .paper").forEach((paper) => {
    const wmFoot = document.createElement("div");
    wmFoot.className = "reader-watermark";
    wmFoot.textContent = `Licensed to ${wmEmail} · Personal Use Only`;
    paper.appendChild(wmFoot);

    const wmDiag = document.createElement("div");
    wmDiag.className = "reader-watermark-diag";
    wmDiag.textContent = `${wmEmail} · BAYTISLAB`;
    paper.appendChild(wmDiag);
  });

  tocBuyerInfo.textContent = `ผู้ถือสิทธิ์: ${wmEmail}`;
  await loadCloudProgress();
  hideAuthGate();
  initReaderRuntime();
  return true;
}

/* ---------------- Cloud Progress Sync ---------------- */
function weekTaskKey(week, idx) {
  return `${CHECKLIST_PREFIX}w${week}_${idx}`;
}

function collectAllChecklistData() {
  const obj = {};
  for (let w = 1; w <= 4; w++) {
    for (let i = 0; i < 7; i++) {
      const k = weekTaskKey(w, i);
      if (safeGet(k, "false") === "true") obj[k] = true;
    }
  }
  return obj;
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
          if (v === true) safeSet(k, "true");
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
        checklist_json: collectAllChecklistData(),
        updated_at: new Date().toISOString()
      });
    } catch {}
  }, 900);
}

/* ---------------- Proportional 9:16 Scaling (540 × 960) ---------------- */
function resizeSheets() {
  if (!sheets.length) return;
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = window.innerHeight;
  const topH = 58;
  const botH = 64;

  if (readMode === "page") {
    const availW = Math.max(240, vw - 24);
    const availH = Math.max(320, vh - topH - botH - 28);
    const targetW = Math.min(availW, (availH * 9) / 16, 540);
    const targetH = (targetW * 16) / 9;

    for (const sheet of sheets) {
      sheet.style.width = `${Math.floor(targetW)}px`;
      sheet.style.height = `${Math.floor(targetH)}px`;
      sheet.firstElementChild.style.transform = `scale(${Math.floor(targetW) / CANVAS_W})`;
    }
  } else {
    const targetW = Math.min(Math.max(240, vw - 24), 560);
    const targetH = (targetW * 16) / 9;
    for (const sheet of sheets) {
      sheet.style.width = `${Math.floor(targetW)}px`;
      sheet.style.height = `${Math.floor(targetH)}px`;
      sheet.firstElementChild.style.transform = `scale(${Math.floor(targetW) / CANVAS_W})`;
    }
  }
}

/* ---------------- Navigation UI ---------------- */
function buildNavigationUI() {
  pageDots.innerHTML = sheets
    .map((_, i) => `<span class="page-dot ${i === 0 ? "active" : ""}" data-dot="${i}"></span>`)
    .join("");

  tocList.innerHTML = sheets
    .map((sheet, i) => {
      const num = String(i + 1).padStart(2, "0");
      const title = sheet.dataset.title || `หน้า ${num}`;
      const kicker = sheet.dataset.kicker || "";
      return `
        <button type="button" class="toc-item ${i === 0 ? "active" : ""}" data-toc-idx="${i}">
          <span class="toc-num">${num}</span>
          <span>
            <div class="toc-item-title">${title}</div>
            <div class="toc-item-sub">${kicker}</div>
          </span>
        </button>
      `;
    })
    .join("");
}

function updateUI(index, direction = 0) {
  if (!totalPages) return;
  currentIndex = Math.max(0, Math.min(totalPages - 1, index));
  const pageNum = currentIndex + 1;
  const padded = String(pageNum).padStart(2, "0");
  const pct = Math.round((pageNum / totalPages) * 100);

  sheets.forEach((s, i) => {
    const active = i === currentIndex;
    if (active && readMode === "page") {
      s.style.setProperty("--swipe-dir", direction < 0 ? "-18px" : "18px");
    }
    s.classList.toggle("is-active", active);
  });

  topbarProgressLabel.textContent = `BAYTISLAB · หน้า ${padded} / ${totalPages}`;
  progressFill.style.width = `${pct}%`;
  pageCounter.textContent = `${pageNum} / ${totalPages}`;
  tocPercentText.textContent = `ความคืบหน้า: ${pct}%`;

  pageDots.querySelectorAll(".page-dot").forEach((d, i) => d.classList.toggle("active", i === currentIndex));
  tocList.querySelectorAll(".toc-item").forEach((item, i) => item.classList.toggle("active", i === currentIndex));

  const atStart = currentIndex === 0;
  const atEnd = currentIndex === totalPages - 1;
  prevBtn.disabled = atStart;
  nextBtn.disabled = atEnd;
  stagePrevBtn.disabled = atStart;
  stageNextBtn.disabled = atEnd;

  safeSet(STORAGE_PAGE_KEY, currentIndex);
  scheduleCloudSync();

  const targetHash = `#${sheets[currentIndex].id}`;
  if (window.location.hash !== targetHash) history.replaceState(null, "", targetHash);

  requestAnimationFrame(resizeSheets);
}

function goToPage(index, opts = {}) {
  const clamped = Math.max(0, Math.min(totalPages - 1, index));
  const dir = clamped >= currentIndex ? 1 : -1;
  updateUI(clamped, dir);
  if (readMode === "scroll" && sheets[clamped]) {
    sheets[clamped].scrollIntoView({ behavior: opts.smoothScroll ? "smooth" : "auto", block: "start" });
  }
}

function setReadMode(mode, notify = false) {
  readMode = mode === "scroll" ? "scroll" : "page";
  document.body.classList.toggle("mode-page", readMode === "page");
  document.body.classList.toggle("mode-scroll", readMode === "scroll");
  modeToggleText.textContent = readMode === "page" ? "โหมดเลื่อนอ่าน" : "โหมดพลิกหน้า";
  safeSet(STORAGE_MODE_KEY, readMode);

  requestAnimationFrame(() => {
    resizeSheets();
    if (readMode === "scroll" && sheets[currentIndex]) {
      sheets[currentIndex].scrollIntoView({ behavior: "auto", block: "start" });
    }
  });

  if (notify) showToast(readMode === "page" ? "โหมดพลิกหน้า (ปัดซ้าย-ขวาได้)" : "โหมดเลื่อนอ่านต่อเนื่อง");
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

/* ---------------- 4-Week Interactive Checklist (Page 12) ---------------- */
function countDoneForWeek(week) {
  let done = 0;
  for (let i = 0; i < 7; i++) {
    if (safeGet(weekTaskKey(week, i), "false") === "true") done++;
  }
  return done;
}

function updateChecklistUI() {
  const doneCurrent = countDoneForWeek(activeWeek);
  if (checklistProgress) checklistProgress.value = doneCurrent;
  if (checklistOutput) checklistOutput.textContent = `${doneCurrent} / 7 สำเร็จ`;

  let total28 = 0;
  for (let w = 1; w <= 4; w++) {
    const c = countDoneForWeek(w);
    total28 += c;
    const statEl = stage.querySelector(`[data-week-stat="${w}"]`);
    if (statEl) statEl.textContent = `${c}/7`;
  }
  tocChecklistBadge.textContent = `4 สัปดาห์: ${total28}/28 ข้อ`;
}

function loadWeekChecklist(week) {
  activeWeek = [1, 2, 3, 4].includes(week) ? week : 1;
  safeSet(STORAGE_WEEK_KEY, activeWeek);

  weekTabs.forEach((tab) => {
    const isAct = Number(tab.dataset.week) === activeWeek;
    tab.setAttribute("aria-pressed", String(isAct));
    tab.setAttribute("aria-selected", String(isAct));
  });

  checklistInputs.forEach((input, idx) => {
    input.checked = safeGet(weekTaskKey(activeWeek, idx), "false") === "true";
  });

  updateChecklistUI();
}

function resetActiveWeek() {
  checklistInputs.forEach((input, idx) => {
    input.checked = false;
    safeSet(weekTaskKey(activeWeek, idx), "false");
  });
  updateChecklistUI();
  scheduleCloudSync();
  showToast(`รีเซ็ตเช็กลิสต์สัปดาห์ที่ ${activeWeek} เรียบร้อยแล้ว`);
}

function initChecklist() {
  checklistInputs = Array.from(stage.querySelectorAll('#p12 .tasks input[type="checkbox"]'));
  weekTabs = Array.from(stage.querySelectorAll("#p12 .weeks button"));
  checklistProgress = stage.querySelector("#checklistProgress");
  checklistOutput = stage.querySelector("#checklistOutput");

  activeWeek = Number(safeGet(STORAGE_WEEK_KEY, "1")) || 1;
  if (activeWeek < 1 || activeWeek > 4) activeWeek = 1;

  weekTabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      e.stopPropagation();
      loadWeekChecklist(Number(tab.dataset.week));
    });
  });

  checklistInputs.forEach((input, idx) => {
    input.addEventListener("change", (e) => {
      e.stopPropagation();
      safeSet(weekTaskKey(activeWeek, idx), String(input.checked));
      updateChecklistUI();
      scheduleCloudSync();
    });
  });

  const inPageReset = stage.querySelector("#p12 #reset");
  if (inPageReset) {
    inPageReset.addEventListener("click", (e) => {
      e.stopPropagation();
      resetActiveWeek();
    });
  }

  loadWeekChecklist(activeWeek);
}

/* ---------------- Built-in Gym Rest Timer ---------------- */
function tickRestTimer() {
  if (restPaused) return;
  restRemaining = Math.max(0, restDeadline - Date.now());
  const seconds = Math.ceil(restRemaining / 1000);
  restTimerClock.textContent =
    String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  if (!seconds) {
    clearInterval(restTickId);
    restTimerTitle.textContent = "ครบเวลาพักแล้ว! ลุยเซ็ตต่อไป";
    restTimerPause.disabled = true;
    try { if (navigator.vibrate) navigator.vibrate([180, 90, 180]); } catch {}
  }
}

function startRestTimer(seconds, exerciseName) {
  clearInterval(restTickId);
  restTimerTitle.textContent = "พักระหว่างเซ็ต";
  restTimerExercise.textContent = exerciseName || "";
  restPaused = false;
  restTimerPause.disabled = false;
  restTimerPause.textContent = "หยุดชั่วคราว";
  restDeadline = Date.now() + Number(seconds) * 1000;
  tickRestTimer();
  restTickId = setInterval(tickRestTimer, 200);
  restTimerDialog.showModal();
}

/* ---------------- Stage Interactions (Links, Zoom, Rest Timer) ---------------- */
function bindStageInteractions() {
  stage.querySelectorAll('a[href^="#p"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href").slice(1);
      const targetIdx = sheets.findIndex((s) => s.id === targetId);
      if (targetIdx >= 0) {
        e.preventDefault();
        goToPage(targetIdx, { smoothScroll: true });
      }
    });
  });

  stage.querySelectorAll('img[data-zoomable="true"]').forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", `ขยายภาพ ${img.alt || ""}`);
    const openZoom = (e) => {
      e.stopPropagation();
      if (!img.src) return;
      imgZoomTarget.src = img.src;
      imgZoomTarget.alt = img.alt || "";
      imgZoomCaption.textContent = img.alt || "";
      imgZoomDialog.showModal();
    };
    img.addEventListener("click", openZoom);
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openZoom(e);
      }
    });
  });

  stage.querySelectorAll("button[data-rest]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const exName = btn.closest("tr")?.cells?.[0]?.textContent || "";
      startRestTimer(btn.dataset.rest, exName);
    });
  });
}

/* ---------------- Initialize Reader Runtime ---------------- */
function initReaderRuntime() {
  sheets = Array.from(stage.querySelectorAll(".sheet"));
  totalPages = sheets.length;
  buildNavigationUI();
  initChecklist();
  bindStageInteractions();

  setReadMode(safeGet(STORAGE_MODE_KEY, "page"), false);

  const hashId = window.location.hash.replace(/^#/, "");
  const hashIdx = sheets.findIndex((s) => s.id === hashId);
  const savedIdx = Number(safeGet(STORAGE_PAGE_KEY, "0"));

  if (hashIdx >= 0) goToPage(hashIdx);
  else if (Number.isInteger(savedIdx) && savedIdx > 0 && savedIdx < totalPages) {
    goToPage(savedIdx);
    showToast(`อ่านต่อจากหน้า ${savedIdx + 1} ล่าสุด`);
  } else {
    goToPage(0);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(resizeSheets);
  }

  if (!readerInitialized) {
    readerInitialized = true;
    bindGlobalReaderEvents();
  }
}

function bindGlobalReaderEvents() {
  tocList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-toc-idx]");
    if (!btn) return;
    goToPage(Number(btn.dataset.tocIdx), { smoothScroll: true });
    closeToc();
  });

  prevBtn.addEventListener("click", () => goToPage(currentIndex - 1, { smoothScroll: true }));
  nextBtn.addEventListener("click", () => goToPage(currentIndex + 1, { smoothScroll: true }));
  stagePrevBtn.addEventListener("click", () => goToPage(currentIndex - 1));
  stageNextBtn.addEventListener("click", () => goToPage(currentIndex + 1));

  modeToggleBtn.addEventListener("click", () => {
    setReadMode(readMode === "page" ? "scroll" : "page", true);
  });

  tocOpenBtn.addEventListener("click", openToc);
  pageIndicatorWrap.addEventListener("click", openToc);
  tocCloseBtn.addEventListener("click", closeToc);
  tocBackdrop.addEventListener("click", closeToc);

  resetChecklistBtn.addEventListener("click", resetActiveWeek);

  imgZoomClose.addEventListener("click", () => imgZoomDialog.close());
  imgZoomTarget.addEventListener("click", () => imgZoomDialog.close());
  imgZoomDialog.addEventListener("click", (e) => {
    if (e.target === imgZoomDialog) imgZoomDialog.close();
  });

  restTimerPause.addEventListener("click", () => {
    if (!restPaused) tickRestTimer();
    if (!restRemaining) return;
    restPaused = !restPaused;
    if (!restPaused) restDeadline = Date.now() + restRemaining;
    restTimerPause.textContent = restPaused ? "จับเวลาต่อ" : "หยุดชั่วคราว";
  });
  restTimerEnd.addEventListener("click", () => restTimerDialog.close());
  restTimerDialog.addEventListener("close", () => clearInterval(restTickId));

  let touchStartX = 0, touchStartY = 0, touchActive = false;
  stage.addEventListener("touchstart", (e) => {
    if (readMode !== "page" || e.touches.length !== 1) return;
    if (e.target.closest("button, a, input, label")) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchActive = true;
  }, { passive: true });

  stage.addEventListener("touchend", (e) => {
    if (!touchActive || readMode !== "page") return;
    touchActive = false;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0 && currentIndex < totalPages - 1) goToPage(currentIndex + 1);
      else if (dx > 0 && currentIndex > 0) goToPage(currentIndex - 1);
    }
  }, { passive: true });

  let scrollTicking = false;
  window.addEventListener("scroll", () => {
    if (readMode !== "scroll" || scrollTicking || !sheets.length) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      let best = 0;
      sheets.forEach((s, i) => {
        if (s.getBoundingClientRect().top < window.innerHeight * 0.45) best = i;
      });
      if (best !== currentIndex) updateUI(best);
      scrollTicking = false;
    });
  }, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (imgZoomDialog.open) imgZoomDialog.close();
      if (restTimerDialog.open) restTimerDialog.close();
      closeToc();
      return;
    }
    if (tocDrawer.classList.contains("open") || !authGate.classList.contains("hidden") || imgZoomDialog.open || restTimerDialog.open) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      goToPage(currentIndex + 1, { smoothScroll: true });
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      goToPage(currentIndex - 1, { smoothScroll: true });
    }
  });

  window.addEventListener("resize", resizeSheets);
  window.addEventListener("orientationchange", () => setTimeout(resizeSheets, 120));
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
  sheets = [];
  totalPages = 0;
  accessCodeInput.value = "";
  unlockStatus.textContent = "";
  showAuthStep(stepEmail);
  showToast("ออกจากระบบเรียบร้อยแล้ว");
});

/* ---------------- Boot: Auto-Unlock if Already Verified ---------------- */
(async function boot() {
  showAuthStep(stepLoading);

  // Auto-fill from checkout or previous visit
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
