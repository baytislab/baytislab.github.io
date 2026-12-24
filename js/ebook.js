/* ============================================================
   BAYTIS LAB (Flagship E-Book ฿390) — Direct Supabase Checkout & IG Support
   - Fixed-Amount ฿390.00 QR + Client-Side Slip Compression -> Supabase `payment-slips` & `orders`
   - Auto-saves buyer email & orderCode for 1-click unlock on ./ebooks/hybrid-4day/
   - Bulletproof IG Copy fallback for Instagram/LINE In-App Browsers
   ============================================================ */

const IG_PROFILE_URL = "https://www.instagram.com/baytislab/";
const IG_DM_URL = "https://ig.me/m/baytislab";
const ORDER_MESSAGE = "สวัสดีครับ สนใจสั่งซื้อ BAYTIS LAB (E-book) ราคา 390 บาท ครับ";

const SUPABASE_URL = "https://mxmydpcpljzoobtgkhuu.supabase.co";
const SUPABASE_KEY = "sb_publishable_bcQWCul4ML4yiRN_pXyqbQ_cYDdFYAj";

const BOOK_SLUG = "hybrid-4day";
const BOOK_TITLE = "BAYTIS LAB — HYBRID TRAINING & NUTRITION V2 (22 หน้า)";
const BOOK_PRICE = 390;
const READER_URL = "./ebooks/hybrid-4day/";

let supabasePromise = null;
async function getSupabase() {
  if (!supabasePromise) {
    supabasePromise = import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm").then(
      ({ createClient }) => createClient(SUPABASE_URL, SUPABASE_KEY)
    );
  }
  return supabasePromise;
}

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
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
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

/* --- Compress Slip Photo Client-Side for Fast Mobile Upload --- */
async function compressSlipImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = maxDim / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => resolve(blob || file), "image/jpeg", 0.82);
      };
      img.onerror = () => resolve(file);
      img.src = reader.result;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}

/* --- Direct 1-Screen Slip Checkout Form --- */
const slipInput = document.getElementById("hybridSlipInput");
const slipLabel = document.getElementById("hybridSlipLabel");
const slipPreview = document.getElementById("hybridSlipPreview");
const orderForm = document.getElementById("hybridOrderForm");
const orderStatus = document.getElementById("hybridOrderStatus");
const submitBtn = document.getElementById("hybridSubmitBtn");
const checkoutWrap = document.getElementById("hybridCheckoutWrap");

slipInput?.addEventListener("change", () => {
  const file = slipInput.files?.[0];
  if (!file) return;
  slipLabel.textContent = `เลือกสลิปแล้ว: ${file.name}`;
  slipPreview.src = URL.createObjectURL(file);
  slipPreview.classList.add("show");
});

orderForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("hybridEmailInput").value.trim().toLowerCase();
  const file = slipInput.files?.[0];
  if (!email || !email.includes("@")) {
    orderStatus.textContent = "กรุณากรอกอีเมลให้ถูกต้องครับ";
    return;
  }
  if (!file) {
    orderStatus.textContent = "กรุณาแนบรูปสลิปโอนเงินก่อนกดส่งครับ";
    return;
  }

  const orderCode = `BL-${String(Date.now()).slice(-6)}`;
  submitBtn.disabled = true;
  submitBtn.textContent = "กำลังอัปโหลดสลิปและส่งข้อมูล...";
  orderStatus.textContent = "";

  try {
    const sb = await getSupabase();
    const compressed = await compressSlipImage(file);
    const slipPath = `${BOOK_SLUG}/${Date.now()}-${orderCode}.jpg`;

    const { error: uploadErr } = await sb.storage
      .from("payment-slips")
      .upload(slipPath, compressed, { contentType: "image/jpeg", upsert: false });

    if (uploadErr) throw new Error("อัปโหลดสลิปไม่สำเร็จ กรุณาลองใหม่หรือส่งทางแชท IG ครับ");

    const { error: insertErr } = await sb.from("orders").insert({
      order_code: orderCode,
      book_slug: BOOK_SLUG,
      book_title: BOOK_TITLE,
      amount: BOOK_PRICE,
      buyer_email: email,
      slip_path: slipPath,
      status: "pending"
    });

    if (insertErr) throw new Error("บันทึกออเดอร์ไม่สำเร็จ กรุณาลองใหม่อีกครั้งครับ");

    try {
      localStorage.setItem("baytislab_last_email", email);
      localStorage.setItem("baytislab_last_code", orderCode);
      localStorage.setItem("baytislab_hybrid4day_buyer_email", email);
      localStorage.setItem("baytislab_hybrid4day_access_code", orderCode);
    } catch {}

    checkoutWrap.innerHTML = `
      <div style="text-align:center;padding:18px 12px;background:var(--surface);border:1.5px solid var(--border);border-radius:18px;">
        <div style="width:58px;height:58px;margin:0 auto 12px;border-radius:50%;background:var(--green-soft);color:var(--green);display:grid;place-items:center;font-size:1.7rem;font-weight:800;">✓</div>
        <h4 style="margin:0 0 8px;font-size:1.15rem;font-weight:800;">ได้รับสลิปและอีเมลเรียบร้อยแล้ว!</h4>
        <p style="margin:0 0 14px;font-size:0.88rem;color:var(--muted);">
          เจ้าของร้านกำลังตรวจสลิปและเปิดสิทธิ์เข้าอ่าน <strong>${BOOK_TITLE}</strong> ให้อีเมล<br/>
          <strong style="color:var(--ink);">${email}</strong>
        </p>
        <div style="background:var(--yellow-soft);border:1.5px solid var(--black);border-radius:14px;padding:12px;margin-bottom:14px;">
          <div style="font-size:0.78rem;color:var(--muted);">รหัสปลดล็อกของคุณ (ระบบจำไว้ให้แล้ว)</div>
          <div class="num" style="font-size:1.5rem;font-weight:800;letter-spacing:0.06em;">${orderCode}</div>
        </div>
        <a href="${READER_URL}" class="btn btn-yellow btn-lg btn-block" style="margin-bottom:10px;">
          ไปหน้าเข้าอ่านหนังสือเลย →
        </a>
        <a href="${IG_DM_URL}" target="_blank" rel="noopener" class="sub-line-link">
          ทักแจ้งแอดมินทาง IG (@baytislab) เพื่อให้ตรวจไวขึ้น
        </a>
      </div>
    `;
    showToast("ส่งสลิปเรียบร้อยแล้ว! รอแอดมินอนุมัติสักครู่ครับ");
  } catch (err) {
    orderStatus.textContent = err.message || "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง";
    submitBtn.disabled = false;
    submitBtn.textContent = `ยืนยันการโอน & ขอเปิดสิทธิ์เข้าอ่าน (฿${BOOK_PRICE})`;
  }
});

/* --- Secondary IG & Manual Copy Support --- */
document.getElementById("orderIgBtn")?.addEventListener("click", async () => {
  const copied = await copyTextReliable(ORDER_MESSAGE);
  if (copied) {
    showToast("คัดลอกข้อความสั่งซื้อแล้ว! กดวาง (Paste) ในแชท IG @baytislab ได้เลย");
  } else {
    showToast("กำลังเปิด Instagram @baytislab...");
  }
  setTimeout(() => {
    const opened = window.open(IG_PROFILE_URL, "_blank", "noopener");
    if (!opened) window.location.href = IG_PROFILE_URL;
  }, 450);
});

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
