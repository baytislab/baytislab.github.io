/**
 * ============================================================
 * BAYTIS LAB — Access-Code Buyer-Only E-Book Web Reader
 * ------------------------------------------------------------
 * - Zero Email OTP needed -> NEVER hits email rate limits!
 * - Uses Supabase Anonymous Session + Server-Side RPC claim_book_access(email, code)
 * - Enforced 100% by Postgres RLS + Private Storage Signed URLs
 * - Auto-remembers buyer login on device & syncs 4-Week Checklist to Cloud
 * ============================================================
 */

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://mxmydpcpljzoobtgkhuu.supabase.co";
const SUPABASE_KEY = "sb_publishable_bcQWCul4ML4yiRN_pXyqbQ_cYDdFYAj";
const BOOK_SLUG = "fatloss";
const ASSET_FILES = [
  "cover.jpg",
  "coach02.jpg",
  "page04.jpg",
  "page07.jpg",
  "page08.jpg",
  "page09.jpg",
  "page10.jpg",
  "page11.jpg"
];

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const STORAGE_PAGE_KEY = "baytislab_fatloss_last_page";
const STORAGE_MODE_KEY = "baytislab_fatloss_read_mode";
const STORAGE_WEEK_KEY = "baytislab_fatloss_active_week";
const STORAGE_SAVED_EMAIL = "baytislab_fatloss_buyer_email";
const STORAGE_SAVED_CODE = "baytislab_fatloss_access_code";
const CHECKLIST_PREFIX = "baytis11check";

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

/* ---------------- Reader State ---------------- */
let sheets = [];
let totalPages = 0;
let currentIndex = 0;
let readMode = "page";
let activeWeek = 1;
let checklistButtons = [];
let checklistTotals = [];
let weekTabs = [];
let currentUser = null;
let currentBuyerEmail = "";
let readerInitialized = false;
let cloudSyncTimer = null;
let toastTimer = null;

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
  try {
    localStorage.setItem(key, String(val));
  } catch {}
}

function safeRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch {}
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
  if (e.target.closest("#readerStage")) e.preventDefault();
});

/* ---------------- Ensure Authenticated Session (Anonymous = Zero Emails!) ---------------- */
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

  if (bookErr || !book) {
    return false;
  }

  // Signed Private Storage URLs (2-hour expiry)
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
  if (assetMap["page08.jpg"]) {
    document.documentElement.style.setProperty("--p08-sprite", `url("${assetMap["page08.jpg"]}")`);
  }

  // Subtle per-buyer watermark
  const wmEmail = currentBuyerEmail || "BAYTIS LAB Member";
  stage.querySelectorAll(".sheet .paper").forEach((paper) => {
    const wmFoot = document.createElement("div");
    wmFoot.className = "reader-watermark";
    wmFoot.textContent = `Licensed to ${wmEmail} · Personal Use Only`;
    paper.appendChild(wmFoot);

    const wmDiag = document.createElement("div");
    wmDiag.className = "reader-watermark-diag";
    wmDiag.textContent = `${wmEmail} · BAYTIS LAB`;
    paper.appendChild(wmDiag);
  });

  tocBuyerInfo.textContent = `ผู้ถือสิทธิ์: ${wmEmail}`;
  await loadCloudProgress();
  hideAuthGate();
  initReaderRuntime();
  return true;
}

