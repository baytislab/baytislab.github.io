// ============================================================
// ตั้งค่าช่องทางติดต่อหลัก-รอง (แก้ไขได้ตรงนี้จุดเดียว!)
// ============================================================
const IG_USERNAME = "baytislab";
const LINE_OA_ID = "@baytislab";

// ============================================================
// BAYTISLAB — Hybrid Athlete Carb Cycling & 7-Day Smart Scheduler
// ============================================================

const GOAL_META = {
  cut: {
    label: "ลดไขมันรักษากล้ามเนื้อ",
    trainMult: 0.94, // ลดเล็กน้อยในวันซ้อมหนักเพื่อรักษาแรงและกล้ามเนื้อ
    restMult: 0.76,  // ลดคาร์บชัดเจนในวันพักเพื่อสร้าง Calorie Deficit
    proteinPerKg: 2.05,
    trainFatPerKg: 0.75,
    restFatPerKg: 0.85
  },
  recomp: {
    label: "ปรับสมดุลรูปร่างและเพิ่มความฟิต",
    trainMult: 1.07, // เติมคาร์บเพิ่มประสิทธิภาพวันซ้อมหนัก
    restMult: 0.89,  // ลดพลังงานวันพักให้สมดุลรวมสัปดาห์พอดี
    proteinPerKg: 2.0,
    trainFatPerKg: 0.8,
    restFatPerKg: 0.88
  },
  bulk: {
    label: "เพิ่มกล้ามเนื้อและความอึด",
    trainMult: 1.15, // Surplus ชัดเจนในวันซ้อมหนัก
    restMult: 1.02,  // ประคองการฟื้นตัวในวันพัก
    proteinPerKg: 2.0,
    trainFatPerKg: 0.82,
    restFatPerKg: 0.9
  }
};

const DAY_NAMES = ["จันทร์", "อังคาร", "พุธ", "พฤหัสฯ", "ศุกร์", "เสาร์", "อาทิตย์"];

let latestSummaryText = "";

/* --- Toast Helper --- */
const toastEl = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3400);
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

const yearEl = document.getElementById("yearNow");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

/* ============================================================
   1. Mifflin-St Jeor + Hybrid Carb Cycling Engine
   ============================================================ */
function calculateHybridNutrition({ sex, age, weight, height, goal, strengthDays, runDays }) {
  const bmrRaw =
    sex === "male"
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;

  const bmr = Math.round(bmrRaw);
  const totalSessions = strengthDays + runDays;

  // Activity Multiplier calibrated for Hybrid workloads (4 to 10 sessions/week)
  let actFactor = 1.48;
  if (totalSessions >= 9) actFactor = 1.76;
  else if (totalSessions === 8) actFactor = 1.68;
  else if (totalSessions >= 6) actFactor = 1.58;

  const tdee = Math.round(bmr * actFactor);
  const cfg = GOAL_META[goal] || GOAL_META.cut;

  // Safety floor so calories never drop unhealthily low
  const minSafeKcal = Math.max(sex === "male" ? 1450 : 1200, Math.round(bmr * 1.03));

  const trainKcal = Math.max(minSafeKcal + 200, Math.round((tdee * cfg.trainMult) / 10) * 10);
  let restKcal = Math.max(minSafeKcal, Math.round((tdee * cfg.restMult) / 10) * 10);
  if (restKcal > trainKcal - 180) restKcal = trainKcal - 180;

  // Protein (~2.0 g/kg consistently across Training & Rest Days)
  const proteinG = Math.round(weight * cfg.proteinPerKg);

  // Fat (~0.75-0.82 g/kg Training Day, ~0.85-0.90 g/kg Rest Day)
  const trainFatG = Math.round(weight * cfg.trainFatPerKg);
  const restFatG = Math.round(weight * cfg.restFatPerKg);

  // Remaining calories go to Carbs (higher on Training Day, lower on Rest Day)
  const trainCarbsG = Math.max(110, Math.round((trainKcal - proteinG * 4 - trainFatG * 9) / 4));
  const restCarbsG = Math.max(70, Math.round((restKcal - proteinG * 4 - restFatG * 9) / 4));

  // Recompute exact displayed kcal to match macros cleanly
  const finalTrainKcal = proteinG * 4 + trainCarbsG * 4 + trainFatG * 9;
  const finalRestKcal = proteinG * 4 + restCarbsG * 4 + restFatG * 9;

  return {
    bmr,
    tdee,
    goalLabel: cfg.label,
    training: {
      kcal: finalTrainKcal,
      protein: proteinG,
      carbs: trainCarbsG,
      fat: trainFatG
    },
    rest: {
      kcal: finalRestKcal,
      protein: proteinG,
      carbs: restCarbsG,
      fat: restFatG
    }
  };
}

