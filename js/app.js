import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import {
  BRAND,
  TRAIN_SERVICES,
  RECOVER_SERVICE,
  PRODUCTS,
  ARTICLES
} from "./data.js?v=8";

const supabase = BRAND.supabase?.url
  ? createClient(BRAND.supabase.url, BRAND.supabase.publishableKey)
  : null;

/* ============================================================
   State
   ============================================================ */
const state = {
  view: "home",
  storeFilter: "all",
  selectedFocusAreas: [RECOVER_SERVICE.focusAreas[0]],
  readerProductId: null,
  readerChapterIdx: 0,
  lastCalc: null
};

/* ============================================================
   Helpers
   ============================================================ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

let toastTimer = null;
function showToast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

async function copyText(text, successMsg = "คัดลอกแล้ว!") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast(successMsg);
  }
}

function formatBaht(n) {
  return `฿${Number(n).toLocaleString("th-TH")}`;
}

function getShareUrl(hash) {
  const base = window.location.href.split("#")[0];
  return `${base}${hash}`;
}

/* ============================================================
   Navigation & Deep Link Routing
   ============================================================ */
function setView(viewName, opts = {}) {
  const valid = ["home", "train", "recover", "store", "lab"];
  const target = valid.includes(viewName) ? viewName : "home";
  state.view = target;

  $$(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${target}`));
  $$("[data-nav]").forEach((btn) => {
    if (btn.classList.contains("nav-pill") || btn.classList.contains("bnav-item")) {
      btn.classList.toggle("active", btn.dataset.nav === target);
    }
  });

  if (opts.filter && target === "store") {
    setStoreFilter(opts.filter);
  }

  if (!opts.skipHash) {
    const newHash = target === "store" && state.storeFilter === "mini" ? "#mini" : `#${target}`;
    if (window.location.hash !== newHash) {
      history.replaceState(null, "", newHash);
    }
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleHashRoute() {
  const raw = window.location.hash.replace(/^#/, "").trim();
  if (!raw) {
    setView("home", { skipHash: true });
    return;
  }

  if (raw === "mini" || raw === "pocket" || raw === "ig") {
    setView("store", { filter: "mini", skipHash: true });
    return;
  }

  if (raw === "coffee" || raw === "support") {
    setView("home", { skipHash: true });
    openCoffeeModal();
    return;
  }

  if (raw.startsWith("product/")) {
    const id = raw.slice("product/".length);
    const product = PRODUCTS.find((p) => p.id === id);
    setView("store", { filter: product ? product.category : "all", skipHash: true });
    if (product) openCheckoutModal(product);
    return;
  }

  if (raw.startsWith("preview/")) {
    const id = raw.slice("preview/".length);
    const product = PRODUCTS.find((p) => p.id === id);
    setView("store", { skipHash: true });
    if (product) openReaderModal(product);
    return;
  }

  setView(raw, { skipHash: true });
}

/* ============================================================
   Modal Controller
   ============================================================ */
function openModal({ eyebrow, title, html }) {
  $("#modalEyebrow").textContent = eyebrow || "BAYTIS LAB";
  $("#modalTitle").textContent = title || "";
  $("#modalBody").innerHTML = html;
  const backdrop = $("#modalBackdrop");
  backdrop.classList.add("open");
  backdrop.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  const backdrop = $("#modalBackdrop");
  backdrop.classList.remove("open");
  backdrop.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

/* ============================================================
   Render: Product Card (E-Books, IG Mini E-Books, Programs)
   ============================================================ */
function createProductCardHTML(p) {
  const isMini = p.category === "mini";
  const savePct = p.originalPrice > p.price
    ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
    : 0;

  return `
    <article class="product-card" data-product-id="${p.id}">
      <div class="book-cover-stage">
        <span class="product-badge ${isMini ? "mini" : ""}">${p.badge}</span>
        <button class="product-share-btn" data-share-product="${p.id}" title="คัดลอกลิงก์แชร์หน้า IG" aria-label="คัดลอกลิงก์ ${p.title}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
        </button>

        ${p.coverImage ? `
          <div class="book-cover-img-wrap ${isMini ? "mini-ratio" : ""}">
            <img src="${p.coverImage}" alt="${p.title}" loading="lazy" />
          </div>
        ` : `
          <div class="book-mockup ${isMini ? "mini-ratio" : ""}" style="background: linear-gradient(155deg, ${p.accent} 0%, #0B1F3A 100%);">
            <div class="book-cover-top">
              <span>${p.coverTag}</span>
              <span>B</span>
            </div>
            <div class="book-cover-center">
              <div class="book-cover-line1">${p.coverLine1}</div>
              <div class="book-cover-line2">${p.coverLine2}</div>
            </div>
            <div class="book-cover-foot">BAYTIS LAB</div>
          </div>
        `}
      </div>

      <div class="product-body">
        <div class="product-meta">${p.pages} · ${p.format}</div>
        <h3 class="product-title">${p.title}</h3>
        <p class="product-subtitle">${p.subtitle}</p>

        <div class="product-price-row">
          <span class="price-now">${p.comingSoon ? "เร็วๆ นี้" : formatBaht(p.price)}</span>
          ${!p.comingSoon && p.originalPrice > p.price ? `<span class="price-old">${formatBaht(p.originalPrice)}</span>` : ""}
          ${!p.comingSoon && savePct > 0 ? `<span class="tag" style="color:var(--accent);background:var(--accent-soft);">ประหยัด ${savePct}%</span>` : ""}
          ${p.comingSoon ? `<span class="tag">คาดราคา ${formatBaht(p.price)}</span>` : ""}
        </div>

        <div class="product-actions">
          <button class="btn btn-outline btn-sm" data-preview-product="${p.id}">อ่านตัวอย่าง</button>
          ${p.comingSoon
            ? `<button class="btn btn-primary btn-sm" data-waitlist-product="${p.id}">แจ้งเตือนเมื่อออก</button>`
            : `<button class="btn btn-accent btn-sm" data-buy-product="${p.id}">สั่งซื้อ</button>`
          }
        </div>
        ${p.readerUrl && !p.comingSoon ? `
          <a href="${p.readerUrl}" class="btn btn-ghost btn-sm btn-block" style="margin-top:4px;font-size:0.78rem;color:var(--accent);">
            เคยซื้อแล้ว? เข้าสู่ระบบอ่านเล่มนี้ →
          </a>
        ` : ""}
      </div>
    </article>
  `;
}

function renderStoreProducts() {
  const list = state.storeFilter === "all"
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.category === state.storeFilter);

  $("#storeProductGrid").innerHTML = list.map(createProductCardHTML).join("");
}

function renderHomeFeatured() {
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 3);
  $("#homeFeaturedProducts").innerHTML = featured.map(createProductCardHTML).join("");
}

function setStoreFilter(filter) {
  state.storeFilter = filter;
  $$("#storeFilterPills .filter-pill").forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.filter === filter);
  });
  renderStoreProducts();
}

