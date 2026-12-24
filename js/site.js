/* ============================================================
   BAYTISLAB — Main Landing Page Interactions & Dynamic E-Book Store
   Reads PRODUCTS dynamically from ./data.js so EVERY new book added
   to data.js appears automatically with 1-Screen Supabase Checkout!
   ============================================================ */

import { BRAND, PRODUCTS } from "./data.js?v=11";

const IG_USERNAME = "baytislab";
const LINE_OA_ID = "@baytislab";

let supabasePromise = null;
async function getSupabase() {
  if (!supabasePromise) {
    supabasePromise = import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm").then(
      ({ createClient }) => createClient(BRAND.supabase.url, BRAND.supabase.publishableKey)
    );
  }
  return supabasePromise;
}

/* --- Toast Helper --- */
const toastEl = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
}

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

/* --- Copy + Open IG DM Helper --- */
async function copyAndOpenIg(msg, toastText = "คัดลอกข้อความแล้ว! กดวาง (Paste) ในแชท IG ได้เลย") {
  try {
    await navigator.clipboard.writeText(msg);
    showToast(toastText);
  } catch {
    showToast(`กำลังเปิดแชท IG @${IG_USERNAME}...`);
  }
  setTimeout(() => {
    window.open(`https://ig.me/m/${IG_USERNAME}`, "_blank", "noopener");
  }, 350);
}

/* --- Package & Service IG Inquiry Buttons --- */
document.querySelectorAll("[data-package-ig]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const pkgName = btn.getAttribute("data-package-ig");
    const msg = `สวัสดีครับ BAYTISLAB สนใจสอบถาม:\n${pkgName}\nรบกวนแนะนำขั้นตอนเริ่มต้นครับ`;
    copyAndOpenIg(msg, "คัดลอกข้อความสอบถามแล้ว! กดวาง (Paste) ในแชท IG ได้เลย");
  });
});

/* ============================================================
   Dynamic E-Book Shelf (Loads ALL Books from js/data.js!)
   ============================================================ */
const ebookGrid = document.getElementById("ebookGrid");
const ebookFilterBar = document.getElementById("ebookFilterBar");
let currentEbookFilter = "all";

function updateFilterCounts() {
  if (!ebookFilterBar) return;
  const liveCount = PRODUCTS.filter((p) => !p.comingSoon).length;
  const miniCount = PRODUCTS.filter((p) => p.category === "mini").length;
  const fullCount = PRODUCTS.filter((p) => p.category !== "mini").length;

  const labels = {
    all: `ทั้งหมด (${PRODUCTS.length})`,
    live: `พร้อมอ่านตอนนี้ (${liveCount})`,
    mini: `Pocket Guide (${miniCount})`,
    ebook: `Full E-Book & Program (${fullCount})`
  };

  ebookFilterBar.querySelectorAll("[data-ebook-filter]").forEach((btn) => {
    const key = btn.getAttribute("data-ebook-filter");
    if (labels[key]) btn.textContent = labels[key];
  });
}