/* ============================================================
   2. Smart 7-Day Hybrid Schedule Generator (No Heavy Legs + Hard Run Clash!)
   ============================================================ */
function generateHybridSchedule(strengthDays, runDays) {
  // Initialize 7 days: 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun
  const days = DAY_NAMES.map((name) => ({
    name,
    strength: null,
    run: null,
    isHeavyLegs: false,
    isHardRun: false
  }));

  // Step A: Place Strength Sessions with Heavy Legs cleanly anchored on Mon (0) and optionally Thu (3)
  const strengthTemplates = {
    2: [
      { day: 0, title: "เวท Full Body A (เน้นขาหนัก Squat/Lunge)", detail: "45–55 นาที · RPE 7.5–8", heavyLegs: true },
      { day: 3, title: "เวท Full Body B (เน้นหลัง-อก-แกนกลาง)", detail: "45–55 นาที · RPE 7.5–8", heavyLegs: false }
    ],
    3: [
      { day: 0, title: "เวทขาหนัก (Lower Body Strength)", detail: "Squat / RDL / Split Squat · 50 นาที", heavyLegs: true },
      { day: 1, title: "เวทช่วงบน (Upper Push & Pull)", detail: "อก / หลัง / ไหล่ / Core · 45 นาที", heavyLegs: false },
      { day: 3, title: "เวท Full Body (เน้นกล้ามเนื้อหลัง + สะโพก)", detail: "Hinge / Pull / Core · 45 นาที", heavyLegs: false }
    ],
    4: [
      { day: 0, title: "เวทขาหนัก (Lower Strength)", detail: "Squat / Hinge หนัก · 50 นาที", heavyLegs: true },
      { day: 1, title: "เวทช่วงบน A (Upper Push)", detail: "อก / ไหล่ / Triceps · 45 นาที", heavyLegs: false },
      { day: 3, title: "เวทขา+สะโพก (Lower Hypertrophy)", detail: "เน้นคุมฟอร์มไม่ล้าหนัก · 45 นาที", heavyLegs: true },
      { day: 4, title: "เวทช่วงบน B (Upper Pull & Core)", detail: "หลัง / แขน / แกนกลาง · 45 นาที", heavyLegs: false }
    ],
    5: [
      { day: 0, title: "เวทขาหนัก (Lower Strength)", detail: "Squat / Deadlift · 50 นาที", heavyLegs: true },
      { day: 1, title: "เวทช่วงบน (Upper Push)", detail: "อก / ไหล่ / Triceps · 45 นาที", heavyLegs: false },
      { day: 3, title: "เวทขาคุมโหลด (Lower Mobility + Hypertrophy)", detail: "Lunge / Glute / Calf · 45 นาที", heavyLegs: true },
      { day: 4, title: "เวทช่วงบน (Upper Pull)", detail: "หลัง / Biceps / สะบัก · 45 นาที", heavyLegs: false },
      { day: 6, title: "เวทแกนกลาง + ไหล่/แขน (Core & Accessories)", detail: "35–40 นาที · โหลดเบาไม่กวนขา", heavyLegs: false }
    ]
  };

  (strengthTemplates[strengthDays] || strengthTemplates[3]).forEach((s) => {
    days[s.day].strength = { title: s.title, detail: s.detail };
    days[s.day].isHeavyLegs = s.heavyLegs;
  });

  // Step B: Place Run Sessions strictly avoiding Heavy Leg days (Mon=0, Thu=3 when heavy)
  // Wed (2) = Quality/Interval Run (48h after Mon Legs), Sat (5) = Long Run (48h after Thu, 48h before Mon)
  const runPlanOrder = [
    { day: 2, title: "วิ่งคุณภาพ (Tempo / Interval Run)", detail: "35–45 นาที · โซน 3–4 (ห่างวันขาหนัก 48 ชม.)", hardRun: true },
    { day: 5, title: "วิ่งยาว (Long Run Zone 2)", detail: "50–75 นาที · เพซคุยได้สร้างความอึด", hardRun: true },
    { day: 4, title: "วิ่งเบาฟื้นตัว (Easy Zone 2 Run)", detail: "30–40 นาที · โซน 2 คลายกล้ามเนื้อ", hardRun: false },
    { day: 1, title: "วิ่งเบาเช้า (Easy Zone 2 Run)", detail: "25–35 นาที · แยกช่วงเวลาจากเวทช่วงบน", hardRun: false },
    { day: 6, title: "วิ่ง Recovery สบายๆ (Shakeout Run)", detail: "20–30 นาที · โซน 1–2 + ยืดเหยียด", hardRun: false }
  ];

  // Pick runDays slots from safe non-heavy-leg days
  let placedRuns = 0;
  for (const r of runPlanOrder) {
    if (placedRuns >= runDays) break;
    // Extra guard: never place run on a Heavy Legs day
    if (days[r.day].isHeavyLegs) continue;
    days[r.day].run = { title: r.title, detail: r.detail };
    days[r.day].isHardRun = r.hardRun;
    placedRuns += 1;
  }

  return days.map((d) => {
    let workoutTitle = "พักเต็มที่ (Rest & Mobility)";
    let workoutDetail = "เดินเบาๆ 7,000 ก้าว + ยืดคลายกล้ามเนื้อ 10 นาที";
    let dietMode = "rest"; // "train" or "rest"

    if (d.strength && d.run) {
      workoutTitle = `${d.run.title} + ${d.strength.title}`;
      workoutDetail = "Double Session (แยกเช้า-เย็นอย่างน้อย 6 ชม. — วิ่งเบาคู่เวทช่วงบน ไม่ชนขาหนัก)";
      dietMode = "train";
    } else if (d.strength) {
      workoutTitle = d.strength.title;
      workoutDetail = d.strength.detail;
      dietMode = d.isHeavyLegs || strengthDays >= 4 ? "train" : "train";
    } else if (d.run) {
      workoutTitle = d.run.title;
      workoutDetail = d.run.detail;
      dietMode = d.isHardRun ? "train" : "rest";
    }

    return {
      name: d.name,
      workoutTitle,
      workoutDetail,
      dietMode,
      isDouble: Boolean(d.strength && d.run),
      isHard: d.isHeavyLegs || d.isHardRun || Boolean(d.strength && d.run)
    };
  });
}