/* ============================================================
   Render: Train Services
   ============================================================ */
function renderTrainServices() {
  $("#trainServicesGrid").innerHTML = TRAIN_SERVICES.map((s) => `
    <article class="service-card">
      <div>
        <div class="service-num">${s.number} · PERSONAL TRAINING</div>
        <h2 class="service-en">${s.enTitle}</h2>
        <p class="service-th">${s.thTitle}</p>
      </div>

      <p class="service-summary">${s.summary}</p>

      <div class="tag-row">
        ${s.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
      </div>

      <ul class="check-list">
        ${s.benefits.map((b) => `
          <li>
            <span class="check-dot" aria-hidden="true">✓</span>
            <span>${b}</span>
          </li>
        `).join("")}
      </ul>

      <div class="ideal-box">
        <strong>เหมาะสำหรับ:</strong> ${s.idealFor}
      </div>

      <button class="btn btn-primary btn-block" data-open-booking="train" data-service-name="${s.enTitle}">
        สอบถาม / จองโปรแกรมนี้
      </button>
    </article>
  `).join("");
}

/* ============================================================
   Render: Recover Section
   ============================================================ */
function renderRecoverSection() {
  $("#recoverIntro").textContent = RECOVER_SERVICE.intro;
  $("#recoverMobileNote").textContent = RECOVER_SERVICE.mobileNote;
  $("#recoverDisclaimer").textContent = RECOVER_SERVICE.disclaimer;

  $("#recoverBenefitsGrid").innerHTML = RECOVER_SERVICE.benefits.map((b) => `
    <div class="benefit-card">
      <div class="service-num">${b.number} · RECOVERY</div>
      <h3>${b.title}</h3>
      <p>${b.desc}</p>
    </div>
  `).join("");

  $("#recoverDeliverables").innerHTML = RECOVER_SERVICE.deliverables.map((d) => `
    <li>
      <span class="check-dot" aria-hidden="true">✓</span>
      <span>${d}</span>
    </li>
  `).join("");

  $("#recoverAudienceGrid").innerHTML = RECOVER_SERVICE.audiences.map((a) => `
    <div class="audience-card">
      <div class="audience-en">${a.en}</div>
      <div class="audience-th">${a.th}</div>
      <p class="audience-desc">${a.desc}</p>
    </div>
  `).join("");

  renderFocusChips();
}

function renderFocusChips() {
  $("#focusAreaChips").innerHTML = RECOVER_SERVICE.focusAreas.map((area) => {
    const selected = state.selectedFocusAreas.includes(area);
    return `<button type="button" class="choice-chip ${selected ? "selected" : ""}" data-focus-area="${area}">${area}</button>`;
  }).join("");
}

/* ============================================================
   Render: Articles
   ============================================================ */
function renderArticles() {
  $("#articlesGrid").innerHTML = ARTICLES.map((a) => `
    <button class="article-card" data-open-article="${a.id}">
      <div style="display:flex;justify-content:space-between;align-items:center;width:100%;">
        <span class="tag" style="color:var(--accent);background:var(--accent-soft);">${a.tag}</span>
        <span style="font-size:0.74rem;color:var(--muted);">อ่าน ${a.readTime}</span>
      </div>
      <h3>${a.title}</h3>
      <p>${a.excerpt}</p>
      <span style="font-size:0.82rem;font-weight:700;color:var(--accent);margin-top:auto;">อ่านบทความ →</span>
    </button>
  `).join("");
}