function renderEbookGrid() {
  if (!ebookGrid) return;

  let list = [...PRODUCTS];
  if (currentEbookFilter === "live") {
    list = list.filter((p) => !p.comingSoon);
  } else if (currentEbookFilter === "mini") {
    list = list.filter((p) => p.category === "mini");
  } else if (currentEbookFilter === "ebook") {
    list = list.filter((p) => p.category !== "mini");
  }

  // Always show Live books first, Coming Soon after
  list.sort((a, b) => Number(Boolean(a.comingSoon)) - Number(Boolean(b.comingSoon)));

  ebookGrid.innerHTML = list
    .map((p) => {
      const isLive = !p.comingSoon;
      return `
        <article class="ebook-card ${isLive ? "live" : "soon"}">
          <div class="ebook-cover-wrap">
            <img src="${p.coverImage}" alt="${p.title}" loading="lazy" />
          </div>
          <div class="ebook-body">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <span class="ebook-status-pill ${isLive ? "live" : "soon"}">
                  ${isLive ? "พร้อมอ่านตอนนี้ ✓" : "COMING SOON"}
                </span>
                <span style="font-size:0.75rem;font-weight:700;color:var(--muted);">${p.format || ""}</span>
              </div>
              <h3 style="margin:0 0 6px;font-size:1.12rem;font-weight:800;line-height:1.3;">${p.title}</h3>
              <p style="margin:0;font-size:0.86rem;color:var(--muted);line-height:1.5;">${p.subtitle}</p>
            </div>

            <div>
              <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:10px;">
                <span class="num" style="font-size:1.35rem;font-weight:800;">฿${p.price}</span>
                ${p.originalPrice ? `<span class="num" style="font-size:0.86rem;color:var(--muted);text-decoration:line-through;">฿${p.originalPrice}</span>` : ""}
                <span style="font-size:0.75rem;color:var(--muted);">· ${p.pages}</span>
              </div>

              ${isLive ? `
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  <button type="button" class="btn btn-yellow btn-sm" data-buy-product="${p.id}">
                    สั่งซื้อ &amp; แนบสลิป (฿${p.price})
                  </button>
                  ${p.readerUrl ? `
                    <a href="${p.readerUrl}" class="btn btn-outline-dark btn-sm">เข้าอ่านสำหรับสมาชิก</a>
                  ` : ""}
                  <button type="button" class="btn btn-outline-dark btn-sm" data-sample-product="${p.id}">
                    อ่านตัวอย่าง
                  </button>
                </div>
              ` : `
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  <button type="button" class="btn btn-outline-dark btn-sm" data-waitlist-product="${p.id}">
                    แจ้งเตือนเมื่อเปิดขายทาง IG
                  </button>
                  <button type="button" class="btn btn-outline-dark btn-sm" data-sample-product="${p.id}">
                    ดูหัวข้อข้างใน
                  </button>
                </div>
              `}
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

ebookFilterBar?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-ebook-filter]");
  if (!btn) return;
  currentEbookFilter = btn.getAttribute("data-ebook-filter");
  ebookFilterBar.querySelectorAll(".ebook-filter-btn").forEach((b) => {
    b.classList.toggle("active", b === btn);
  });
  renderEbookGrid();
});

ebookGrid?.addEventListener("click", (e) => {
  const buyBtn = e.target.closest("[data-buy-product]");
  if (buyBtn) {
    const product = PRODUCTS.find((p) => p.id === buyBtn.getAttribute("data-buy-product"));
    if (product) openCheckoutModal(product);
    return;
  }

  const sampleBtn = e.target.closest("[data-sample-product]");
  if (sampleBtn) {
    const product = PRODUCTS.find((p) => p.id === sampleBtn.getAttribute("data-sample-product"));
    if (product) openSampleModal(product);
    return;
  }

  const waitBtn = e.target.closest("[data-waitlist-product]");
  if (waitBtn) {
    const product = PRODUCTS.find((p) => p.id === waitBtn.getAttribute("data-waitlist-product"));
    if (product) {
      const msg = `สวัสดีครับ BAYTISLAB อยากให้แจ้งเตือนเมื่อเล่ม "${product.title}" เปิดขายครับ`;
      copyAndOpenIg(msg, "คัดลอกข้อความจองสิทธิ์แล้ว! กดวางในแชท IG ได้เลย");
    }
  }
});

/* ============================================================
   Modal Helpers & 1-Screen Supabase Checkout (Supports ALL Live Books!)
   ============================================================ */
const modalBackdrop = document.getElementById("modalBackdrop");
const modalEyebrow = document.getElementById("modalEyebrow");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const modalCloseBtn = document.getElementById("modalCloseBtn");

function openModal(eyebrow, title, html) {
  modalEyebrow.textContent = eyebrow;
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modalBackdrop.classList.add("open");
  modalBackdrop.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modalBackdrop.classList.remove("open");
  modalBackdrop.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

modalCloseBtn?.addEventListener("click", closeModal);
modalBackdrop?.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalBackdrop?.classList.contains("open")) closeModal();
});

function openSampleModal(product) {
  const highlights = (product.highlights || [])
    .map((h) => `<li style="margin-bottom:6px;font-size:0.88rem;">✓ ${h}</li>`)
    .join("");
  const samples = (product.sampleChapters || [])
    .map(
      (ch) => `
      <div style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 14px;margin-top:10px;">
        <div style="font-weight:800;font-size:0.88rem;margin-bottom:4px;">${ch.title}</div>
        <div style="font-size:0.84rem;color:var(--muted);white-space:pre-line;">${ch.body}</div>
      </div>
    `
    )
    .join("");

  const html = `
    <div style="font-size:0.88rem;color:var(--muted);margin-bottom:10px;">${product.subtitle}</div>
    ${highlights ? `<ul style="list-style:none;padding:0;margin:0 0 12px;">${highlights}</ul>` : ""}
    <div style="font-weight:800;font-size:0.86rem;">ตัวอย่างเนื้อหาบางส่วน:</div>
    ${samples}
    <div style="margin-top:16px;display:flex;flex-direction:column;gap:8px;">
      ${!product.comingSoon ? `
        <button type="button" id="sampleBuyNowBtn" class="btn btn-yellow btn-block">
          สั่งซื้อ &amp; แนบสลิปทันที (฿${product.price})
        </button>
      ` : `
        <button type="button" id="sampleWaitBtn" class="btn btn-dark btn-block">
          ทัก IG (@${IG_USERNAME}) เพื่อแจ้งเตือนเมื่อเปิดขาย
        </button>
      `}
    </div>
  `;

  openModal("SAMPLE PREVIEW", product.title, html);

  document.getElementById("sampleBuyNowBtn")?.addEventListener("click", () => openCheckoutModal(product));
  document.getElementById("sampleWaitBtn")?.addEventListener("click", () => {
    copyAndOpenIg(`สวัสดีครับ BAYTISLAB อยากให้แจ้งเตือนเมื่อเล่ม "${product.title}" เปิดขายครับ`);
  });
}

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

function openCheckoutModal(product) {
  if (product.comingSoon) {
    openSampleModal(product);
    return;
  }

  const orderCode = `BL-${String(Date.now()).slice(-6)}`;
  const qrSrc = product.qrImage || BRAND.payment.qrImage;
  const bookSlug = product.bookSlug || product.id;

  const html = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 14px;background:var(--surface);border-radius:14px;border:1px solid var(--border);">
      <div>
        <div style="font-weight:800;font-size:0.95rem;">${product.title}</div>
        <div style="font-size:0.78rem;color:var(--muted);">${product.pages}</div>
      </div>
      <div class="num" style="font-size:1.4rem;font-weight:800;">฿${product.price}</div>
    </div>

    <div class="checkout-step-box">
      <div class="checkout-step-title">
        <span class="step-num-dot">1</span>
        <span>สแกนจ่าย ฿${product.price} ${product.qrFixedAmount ? "(ล็อกยอดเงินอัตโนมัติ)" : "(ระบุยอดตามราคา)"}</span>
      </div>
      <div class="qr-pay-box">
        <img src="${qrSrc}" alt="Thai QR Payment ฿${product.price}" />
        <a href="${qrSrc}" download="BAYTISLAB-QR-${bookSlug}-${product.price}.jpg" class="btn btn-outline-dark btn-sm">
          บันทึกรูป QR Code ลงมือถือ
        </a>
      </div>
    </div>

    <form id="quickOrderForm" class="checkout-step-box">
      <div class="checkout-step-title">
        <span class="step-num-dot">2</span>
        <span>กรอกอีเมล &amp; แนบสลิป (ไม่ต้องก๊อปข้อความส่งแชท)</span>
      </div>

      <div class="field" style="margin-bottom:10px;">
        <label for="orderEmailInput">อีเมลสำหรับเปิดสิทธิ์เข้าอ่าน (Gmail)</label>
        <input id="orderEmailInput" class="input" type="email" placeholder="yourname@gmail.com" autocomplete="email" required style="background:#FFFFFF;" />
      </div>

      <div class="field" style="margin-bottom:12px;">
        <label>แนบรูปสลิปโอนเงิน</label>
        <div class="slip-dropzone">
          <input id="slipFileInput" type="file" accept="image/*" required />
          <div id="slipDropLabel" style="font-size:0.86rem;font-weight:700;color:var(--ink);">
            แตะเพื่อเลือกรูปสลิปจากมือถือ
          </div>
          <div style="font-size:0.74rem;color:var(--muted);margin-top:2px;">รองรับ JPG / PNG / รูปแคปหน้าจอ</div>
          <img id="slipPreviewImg" class="slip-preview-img" alt="ตัวอย่างสลิป" />
        </div>
      </div>

      <div id="orderFormStatus" style="font-size:0.82rem;font-weight:700;color:var(--red);margin-bottom:8px;min-height:1.1em;"></div>

      <button id="submitOrderBtn" type="submit" class="btn btn-yellow btn-block">
        ยืนยันการโอน &amp; ขอเปิดสิทธิ์ทันที (฿${product.price})
      </button>
    </form>
  `;

  openModal(`QUICK CHECKOUT · ${orderCode}`, "สั่งซื้อใน 2 ขั้นตอนง่ายๆ", html);

  const slipInput = document.getElementById("slipFileInput");
  const slipPreview = document.getElementById("slipPreviewImg");
  const slipDropLabel = document.getElementById("slipDropLabel");
  const orderForm = document.getElementById("quickOrderForm");
  const statusEl = document.getElementById("orderFormStatus");
  const submitBtn = document.getElementById("submitOrderBtn");

  slipInput?.addEventListener("change", () => {
    const file = slipInput.files?.[0];
    if (!file) return;
    slipDropLabel.textContent = `เลือกสลิปแล้ว: ${file.name}`;
    const url = URL.createObjectURL(file);
    slipPreview.src = url;
    slipPreview.classList.add("show");
  });

  orderForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("orderEmailInput").value.trim().toLowerCase();
    const file = slipInput.files?.[0];
    if (!email || !email.includes("@")) {
      statusEl.textContent = "กรุณากรอกอีเมลให้ถูกต้องครับ";
      return;
    }
    if (!file) {
      statusEl.textContent = "กรุณาแนบรูปสลิปโอนเงินก่อนกดส่งครับ";
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "กำลังอัปโหลดสลิปและส่งข้อมูล...";
    statusEl.textContent = "";

    try {
      const sb = await getSupabase();
      const compressed = await compressSlipImage(file);
      const safeName = `${Date.now()}-${orderCode}.jpg`;
      const slipPath = `${bookSlug}/${safeName}`;

      const { error: uploadErr } = await sb.storage
        .from("payment-slips")
        .upload(slipPath, compressed, { contentType: "image/jpeg", upsert: false });

      if (uploadErr) throw new Error("อัปโหลดสลิปไม่สำเร็จ กรุณาลองใหม่หรือส่งทางแชท IG ครับ");

      const { error: insertErr } = await sb.from("orders").insert({
        order_code: orderCode,
        book_slug: bookSlug,
        book_title: product.title,
        amount: product.price,
        buyer_email: email,
        slip_path: slipPath,
        status: "pending"
      });

      if (insertErr) throw new Error("บันทึกออเดอร์ไม่สำเร็จ กรุณาลองใหม่อีกครั้งครับ");

      try {
        localStorage.setItem("baytislab_last_email", email);
        localStorage.setItem("baytislab_last_code", orderCode);
      } catch {}

      modalBody.innerHTML = `
        <div style="text-align:center;padding:12px 4px;">
          <div style="width:58px;height:58px;margin:0 auto 12px;border-radius:50%;background:var(--green-soft);color:var(--green);display:grid;place-items:center;font-size:1.7rem;font-weight:800;">✓</div>
          <h4 style="margin:0 0 8px;font-size:1.15rem;font-weight:800;">ได้รับสลิปและอีเมลเรียบร้อยแล้ว!</h4>
          <p style="margin:0 0 14px;font-size:0.88rem;color:var(--muted);">
            เจ้าของร้านกำลังตรวจสลิปและเปิดสิทธิ์เล่ม <strong>${product.title}</strong> ให้อีเมล<br/>
            <strong style="color:var(--ink);">${email}</strong>
          </p>
          <div style="background:var(--yellow-soft);border:1.5px solid var(--black);border-radius:14px;padding:12px;margin-bottom:14px;">
            <div style="font-size:0.78rem;color:var(--muted);">รหัสปลดล็อกของคุณ (ระบบจำไว้ให้แล้ว)</div>
            <div class="num" style="font-size:1.45rem;font-weight:800;letter-spacing:0.06em;">${orderCode}</div>
          </div>
          ${product.readerUrl ? `
            <a href="${product.readerUrl}" class="btn btn-yellow btn-block" style="margin-bottom:10px;">
              ไปหน้าเข้าอ่านหนังสือเลย →
            </a>
          ` : ""}
          <a href="https://ig.me/m/${IG_USERNAME}" target="_blank" rel="noopener" class="sub-line-link">
            ทักแจ้งแอดมินทาง IG (@${IG_USERNAME}) เพื่อให้ตรวจไวขึ้น
          </a>
        </div>
      `;
      showToast("ส่งสลิปเรียบร้อยแล้ว!");
    } catch (err) {
      statusEl.textContent = err.message || "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง";
      submitBtn.disabled = false;
      submitBtn.textContent = `ยืนยันการโอน & ขอเปิดสิทธิ์ทันที (฿${product.price})`;
    }
  });
}

function openCoffeeModal() {
  openModal(
    "SUPPORT BAYTISLAB",
    "สนับสนุนค่ากาแฟให้ทีมทำคอนเทนต์",
    `
      <div class="qr-pay-box">
        <img src="./assets/promptpay-qr.jpg" alt="BAYTISLAB Support QR" />
        <div style="font-size:0.86rem;color:var(--muted);text-align:center;">
          ขอบคุณทุกกำลังใจที่ช่วยสนับสนุนคอนเทนต์วิทยาศาสตร์การกีฬาฟรีบน @${IG_USERNAME} ครับ
        </div>
      </div>
    `
  );
}

/* --- Deep-link hash support (#store, #product/<id>, #coffee) --- */
function handleHash() {
  const hash = (window.location.hash || "").toLowerCase();
  if (hash.startsWith("#product/")) {
    const id = hash.slice("#product/".length);
    const product = PRODUCTS.find((p) => p.id.toLowerCase() === id);
    if (product) openCheckoutModal(product);
  } else if (hash === "#coffee") {
    openCoffeeModal();
  } else if (hash === "#store") {
    document.getElementById("ebooks")?.scrollIntoView({ behavior: "smooth" });
  }
}

updateFilterCounts();
renderEbookGrid();
handleHash();
window.addEventListener("hashchange", handleHash);