/* ============================================================
   3. Render Output & Bind Conversion Buttons
   ============================================================ */
function fmt(n) {
  return Number(n).toLocaleString("th-TH");
}

function setMacroBars(prefix, m) {
  const total = m.protein * 4 + m.carbs * 4 + m.fat * 9;
  const pPct = Math.round(((m.protein * 4) / total) * 100);
  const cPct = Math.round(((m.carbs * 4) / total) * 100);
  const fPct = Math.max(8, 100 - pPct - cPct);
  document.getElementById(`${prefix}PBar`).style.width = `${pPct}%`;
  document.getElementById(`${prefix}CBar`).style.width = `${cPct}%`;
  document.getElementById(`${prefix}FBar`).style.width = `${fPct}%`;
}

function updateCalculator(scrollToResult = false) {
  const sex = document.getElementById("sexInput").value;
  const age = Math.min(80, Math.max(15, Number(document.getElementById("ageInput").value) || 30));
  const weight = Math.min(180, Math.max(35, Number(document.getElementById("weightInput").value) || 70));
  const height = Math.min(220, Math.max(130, Number(document.getElementById("heightInput").value) || 175));
  const goal = document.querySelector('input[name="goal"]:checked')?.value || "cut";
  const strengthDays = Number(document.getElementById("strengthDaysInput").value) || 3;
  const runDays = Number(document.getElementById("runDaysInput").value) || 3;

  const res = calculateHybridNutrition({ sex, age, weight, height, goal, strengthDays, runDays });
  const schedule = generateHybridSchedule(strengthDays, runDays);

  // Update summary header
  document.getElementById("profileHeadline").textContent =
    `เป้าหมาย: ${res.goalLabel} · เวท ${strengthDays} วัน + วิ่ง ${runDays} วัน/สัปดาห์`;
  document.getElementById("bmrVal").textContent = `${fmt(res.bmr)} kcal`;
  document.getElementById("tdeeVal").textContent = `${fmt(res.tdee)} kcal`;

  // Training Day card
  document.getElementById("trainKcal").textContent = fmt(res.training.kcal);
  document.getElementById("trainP").textContent = res.training.protein;
  document.getElementById("trainC").textContent = res.training.carbs;
  document.getElementById("trainF").textContent = res.training.fat;
  setMacroBars("train", res.training);

  // Rest Day card
  document.getElementById("restKcal").textContent = fmt(res.rest.kcal);
  document.getElementById("restP").textContent = res.rest.protein;
  document.getElementById("restC").textContent = res.rest.carbs;
  document.getElementById("restF").textContent = res.rest.fat;
  setMacroBars("rest", res.rest);

  // Blurred preview & upsell numbers
  document.getElementById("blurTrainKcal").textContent = fmt(res.training.kcal);
  document.getElementById("blurRestKcal").textContent = fmt(res.rest.kcal);
  document.getElementById("upsellKcalHint").textContent =
    `${fmt(res.training.kcal)} / ${fmt(res.rest.kcal)} kcal`;

  // Render 7-Day Smart Schedule
  const doubleCount = schedule.filter((d) => d.isDouble).length;
  document.getElementById("scheduleNote").textContent = doubleCount > 0
    ? `เนื่องจากซ้อมรวม ${strengthDays + runDays} เซสชัน/สัปดาห์ ระบบจึงจับคู่วิ่งเบา Zone 2 กับเวทช่วงบน ${doubleCount} วัน และแยกวันขาหนักออกจากวันวิ่งหนักอย่างเด็ดขาด`
    : `จัดวางวันซ้อมรวม ${strengthDays + runDays} วัน/สัปดาห์ โดยเว้นระยะวันเวทขาหนักห่างจากวันวิ่งคุณภาพและวันวิ่งยาว 48 ชม. เพื่อให้ฟื้นตัวทัน`;

  const scheduleGrid = document.getElementById("scheduleGrid");
  scheduleGrid.innerHTML = schedule
    .map(
      (d) => `
      <div class="day-row ${d.isHard ? "hard" : ""}">
        <div class="day-name">${d.name}</div>
        <div>
          <div class="day-workout">${d.workoutTitle}</div>
          <div class="day-detail">${d.workoutDetail}</div>
        </div>
        <span class="day-diet-pill ${d.dietMode}">
          ${d.dietMode === "train" ? "วันซ้อมหนัก" : "วันพัก / เบา"}
        </span>
      </div>
    `
    )
    .join("");

  // Build Personalized Chat Conversion Summary
  const sexTh = sex === "male" ? "ชาย" : "หญิง";
  latestSummaryText = [
    "สวัสดีครับ BAYTISLAB ส่งผลคำนวณจากหน้าเว็บครับ:",
    `• ข้อมูล: ${sexTh} อายุ ${age} ปี | นน. ${weight} กก. | สูง ${height} ซม.`,
    `• เป้าหมาย: ${res.goalLabel}`,
    `• ตารางซ้อม: เวท ${strengthDays} วัน + วิ่ง ${runDays} วัน/สัปดาห์`,
    `• วันซ้อมหนัก: ${fmt(res.training.kcal)} kcal (โปรตีน ${res.training.protein}g / คาร์บ ${res.training.carbs}g / ไขมัน ${res.training.fat}g)`,
    `• วันพัก/ซ้อมเบา: ${fmt(res.rest.kcal)} kcal (โปรตีน ${res.rest.protein}g / คาร์บ ${res.rest.carbs}g / ไขมัน ${res.rest.fat}g)`,
    "สนใจตารางซ้อม Hybrid 8 สัปดาห์ + คู่มือจัดอาหารไทย (390 บาท) / ปรึกษาแผนต่อครับ"
  ].join("\n");

  // Update LINE OA secondary link with prefilled message
  const lineUrl = `https://line.me/R/oaMessage/${encodeURIComponent(LINE_OA_ID)}/?${encodeURIComponent(latestSummaryText)}`;
  const sendLineBtn = document.getElementById("sendLineBtn");
  if (sendLineBtn) sendLineBtn.href = lineUrl;

  if (scrollToResult && window.innerWidth < 960) {
    document.getElementById("resultSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/* --- Form Segmented Controls Wiring --- */
function bindSegGroup(groupId, dataAttr, hiddenInputId) {
  const group = document.getElementById(groupId);
  const input = document.getElementById(hiddenInputId);
  if (!group || !input) return;
  group.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    group.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    input.value = btn.getAttribute(dataAttr);
    updateCalculator(false);
  });
}

bindSegGroup("sexGroup", "data-sex", "sexInput");
bindSegGroup("strengthDaysGroup", "data-strength", "strengthDaysInput");
bindSegGroup("runDaysGroup", "data-run", "runDaysInput");

document.getElementById("goalGroup")?.addEventListener("change", (e) => {
  document.querySelectorAll("#goalGroup .goal-option").forEach((opt) => {
    const radio = opt.querySelector('input[type="radio"]');
    opt.classList.toggle("active", Boolean(radio?.checked));
  });
  updateCalculator(false);
});

["ageInput", "weightInput", "heightInput"].forEach((id) => {
  document.getElementById(id)?.addEventListener("input", () => updateCalculator(false));
});

document.getElementById("hybridCalcForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  updateCalculator(true);
  showToast("อัปเดตค่าแคลอรี Carb Cycling และตาราง 7 วันเรียบร้อย!");
});

/* --- Primary Button: Copy Summary & Open IG DM --- */
document.getElementById("sendIgBtn")?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(latestSummaryText);
  } catch {
    // Fallback copy for restricted browsers
    const ta = document.createElement("textarea");
    ta.value = latestSummaryText;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch {}
    ta.remove();
  }
  showToast("คัดลอกข้อมูลแล้ว! กดวาง (Paste) ในแชท IG ได้เลย");
  setTimeout(() => {
    window.open(`https://ig.me/m/${IG_USERNAME}`, "_blank", "noopener");
  }, 450);
});

// Initial live calculation on load
updateCalculator(false);