/* ============================================================
   Interactive Modal 1: E-Book Sample Reader
   ============================================================ */
function openReaderModal(product, chapterIdx = 0) {
  state.readerProductId = product.id;
  state.readerChapterIdx = chapterIdx;
  const chapters = product.sampleChapters || [];
  const ch = chapters[chapterIdx] || { title: "ตัวอย่างเนื้อหา", body: product.subtitle };

  const html = `
    <div class="reader-nav">
      <span class="tag">${product.pages}</span>
      <span style="font-size:0.8rem;color:var(--muted);font-weight:600;">
        ตัวอย่างหน้าที่ ${chapterIdx + 1} / ${chapters.length}
      </span>
    </div>

    <div class="reader-page">
      <h4>${ch.title}</h4>
      <p>${ch.body}</p>
    </div>

    ${chapters.length > 1 ? `
      <div style="display:flex;justify-content:space-between;gap:10px;margin-bottom:18px;">
        <button class="btn btn-outline btn-sm" id="readerPrevBtn" ${chapterIdx === 0 ? "disabled style='opacity:0.45;pointer-events:none;'" : ""}>← หน้าก่อนหน้า</button>
        <button class="btn btn-outline btn-sm" id="readerNextBtn" ${chapterIdx >= chapters.length - 1 ? "disabled style='opacity:0.45;pointer-events:none;'" : ""}>หน้าถัดไป →</button>
      </div>
    ` : ""}

    <div class="summary-box">
      <div style="font-weight:700;margin-bottom:8px;">สิ่งที่คุณจะได้ในฉบับเต็ม:</div>
      <ul class="check-list">
        ${product.highlights.map((h) => `<li><span class="check-dot">✓</span><span>${h}</span></li>`).join("")}
      </ul>
    </div>

    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;">
      <div>
        <div style="font-size:0.74rem;color:var(--muted);font-weight:600;">${product.comingSoon ? "สถานะ" : "ราคาพิเศษ"}</div>
        <div style="font-size:1.35rem;font-weight:800;">${product.comingSoon ? "เร็วๆ นี้" : formatBaht(product.price)}</div>
      </div>
      ${product.comingSoon
        ? `<button class="btn btn-primary" id="readerWaitlistBtn">ลงชื่อแจ้งเตือนเมื่อออก</button>`
        : `<button class="btn btn-accent" id="readerBuyNowBtn">สั่งซื้อเล่มนี้ทันที</button>`
      }
    </div>
  `;

  openModal({
    eyebrow: `SAMPLE PREVIEW · ${product.badge}`,
    title: product.title,
    html
  });

  $("#readerPrevBtn")?.addEventListener("click", () => openReaderModal(product, chapterIdx - 1));
  $("#readerNextBtn")?.addEventListener("click", () => openReaderModal(product, chapterIdx + 1));
  $("#readerBuyNowBtn")?.addEventListener("click", () => openCheckoutModal(product));
  $("#readerWaitlistBtn")?.addEventListener("click", () => openWaitlistModal(product));
}

function openWaitlistModal(product) {
  const msg = [
    "สวัสดีครับ BAYTIS LAB",
    `สนใจหนังสือ "${product.title}" (Coming Soon)`,
    "หากเปิดตัวพร้อมขายแล้ว รบกวนทักแจ้งด้วยนะครับ"
  ].join("\n");

  openModal({
    eyebrow: "COMING SOON · EARLY ACCESS",
    title: "แจ้งเตือนเมื่อหนังสือเปิดตัว",
    html: `
      <div class="summary-box">
        <div style="font-weight:800;">${product.title}</div>
        <div style="font-size:0.84rem;color:var(--muted);margin-top:4px;">เล่มนี้กำลังอยู่ระหว่างจัดทำเนื้อหาและภาพประกอบอย่างละเอียดเพื่อให้ได้คุณภาพที่ดีที่สุดครับ</div>
      </div>
      <div class="order-preview">${msg}</div>
      <button class="btn btn-accent btn-block" id="waitlistIgBtn">คัดลอกข้อความ &amp; ทักจองสิทธิ์ทางแชท IG</button>
    `
  });

  $("#waitlistIgBtn")?.addEventListener("click", async () => {
    await copyText(msg, "คัดลอกข้อความแล้ว! กำลังเปิดแชท IG");
    window.open(BRAND.links.instagramDm, "_blank", "noopener");
  });
}

/* ============================================================
   Helper: Resize/Compress Slip Photo Client-Side (Fast Mobile Upload)
   ============================================================ */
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
        canvas.toBlob(
          (blob) => resolve(blob || file),
          "image/jpeg",
          0.82
        );
      };
      img.onerror = () => resolve(file);
      img.src = reader.result;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}

/* ============================================================
   Interactive Modal 2: 1-Screen Frictionless Checkout (Auto-Amount QR + Email + Slip)
   ============================================================ */