/* ---------------- Cloud Progress Sync ---------------- */
function collectAllChecklistData() {
  const obj = {};
  for (let w = 1; w <= 4; w++) {
    for (let i = 0; i < 35; i++) {
      const k = weekCellKey(w, i);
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

/* ---------------- Proportional 9:16 Scaling ---------------- */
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
      sheet.firstElementChild.style.transform = `scale(${Math.floor(targetW) / 1080})`;
    }
  } else {
    const targetW = Math.min(Math.max(240, vw - 24), 560);
    const targetH = (targetW * 16) / 9;
    for (const sheet of sheets) {
      sheet.style.width = `${Math.floor(targetW)}px`;
      sheet.style.height = `${Math.floor(targetH)}px`;
      sheet.firstElementChild.style.transform = `scale(${Math.floor(targetW) / 1080})`;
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

  topbarProgressLabel.textContent = `BAYTIS LAB · หน้า ${padded} / ${totalPages}`;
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

/* ---------------- 4-Week Checklist (Page 11) ---------------- */
function weekCellKey(week, idx) {
  return week === 1 ? `${CHECKLIST_PREFIX}${idx}` : `${CHECKLIST_PREFIX}_w${week}_${idx}`;
}

function countPassedDaysForWeek(week) {
  let passedDays = 0;
  for (let d = 0; d < 7; d++) {
    let dayCount = 0;
    for (let r = 0; r < 5; r++) {
      if (safeGet(weekCellKey(week, r * 7 + d), "false") === "true") dayCount++;
    }
    if (dayCount >= 4) passedDays++;
  }
  return passedDays;
}

function updateChecklistCounts() {
  for (let d = 0; d < 7; d++) {
    let dayCount = 0;
    for (let r = 0; r < 5; r++) {
      const btn = checklistButtons[r * 7 + d];
      if (btn && btn.getAttribute("aria-pressed") === "true") dayCount++;
    }
    const cell = checklistTotals[d + 1];
    if (cell) {
      cell.textContent = dayCount || "–";
      cell.style.background = dayCount >= 4 ? "#0D7DF2" : "";
      cell.style.color = dayCount >= 4 ? "#FFFFFF" : "";
    }
  }

  let totalPassed28 = 0;
  for (let w = 1; w <= 4; w++) {
    const p = countPassedDaysForWeek(w);
    totalPassed28 += p;
    const statEl = document.querySelector(`[data-week-stat="${w}"]`);
    if (statEl) statEl.textContent = `${p}/7 วันผ่าน`;
  }
  tocChecklistBadge.textContent = `4 สัปดาห์: ${totalPassed28}/28 วัน`;
}

function loadWeekChecklist(week) {
  activeWeek = week;
  safeSet(STORAGE_WEEK_KEY, week);
  weekTabs.forEach((tab) => {
    const isAct = Number(tab.dataset.week) === week;
    tab.classList.toggle("active", isAct);
    tab.setAttribute("aria-selected", String(isAct));
  });
  checklistButtons.forEach((btn, idx) => {
    const saved = safeGet(weekCellKey(week, idx), "false");
    btn.setAttribute("aria-pressed", saved === "true" ? "true" : "false");
  });
  updateChecklistCounts();
}

function initChecklist() {
  checklistButtons = Array.from(document.querySelectorAll("#p11 table button"));
  checklistTotals = document.querySelectorAll("#p11 tfoot td");
  weekTabs = Array.from(document.querySelectorAll("#p11 .week-tab"));
  activeWeek = Number(safeGet(STORAGE_WEEK_KEY, "1")) || 1;
  if (activeWeek < 1 || activeWeek > 4) activeWeek = 1;

  weekTabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      e.stopPropagation();
      loadWeekChecklist(Number(tab.dataset.week));
    });
  });

  checklistButtons.forEach((btn, idx) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const nextVal = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", String(nextVal));
      safeSet(weekCellKey(activeWeek, idx), String(nextVal));
      updateChecklistCounts();
      scheduleCloudSync();
    });
  });

  loadWeekChecklist(activeWeek);
}

/* ---------------- Initialize Reader Runtime ---------------- */
function initReaderRuntime() {
  sheets = Array.from(stage.querySelectorAll(".sheet"));
  totalPages = sheets.length;
  buildNavigationUI();
  initChecklist();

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

  resetChecklistBtn.addEventListener("click", () => {
    checklistButtons.forEach((btn, idx) => {
      btn.setAttribute("aria-pressed", "false");
      safeSet(weekCellKey(activeWeek, idx), "false");
    });
    updateChecklistCounts();
    scheduleCloudSync();
    showToast(`รีเซ็ตเช็กลิสต์สัปดาห์ที่ ${activeWeek} เรียบร้อยแล้ว`);
  });

  let touchStartX = 0, touchStartY = 0, touchActive = false;
  stage.addEventListener("touchstart", (e) => {
    if (readMode !== "page" || e.touches.length !== 1) return;
    if (e.target.closest("button, a, input")) return;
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
    if (e.key === "Escape") { closeToc(); return; }
    if (tocDrawer.classList.contains("open") || !authGate.classList.contains("hidden")) return;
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

/* ---------------- Unlock Form Handler (Email + Access Code) ---------------- */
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
    if (!res || !res.ok) {
      throw new Error(res?.error || "อีเมลหรือรหัสปลดล็อกไม่ถูกต้องครับ");
    }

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

  // Pre-fill saved email/code from checkout or previous visit
  const preEmail = safeGet(STORAGE_SAVED_EMAIL, "");
  const preCode = safeGet(STORAGE_SAVED_CODE, "");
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
