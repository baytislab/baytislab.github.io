/* ============================================================
   BAYTIS LAB (E-book) — Conversion Page Interactions
   Supports Clipboard API + In-App Browser (IG/LINE) Fallback
   ============================================================ */

const IG_PROFILE_URL = "https://www.instagram.com/baytislab/";
const ORDER_MESSAGE = "สวัสดีครับ สนใจสั่งซื้อ BAYTIS LAB (E-book) ราคา 390 บาท ครับ";

/* --- Toast Notification --- */
const toastEl = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3500);
}

/* --- Bulletproof Copy Helper (Clipboard API + IG In-App Browser Fallback) --- */
async function copyTextReliable(text) {
  // 1. Modern Clipboard API
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  // 2. Fallback textarea + execCommand (works reliably inside IG/LINE/iOS In-App WebViews)
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);

    const isIOS = /ipad|iphone/i.test(navigator.userAgent);
    if (isIOS) {
      const range = document.createRange();
      range.selectNodeContents(ta);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      ta.setSelectionRange(0, text.length);
    } else {
      ta.select();
    }

    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/* --- Primary Conversion Action: Copy Message -> Toast -> Open IG --- */
async function handleOrderViaInstagram() {
  const copied = await copyTextReliable(ORDER_MESSAGE);
  if (copied) {
    showToast("คัดลอกข้อความสั่งซื้อแล้ว! กดวาง (Paste) ในแชท IG @baytislab ได้เลย");
  } else {
    showToast("กำลังเปิด Instagram @baytislab (สามารถคัดลอกข้อความด้านบนได้เลยครับ)");
  }

  setTimeout(() => {
    const opened = window.open(IG_PROFILE_URL, "_blank", "noopener");
    // In-App browsers sometimes block window.open after async; fallback to same-tab redirect
    if (!opened) {
      window.location.href = IG_PROFILE_URL;
    }
  }, 450);
}

document.getElementById("orderIgBtn")?.addEventListener("click", handleOrderViaInstagram);
document.getElementById("stickyOrderBtn")?.addEventListener("click", handleOrderViaInstagram);

/* --- Separate Manual Copy Button --- */
document.getElementById("copyOnlyBtn")?.addEventListener("click", async () => {
  const copied = await copyTextReliable(ORDER_MESSAGE);
  if (copied) {
    showToast("คัดลอกข้อความเรียบร้อยแล้ว! นำไปวางส่งในแชท IG หรือ LINE ได้เลย");
  } else {
    prompt("คัดลอกข้อความนี้ส่งทางแชทได้เลยครับ:", ORDER_MESSAGE);
  }
});

/* --- Mobile Navbar Toggle --- */
const menuToggleBtn = document.getElementById("menuToggleBtn");
const mobileMenu = document.getElementById("mobileMenu");
if (menuToggleBtn && mobileMenu) {
  menuToggleBtn.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("open");
    menuToggleBtn.setAttribute("aria-expanded", String(isOpen));
  });
  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
      menuToggleBtn.setAttribute("aria-expanded", "false");
    });
  });
}

/* --- Footer Year --- */
const yearEl = document.getElementById("yearNow");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