function openCheckoutModal(product) {
  const orderCode = `BL-${String(Date.now()).slice(-6)}`;
  const qrSrc = product.qrImage || BRAND.payment.qrImage;
  const bookSlug = product.bookSlug || product.id;

  const html = `
    <div class="summary-box" style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:0;">
      <div>
        <div style="font-weight:800;font-size:0.96rem;">${product.title}</div>
        <div style="font-size:0.78rem;color:var(--muted);">${product.pages}</div>
      </div>
      <div style="font-size:1.35rem;font-weight:800;color:var(--accent);">${formatBaht(product.price)}</div>
    </div>

    ${product.checkoutUrl ? `
      <a href="${product.checkoutUrl}" target="_blank" rel="noopener" class="btn btn-accent btn-block">
        ชำระเงินและเข้าอ่านทันที →
      </a>
    ` : `
      <!-- Step 1: Scan Fixed-Amount QR -->
      <div class="checkout-step-box" style="margin-top:10px;">
        <div class="checkout-step-title">
          <span class="step-num-dot">1</span>
          <span>สแกนจ่าย ${formatBaht(product.price)} ${product.qrFixedAmount ? "(ล็อกยอดเงินอัตโนมัติ)" : "(ระบุยอดตามราคา)"}</span>
        </div>
        <div class="qr-pay-box" style="margin:0;padding:12px;background:#FFFFFF;">
          <div class="qr-frame" style="max-width:210px;padding:6px;">
            <img src="${qrSrc}" alt="Thai QR Payment ${formatBaht(product.price)}" />
          </div>
          <a href="${qrSrc}" download="BAYTISLAB-QR-${product.price}.jpg" class="btn btn-outline btn-sm">
            บันทึกรูป QR Code ลงมือถือ
          </a>
        </div>
      </div>

      <!-- Step 2: Enter Email + Attach Slip + 1-Tap Submit -->
      <form id="quickOrderForm" class="checkout-step-box">
        <div class="checkout-step-title">
          <span class="step-num-dot">2</span>
          <span>กรอกอีเมล &amp; แนบสลิป (ไม่ต้องก๊อปข้อความส่งแชท!)</span>
        </div>

        <div class="field" style="margin-bottom:10px;">
          <label for="orderEmailInput">อีเมลสำหรับเปิดสิทธิ์เข้าอ่าน (Gmail)</label>
          <input id="orderEmailInput" class="input" type="email" placeholder="yourname@gmail.com" autocomplete="email" required style="background:#FFFFFF;" />
        </div>

        <div class="field" style="margin-bottom:12px;">
          <label>แนบรูปสลิปโอนเงิน</label>
          <div class="slip-dropzone" id="slipDropzone">
            <input id="slipFileInput" type="file" accept="image/*" required />
            <div id="slipDropLabel" style="font-size:0.84rem;font-weight:700;color:var(--accent);">
              📷 แตะเพื่อเลือกรูปสลิปจากมือถือ
            </div>
            <div style="font-size:0.74rem;color:var(--muted);margin-top:2px;">รองรับ JPG / PNG / รูปแคปหน้าจอ</div>
            <img id="slipPreviewImg" class="slip-preview-img" alt="ตัวอย่างสลิป" />
          </div>
        </div>

        <div id="orderFormStatus" style="font-size:0.82rem;font-weight:600;color:#DC2626;margin-bottom:8px;min-height:1.1em;"></div>

        <button id="submitOrderBtn" type="submit" class="btn btn-accent btn-block">
          ยืนยันการโอน &amp; ขอเปิดสิทธิ์ทันที (${formatBaht(product.price)})
        </button>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap;">
          ${product.readerUrl ? `
            <a href="${product.readerUrl}" style="font-size:0.78rem;font-weight:700;color:var(--accent);">
              เคยซื้อแล้ว? เข้าอ่านเลย →
            </a>
          ` : `<span></span>`}
          <a href="${BRAND.links.instagramDm}" target="_blank" rel="noopener" style="font-size:0.76rem;color:var(--muted);">
            ติดปัญหา? ทัก IG @baytislab
          </a>
        </div>
      </form>
    `}
  `;

  openModal({
    eyebrow: `QUICK CHECKOUT · ${orderCode}`,
    title: "สั่งซื้อใน 2 ขั้นตอนง่ายๆ",
    html
  });

  const slipInput = $("#slipFileInput");
  const slipPreview = $("#slipPreviewImg");
  const slipLabel = $("#slipDropLabel");
  const form = $("#quickOrderForm");
  const statusEl = $("#orderFormStatus");
  const submitBtn = $("#submitOrderBtn");

  slipInput?.addEventListener("change", () => {
    const file = slipInput.files?.[0];
    if (!file) return;
    slipLabel.textContent = `✓ เลือกรูปแล้ว: ${file.name.slice(0, 26)}`;
    const url = URL.createObjectURL(file);
    slipPreview.src = url;
    slipPreview.style.display = "block";
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("#orderEmailInput").value.trim().toLowerCase();
    const file = slipInput.files?.[0];
    if (!email || !file) {
      statusEl.textContent = "กรุณากรอกอีเมลและแนบรูปสลิปก่อนกดส่งครับ";
      return;
    }

    if (!supabase) {
      statusEl.textContent = "ระบบหลังบ้านยังไม่พร้อมใช้งาน กรุณาทักแชท IG @baytislab ครับ";
      return;
    }

    statusEl.textContent = "";
    submitBtn.disabled = true;
    submitBtn.textContent = "กำลังส่งสลิปและแจ้งเปิดสิทธิ์...";

    try {
      const compressed = await compressSlipImage(file);
      const slipPath = `${bookSlug}/${orderCode}-${Date.now()}.jpg`;

      const { error: upErr } = await supabase.storage
        .from("payment-slips")
        .upload(slipPath, compressed, { contentType: "image/jpeg", upsert: false });

      if (upErr) throw new Error(`อัปโหลดสลิปไม่สำเร็จ: ${upErr.message}`);

      const { error: insErr } = await supabase.from("orders").insert({
        order_code: orderCode,
        book_slug: bookSlug,
        book_title: product.title,
        amount: product.price,
        buyer_email: email,
        slip_path: slipPath,
        status: "pending"
      });

      if (insErr) throw new Error(`บันทึกคำสั่งซื้อไม่สำเร็จ: ${insErr.message}`);

      // Pre-save buyer email & order code locally so Member Reader auto-fills it on this phone!
      try {
        localStorage.setItem(`baytislab_${bookSlug}_buyer_email`, email);
        localStorage.setItem(`baytislab_${bookSlug}_access_code`, orderCode);
      } catch {}

      // Show clean Success Screen
      $("#modalEyebrow").textContent = `ORDER RECEIVED · ${orderCode}`;
      $("#modalTitle").textContent = "ส่งสลิปเรียบร้อยแล้ว!";
      $("#modalBody").innerHTML = `
        <div class="checkout-success-box">
          <div class="success-check-circle">✓</div>
          <div style="font-size:1.05rem;font-weight:800;color:var(--ink);">ได้รับหลักฐานการโอนของคุณแล้วครับ</div>
          <div class="summary-box" style="width:100%;text-align:left;margin:4px 0;">
            <div><strong>หนังสือ:</strong> ${product.title}</div>
            <div><strong>ยอดโอน:</strong> ${formatBaht(product.price)}</div>
            <div><strong>อีเมล:</strong> ${email}</div>
            <div><strong>รหัสปลดล็อกของคุณ:</strong> <span style="color:var(--accent);font-weight:800;font-size:1.05rem;">${orderCode}</span></div>
          </div>
          <p style="margin:0;font-size:0.86rem;color:var(--ink-2);">
            ระบบบันทึกรหัสปลดล็อกไว้ในเครื่องนี้ให้แล้ว! เมื่อทาง BAYTIS LAB กดอนุมัติสลิป (ปกติ 5–15 นาที) กดปุ่มด้านล่างเพื่อเข้าอ่านได้เลย <strong>ไม่ต้องรอรหัสทางอีเมล</strong>
          </p>
          ${product.readerUrl ? `
            <a href="${product.readerUrl}" class="btn btn-accent btn-block">
              ไปหน้าเข้าอ่านหนังสือ (Member Reader) →
            </a>
          ` : ""}
          <a href="${BRAND.links.instagramDm}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">
            ต้องการเปิดสิทธิ์ด่วน? ทักแจ้งรหัส ${orderCode} ทางแชท IG
          </a>
        </div>
      `;
      showToast("ส่งสลิปเรียบร้อยแล้ว!");
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = `ยืนยันการโอน & ขอเปิดสิทธิ์ทันที (${formatBaht(product.price)})`;
      statusEl.textContent = err.message || "เกิดข้อผิดพลาด กรุณาลองใหม่หรือส่งทางแชท IG ครับ";
    }
  });
}

/* ============================================================
   Interactive Modal 3: Service Booking Composer (Train / Recover)
   ============================================================ */
function openBookingModal(type = "train", preselectedService = "") {
  const isRecover = type === "recover";

  const html = `
    <form id="bookingForm" style="display:flex;flex-direction:column;gap:12px;">
      <div class="field">
        <label for="bkType">บริการที่สนใจ</label>
        <select id="bkType" class="select">
          <option value="Personal Training — Strength & Body Composition" ${preselectedService.includes("Strength") ? "selected" : ""}>Personal Training · เวทเทรนนิ่ง ลดไขมัน/เพิ่มกล้ามเนื้อ</option>
          <option value="Personal Training — Running & Cardio" ${preselectedService.includes("Running") ? "selected" : ""}>Personal Training · เริ่มต้นวิ่งและคาร์ดิโอ</option>
          <option value="Exercise & Wellness Consultation" ${preselectedService.includes("Consultation") ? "selected" : ""}>Exercise Consultation · ปรึกษาและจัดตารางฝึก</option>
          <option value="Mobile Sports Massage & Recovery" ${isRecover ? "selected" : ""}>Mobile Sports Massage · นวดฟื้นฟูถึงที่พัก</option>
        </select>
      </div>

      <div class="field">
        <label for="bkGoal">${isRecover ? "จุดที่รู้สึกตึงล้า / ต้องการเน้น" : "เป้าหมายหลักของคุณ"}</label>
        <input id="bkGoal" class="input" type="text"
          value="${isRecover ? state.selectedFocusAreas.join(", ") : ""}"
          placeholder="${isRecover ? "เช่น คอ บ่า ไหล่, น่องตึงหลังวิ่ง" : "เช่น ลดไขมัน 5 กก., เริ่มต้นเข้ายิม, วิ่ง 10K"}" />
      </div>

      <div class="form-grid">
        <div class="field">
          <label for="bkSchedule">วัน / ช่วงเวลาที่สะดวก</label>
          <input id="bkSchedule" class="input" type="text" placeholder="เช่น จันทร์-พุธ ช่วงเย็น" />
        </div>
        <div class="field">
          <label for="bkLocation">โซน / พื้นที่สะดวก</label>
          <input id="bkLocation" class="input" type="text" placeholder="เช่น ออนไลน์ หรือ โซนที่พัก" />
        </div>
      </div>

      <div class="field">
        <label for="bkNote">ข้อมูลเพิ่มเติม (อาการบาดเจ็บ/ประสบการณ์เดิม)</label>
        <textarea id="bkNote" class="textarea" rows="2" placeholder="ระบุเพิ่มเติมได้ (ถ้ามี)"></textarea>
      </div>

      <div style="font-size:0.8rem;font-weight:700;color:var(--muted);">ข้อความนัดหมาย (ระบบจะคัดลอกให้อัตโนมัติ แค่กดวางส่งในแชทได้เลย):</div>
      <div id="bkPreview" class="order-preview"></div>

      <button type="submit" class="btn btn-accent btn-block">คัดลอกข้อความ &amp; ทักแชท IG (@baytislab)</button>
      <button type="button" id="bkLineBtn" class="btn btn-outline btn-block btn-sm">หรือส่งนัดหมายทาง LINE OA (สำหรับดูแลเทรนต่อเนื่อง)</button>
    </form>
  `;

  openModal({
    eyebrow: isRecover ? "BOOK RECOVERY SESSION" : "BOOK PERSONAL TRAINING",
    title: isRecover ? "นัดหมาย Mobile Sports Massage" : "สอบถามและนัดหมายการฝึก",
    html
  });

  const buildMsg = () => {
    const srv = $("#bkType").value;
    const goal = $("#bkGoal").value.trim() || "-";
    const sched = $("#bkSchedule").value.trim() || "-";
    const loc = $("#bkLocation").value.trim() || "-";
    const note = $("#bkNote").value.trim();
    const lines = [
      "สวัสดีครับ BAYTIS LAB ต้องการสอบถาม/นัดหมายบริการ",
      `• บริการ: ${srv}`,
      `• เป้าหมาย/จุดที่เน้น: ${goal}`,
      `• วันเวลาที่สะดวก: ${sched}`,
      `• พื้นที่/รูปแบบ: ${loc}`
    ];
    if (note) lines.push(`• เพิ่มเติม: ${note}`);
    return lines.join("\n");
  };

  const updatePreview = () => {
    $("#bkPreview").textContent = buildMsg();
  };

  ["#bkType", "#bkGoal", "#bkSchedule", "#bkLocation", "#bkNote"].forEach((id) => {
    $(id).addEventListener("input", updatePreview);
    $(id).addEventListener("change", updatePreview);
  });
  updatePreview();

  $("#bookingForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = buildMsg();
    await copyText(msg, "คัดลอกข้อความแล้ว! กำลังเปิดแชท IG กดวางส่งได้เลย");
    window.open(BRAND.links.instagramDm, "_blank", "noopener");
  });

  $("#bkLineBtn").addEventListener("click", async () => {
    const msg = buildMsg();
    await copyText(msg, "คัดลอกรายละเอียดนัดหมายแล้ว กำลังเปิด LINE OA...");
    window.open(BRAND.links.lineBooking, "_blank", "noopener");
  });
}

/* ============================================================
   Interactive Modal 4: Article Reader
   ============================================================ */
function openArticleModal(article) {
  const html = `
    <div style="display:flex;gap:8px;margin-bottom:14px;">
      <span class="tag">${article.date}</span>
      <span class="tag">เวลาอ่าน ${article.readTime}</span>
    </div>
    <div style="display:flex;flex-direction:column;gap:14px;font-size:0.95rem;line-height:1.85;color:var(--ink-2);">
      ${article.content.map((p) => `<p style="margin:0;">${p}</p>`).join("")}
    </div>
    <div class="summary-box" style="margin-top:20px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
      <div style="font-size:0.84rem;">อยากนำหลักการนี้ไปปรับใช้กับตารางของคุณ หรือสนับสนุนคอนเทนต์?</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-outline btn-sm" id="artCoffeeBtn">☕ ค่ากาแฟ</button>
        <button class="btn btn-accent btn-sm" id="artConsultBtn">ปรึกษา BAYTIS LAB</button>
      </div>
    </div>
  `;

  openModal({
    eyebrow: `ARTICLE · ${article.tag}`,
    title: article.title,
    html
  });

  $("#artCoffeeBtn")?.addEventListener("click", () => openCoffeeModal());
  $("#artConsultBtn")?.addEventListener("click", () => openBookingModal("train"));
}

/* ============================================================
   Interactive Modal 5: Support Coffee (QR PromptPay)
   ============================================================ */
function openCoffeeModal() {
  const html = `
    <p style="margin:0 0 14px;font-size:0.92rem;color:var(--ink-2);line-height:1.7;">
      ขอบคุณทุกคนที่ติดตาม <strong>BAYTIS LAB</strong> 💛 หากความรู้ บทความ หรือเครื่องมือฟรีบนเว็บนี้มีประโยชน์ สามารถสนับสนุนค่ากาแฟเป็นกำลังใจในการสร้างคอนเทนต์วิทยาศาสตร์การกีฬาต่อไปได้ครับ
    </p>

    <div class="qr-pay-box">
      <span class="qr-amount-pill">สนับสนุนตามกำลังศรัทธา ☕</span>
      <div class="qr-frame">
        <img src="${BRAND.payment.qrImage}" alt="BAYTIS LAB Support Coffee QR PromptPay" />
      </div>
      <div style="font-size:0.78rem;color:var(--ink-2);font-weight:600;">
        ${BRAND.payment.bankLabel} · ${BRAND.payment.promptPayMasked}
      </div>
      <a href="${BRAND.payment.qrImage}" download="BAYTISLAB-Coffee-QR.jpg" class="btn btn-outline btn-sm">
        บันทึกรูป QR Code (สแกนจากแอปธนาคาร)
      </a>
    </div>

    <div style="display:flex;justify-content:center;margin-top:12px;">
      <a href="${BRAND.links.instagram}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">
        ติดตามความรู้ใหม่ๆ ที่ @baytislab →
      </a>
    </div>
  `;

  openModal({
    eyebrow: "SUPPORT BAYTIS LAB",
    title: "สนับสนุนค่ากาแฟ ☕",
    html
  });
}

/* ============================================================
   Sport Science Lab: TDEE & Protein Calculator
   ============================================================ */
function calculateLab() {
  const gender = $("#calcGender").value;
  const age = Math.max(14, Number($("#calcAge").value) || 28);
  const weight = Math.max(30, Number($("#calcWeight").value) || 68);
  const height = Math.max(120, Number($("#calcHeight").value) || 172);
  const activity = Number($("#calcActivity").value) || 1.55;
  const goal = $("#calcGoal").value;

  // Mifflin-St Jeor Equation
  const bmr = Math.round(
    10 * weight + 6.25 * height - 5 * age + (gender === "male" ? 5 : -161)
  );
  const tdee = Math.round(bmr * activity);

  let targetKcal = tdee;
  let proteinLow = Math.round(weight * 1.6);
  let proteinHigh = Math.round(weight * 2.0);
  let goalNote = "";
  let recText = "";

  if (goal === "cut") {
    targetKcal = Math.max(1200, Math.round(tdee - 400));
    proteinLow = Math.round(weight * 1.8);
    proteinHigh = Math.round(weight * 2.2);
    goalNote = "ลดพลังงานลง ~400 kcal/วัน จาก TDEE เพื่อลดไขมันอย่างปลอดภัยและไม่เสียกล้ามเนื้อ";
    recText = "แนะนำ: ฝึกเวทเทรนนิ่ง 3 วัน/สัปดาห์ + เดินวันละ 7,500–9,000 ก้าว และเริ่มต้นอ่าน Pocket Guide 'ลดไขมันฉบับคนไม่มีเวลา' เพื่อวางแผนมื้ออาหารแบบไม่เครียด";
  } else if (goal === "bulk") {
    targetKcal = Math.round(tdee + 250);
    proteinLow = Math.round(weight * 1.6);
    proteinHigh = Math.round(weight * 2.0);
    goalNote = "เพิ่มพลังงาน +250 kcal/วัน (Lean Surplus) เพื่อสร้างกล้ามเนื้อโดยควบคุมไขมันส่วนเกิน";
    recText = "แนะนำ: โฟกัส Progressive Overload ในท่าหลัก 3–4 วัน/สัปดาห์ นอนให้ได้ 7–8 ชม. และลองดูคู่มือ 'Strength & Body Composition Blueprint'";
  } else {
    targetKcal = tdee;
    goalNote = "พลังงานระดับสมดุล เหมาะสำหรับดูแลสุขภาพและพัฒนาองค์ประกอบร่างกาย (Body Recomposition)";
    recText = "แนะนำ: ผสมผสานเวทเทรนนิ่ง 2–3 วัน + คาร์ดิโอ Zone 2 อีก 1–2 วัน/สัปดาห์ และฟื้นฟูร่างกายสม่ำเสมอ";
  }

  $("#resBmr").textContent = bmr.toLocaleString("th-TH");
  $("#resTdee").textContent = tdee.toLocaleString("th-TH");
  $("#resTargetKcal").textContent = targetKcal.toLocaleString("th-TH");
  $("#resProtein").textContent = `${proteinLow}–${proteinHigh}`;
  $("#labGoalNote").textContent = goalNote;
  $("#labRecommendation").textContent = recText;

  state.lastCalc = { bmr, tdee, targetKcal, proteinLow, proteinHigh, goal, weight, height, age };
}

/* ============================================================
   Global Event Delegation & Init
   ============================================================ */
function bindEvents() {
  // Navigation clicks
  document.addEventListener("click", (e) => {
    const navEl = e.target.closest("[data-nav]");
    if (navEl) {
      e.preventDefault();
      setView(navEl.dataset.nav, { filter: navEl.dataset.filter });
      return;
    }

    const filterBtn = e.target.closest("#storeFilterPills .filter-pill");
    if (filterBtn) {
      setStoreFilter(filterBtn.dataset.filter);
      return;
    }

    const previewBtn = e.target.closest("[data-preview-product]");
    if (previewBtn) {
      const p = PRODUCTS.find((item) => item.id === previewBtn.dataset.previewProduct);
      if (p) openReaderModal(p, 0);
      return;
    }

    const buyBtn = e.target.closest("[data-buy-product]");
    if (buyBtn) {
      const p = PRODUCTS.find((item) => item.id === buyBtn.dataset.buyProduct);
      if (p) openCheckoutModal(p);
      return;
    }

    const waitBtn = e.target.closest("[data-waitlist-product]");
    if (waitBtn) {
      const p = PRODUCTS.find((item) => item.id === waitBtn.dataset.waitlistProduct);
      if (p) openWaitlistModal(p);
      return;
    }

    const shareBtn = e.target.closest("[data-share-product]");
    if (shareBtn) {
      const id = shareBtn.dataset.shareProduct;
      copyText(getShareUrl(`#product/${id}`), "คัดลอกลิงก์ E-Book ไปแปะหน้า IG แล้ว!");
      return;
    }

    const bookBtn = e.target.closest("[data-open-booking]");
    if (bookBtn) {
      openBookingModal(bookBtn.dataset.openBooking, bookBtn.dataset.serviceName || "");
      return;
    }

    const focusChip = e.target.closest("[data-focus-area]");
    if (focusChip) {
      const area = focusChip.dataset.focusArea;
      if (state.selectedFocusAreas.includes(area)) {
        if (state.selectedFocusAreas.length > 1) {
          state.selectedFocusAreas = state.selectedFocusAreas.filter((a) => a !== area);
        }
      } else {
        state.selectedFocusAreas.push(area);
      }
      renderFocusChips();
      return;
    }

    const artBtn = e.target.closest("[data-open-article]");
    if (artBtn) {
      const a = ARTICLES.find((item) => item.id === artBtn.dataset.openArticle);
      if (a) openArticleModal(a);
      return;
    }

    if (e.target.closest("[data-open-coffee]")) {
      openCoffeeModal();
    }
  });

  // Specific Buttons
  $("#heroBookBtn").addEventListener("click", () => openBookingModal("train"));
  $("#bookRecoverBtn").addEventListener("click", () => openBookingModal("recover"));

  $("#copyMiniLinkBtn")?.addEventListener("click", () => {
    copyText(getShareUrl("#mini"), "คัดลอกลิงก์รวม IG Mini E-Book แล้ว!");
  });

  $("#labSendToLineBtn").addEventListener("click", async () => {
    const c = state.lastCalc;
    if (!c) return;
    const msg = [
      "สวัสดีครับ BAYTIS LAB ส่งผลคำนวณจากหน้าเว็บมาปรึกษาครับ",
      `• น้ำหนัก ${c.weight} กก. / ส่วนสูง ${c.height} ซม. / อายุ ${c.age} ปี`,
      `• BMR: ${c.bmr} kcal | TDEE: ${c.tdee} kcal`,
      `• เป้าหมายพลังงาน: ${c.targetKcal} kcal/วัน`,
      `• โปรตีนแนะนำ: ${c.proteinLow}–${c.proteinHigh} กรัม/วัน`,
      "อยากสอบถามแนวทางเริ่มต้นครับ"
    ].join("\n");
    await copyText(msg, "คัดลอกผลคำนวณแล้ว! กำลังเปิดแชท IG กดวางส่งได้เลย");
    window.open(BRAND.links.instagramDm, "_blank", "noopener");
  });

  // Calculator live updates
  $("#tdeeForm").addEventListener("input", calculateLab);
  $("#tdeeForm").addEventListener("change", calculateLab);

  // Modal close
  $("#modalCloseBtn").addEventListener("click", closeModal);
  $("#modalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "modalBackdrop") closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  window.addEventListener("hashchange", handleHashRoute);
}

/* ============================================================
   Boot
   ============================================================ */
function init() {
  renderHomeFeatured();
  renderTrainServices();
  renderRecoverSection();
  renderStoreProducts();
  renderArticles();
  calculateLab();
  bindEvents();
  handleHashRoute();
}

init();
