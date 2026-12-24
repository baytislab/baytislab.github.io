/**
 * ============================================================
 * BAYTIS LAB — ไฟล์จัดการข้อมูลทั้งหมด (แก้ไขง่ายในไฟล์เดียว)
 * ============================================================
 * คุณสามารถแก้ลิงก์ LINE, IG, ข้อมูลโอนเงิน PromptPay,
 * เพิ่ม/ลบ E-Book, Mini E-Book หน้า IG, โปรแกรมฝึก และบทความได้ที่ไฟล์นี้เลยครับ
 */

export const BRAND = {
  name: "BAYTIS LAB",
  handle: "@baytislab",
  tagline: "TRAIN · RECOVER · LEARN",
  subtitle: "Sport Science & Human Performance",
  bio: "ออกแบบการฝึก ฟื้นฟูร่างกาย และถ่ายทอดความรู้ด้วยหลักวิทยาศาสตร์การกีฬา — ทำตามได้จริง ยั่งยืน และเหมาะกับชีวิตของคุณ",
  avatar: "./assets/brand-avatar.jpg",
  heroBanner: "./assets/hero-banner.jpg",
  links: {
    lineGeneral: "https://lin.ee/w5gssCE",
    lineBooking: "https://lin.ee/qxigXus",
    instagram: "https://www.instagram.com/baytislab/",
    instagramDm: "https://ig.me/m/baytislab",
    recoveryVideoId: "i9aDYJlFRaM"
  },
  supabase: {
    url: "https://mxmydpcpljzoobtgkhuu.supabase.co",
    publishableKey: "sb_publishable_bcQWCul4ML4yiRN_pXyqbQ_cYDdFYAj"
  },
  // ตั้งค่าการรับชำระเงินสำหรับขาย E-Book (ฟรี 0% ค่าธรรมเนียมผ่าน Thai QR PromptPay)
  payment: {
    qrImage: "./assets/promptpay-qr.jpg",
    bankLabel: "SCB · Thai QR Payment (PromptPay)",
    promptPayMasked: "x-xxxx-xxxx992-1",
    bankNote: "สแกนจ่ายแล้วแนบสลิปพร้อมอีเมลด้านล่างเพื่อเปิดสิทธิ์เข้าอ่านทันที"
  }
};

export const TRAIN_SERVICES = [
  {
    id: "strength",
    number: "01",
    enTitle: "Strength & Body Composition",
    thTitle: "เวทเทรนนิ่ง ลดไขมัน เพิ่มกล้ามเนื้อ และพัฒนาความแข็งแรง",
    summary:
      "การฝึกด้วยแรงต้าน (Resistance Training) ช่วยพัฒนาความแข็งแรงและมวลกล้ามเนื้อ พร้อมเป็นส่วนหนึ่งของการดูแลรูปร่างและควบคุมไขมันอย่างเหมาะสม",
    benefits: [
      "ประเมินเป้าหมายและความพร้อมก่อนเริ่มฝึก",
      "เรียนรู้ท่าฝึกและเทคนิคเวทเทรนนิ่งที่ถูกต้อง",
      "โปรแกรมฝึกตามระดับความสามารถและเป้าหมาย",
      "ติดตามความก้าวหน้าและปรับแผนการฝึกอย่างต่อเนื่อง"
    ],
    idealFor: "ผู้ที่ต้องการลดไขมัน เพิ่มกล้ามเนื้อ ปรับรูปร่าง หรือพัฒนาความแข็งแรงเพื่อสุขภาพ",
    tags: ["Fat Loss", "Hypertrophy", "Strength"]
  },
  {
    id: "running",
    number: "02",
    enTitle: "Running & Cardio Training",
    thTitle: "เริ่มต้นวิ่งอย่างมั่นใจ พัฒนาความฟิตและความทนทาน",
    summary:
      "การฝึกวิ่งและคาร์ดิโอช่วยพัฒนาสมรรถภาพหัวใจและระบบไหลเวียนโลหิต เหมาะสำหรับผู้ที่ต้องการเริ่มต้นวิ่ง เพิ่มความทนทาน หรือใช้การวิ่งเป็นส่วนหนึ่งของการดูแลน้ำหนัก",
    benefits: [
      "ประเมินพื้นฐานและความพร้อมก่อนเริ่มวิ่ง",
      "เรียนรู้เทคนิคพื้นฐานและการควบคุมความหนัก (Zone / RPE)",
      "โปรแกรมวิ่งตามระดับความสามารถ",
      "ติดตามและพัฒนาความทนทานอย่างเป็นขั้นตอน"
    ],
    idealFor: "ผู้เริ่มต้นวิ่ง ผู้ที่วิ่งแล้วเหนื่อยง่าย หรือผู้ที่ต้องการพัฒนาความฟิตและสุขภาพหัวใจ",
    tags: ["Beginner Run", "Zone 2", "Endurance"]
  },
  {
    id: "consultation",
    number: "03",
    enTitle: "Exercise & Wellness Consultation",
    thTitle: "เริ่มต้นดูแลสุขภาพอย่างมีแนวทาง ด้วยคำปรึกษาที่เหมาะกับคุณ",
    summary:
      "สำหรับผู้ที่ต้องการเริ่มต้นดูแลสุขภาพ แต่ยังไม่รู้ว่าควรออกกำลังกายอย่างไร หรือผู้ที่ต้องการปรับแผนการฝึกให้เหมาะกับเป้าหมายและการใช้ชีวิต",
    benefits: [
      "ประเมินเป้าหมายและพฤติกรรมการออกกำลังกาย",
      "คำแนะนำในการเลือกประเภทและความหนักของการฝึก",
      "แนวทางจัดตารางเวทเทรนนิ่ง คาร์ดิโอ และวันพัก",
      "คำแนะนำในการปรับแผนเพื่อความต่อเนื่องในระยะยาว"
    ],
    idealFor: "ผู้เริ่มต้นออกกำลังกาย ผู้ที่ต้องการคำแนะนำเฉพาะเรื่อง หรือผู้ที่ต้องการทบทวนโปรแกรมฝึกของตนเอง",
    tags: ["1-on-1 Plan", "Lifestyle", "Programming"]
  }
];

export const RECOVER_SERVICE = {
  eyebrow: "SPORTS MASSAGE & MUSCLE RELAXATION",
  title: "ผ่อนคลายกล้ามเนื้อ ฟื้นฟูร่างกาย พร้อมบริการถึงที่พักของคุณ",
  intro:
    "ไม่ว่าคุณจะเป็นนักกีฬา ผู้ที่ออกกำลังกายเป็นประจำ หรือผู้ที่รู้สึกตึงล้าจากการทำงานและกิจกรรมในชีวิตประจำวัน BAYTIS LAB ให้บริการ Sports Massage ที่ปรับเทคนิคและแรงกดให้เหมาะกับร่างกายของแต่ละบุคคล",
  benefits: [
    {
      number: "01",
      title: "Muscle Relaxation",
      desc: "ช่วยให้รู้สึกผ่อนคลาย ลดความรู้สึกตึงและไม่สบายบริเวณกล้ามเนื้อจากการใช้งานในชีวิตประจำวัน"
    },
    {
      number: "02",
      title: "Muscle Soreness Relief",
      desc: "ช่วยบรรเทาอาการปวดกล้ามเนื้อหลังออกกำลังกาย (DOMS) ทำให้รู้สึกสบายตัวขึ้นระหว่างช่วงพักฟื้น"
    },
    {
      number: "03",
      title: "Flexibility & Mobility",
      desc: "ช่วยเพิ่มความยืดหยุ่นและช่วงการเคลื่อนไหวในระยะสั้น พร้อมลดความตึงสะสมของข้อต่อและกล้ามเนื้อ"
    }
  ],
  deliverables: [
    "พูดคุยและประเมินความต้องการ รวมถึงข้อควรระวังก่อนรับบริการ",
    "เลือกบริเวณที่ต้องการเน้นนวด เช่น คอ บ่า ไหล่ หลัง แขน หรือขา",
    "นวดด้วยเทคนิค Sports Massage โดยปรับแรงกดตามความเหมาะสมและความสบาย",
    "ดูแลโดยคำนึงถึงกิจกรรมทางกายและการใช้งานกล้ามเนื้อของแต่ละบุคคล",
    "คำแนะนำเบื้องต้นเกี่ยวกับการพักผ่อนและการดูแลร่างกายหลังออกกำลังกาย"
  ],
  audiences: [
    {
      en: "Athletes & Active",
      th: "นักกีฬาและคนออกกำลังกาย",
      desc: "ฟื้นตัวเร็วขึ้นหลังการฝึกหรือแข่งขัน ลดอาการล้าสะสม"
    },
    {
      en: "Office Workers",
      th: "คนทำงานหน้าจอ",
      desc: "บรรเทาอาการตึงคอ บ่า ไหล่ และหลังส่วนล่างจากการนั่งนาน"
    },
    {
      en: "Everyday Wellness",
      th: "บุคคลทั่วไป",
      desc: "จัดสรรเวลาดูแลร่างกาย ผ่อนคลายความเครียดและความเมื่อยล้า"
    },
    {
      en: "Return to Train",
      th: "ผู้ที่กำลังฟื้นตัว",
      desc: "ดูแลกล้ามเนื้อตึงเกร็งเพื่อเตรียมพร้อมกลับไปออกกำลังกายอย่างมั่นใจ"
    }
  ],
  focusAreas: [
    "คอ บ่า ไหล่ (Office Syndrome)",
    "หลังและสะโพก (Lower Back & Glutes)",
    "ขาและน่อง (Runners / Leg Day)",
    "ทั้งตัว (Full Body Recovery)"
  ],
  mobileNote:
    "สะดวก สบาย เป็นส่วนตัว พร้อมบริการ Mobile Sports Massage ถึงบ้าน คอนโด หรือที่พักที่มีพื้นที่เหมาะสม สามารถสอบถามพื้นที่ให้บริการและค่าเดินทางก่อนยืนยันการจองได้ทาง LINE",
  disclaimer:
    "หมายเหตุ: Sports Massage เป็นบริการเพื่อความผ่อนคลายและดูแลสุขภาวะ ไม่ใช่การวินิจฉัยหรือรักษาโรค ผู้ที่มีการบาดเจ็บเฉียบพลัน มีไข้ มีอาการบวมผิดปกติ หรือมีโรคประจำตัวที่อาจส่งผลต่อความปลอดภัย ควรปรึกษาบุคลากรทางการแพทย์ก่อนรับบริการ"
};

/**
 * ร้าน E-Book, IG Mini E-Book (ฉบับย่อขายหน้า IG) และ Training Program
 * ------------------------------------------------------------
 * ประเภท (category):
 *   - "mini"    : IG Mini E-Book (ฉบับย่อ อ่านจบไว ขายง่ายหน้า IG)
 *   - "ebook"   : Full E-Book (ฉบับเต็ม เจาะลึกเป็นระบบ)
 *   - "program" : Training Program (โปรแกรมฝึกสำเร็จรูป)
 *
 * หากคุณมีลิงก์ขายภายนอก (เช่น Gumroad, Meb, LINE Shopping) สามารถใส่ใน checkoutUrl ได้
 * หากปล่อย checkoutUrl เป็น "" ระบบจะแสดงหน้าชำระเงิน PromptPay + ส่งออเดอร์ทาง LINE ให้อัตโนมัติ (ฟรี 0%)
 */
export const PRODUCTS = [
  {
    id: "ig-fatloss-mini",
    bookSlug: "fatloss",
    category: "mini",
    badge: "POCKET GUIDE · พร้อมอ่าน",
    featured: true,
    bestseller: true,
    comingSoon: false,
    readerUrl: "./ebooks/fatloss/",
    qrImage: "./assets/qr-fatloss-99.jpg",
    qrFixedAmount: true,
    title: "ลดไขมันฉบับคนไม่มีเวลา",
    subtitle: "คู่มือพกพา 11 หน้า อ่านง่ายบนมือถือ วางแผนกิน + จัดจาน 2:1:1 + โพยโปรตีน + ตารางเวท 30 นาที + เช็กลิสต์ 4 สัปดาห์ติ๊กได้จริง",
    price: 99,
    originalPrice: 159,
    pages: "11 หน้า · Member Web Reader + เช็กลิสต์ 4 สัปดาห์",
    format: "9:16 Mobile Ready",
    coverImage: "./assets/cover-ig-fatloss-mini.jpg",
    accent: "#0D7DF2",
    coverTag: "POCKET GUIDE 01",
    coverLine1: "FAT LOSS",
    coverLine2: "FOR BUSY PEOPLE",
    checkoutUrl: "",
    highlights: [
      "อ่านบนมือถือสัดส่วน 9:16 ปัดหน้าได้ลื่น + จำหน้าที่อ่านล่าสุดให้อัตโนมัติ",
      "จัดจาน 2:1:1 + โพยโปรตีนร้านสะดวกซื้อ/ตามสั่ง + เมนู 1 วันจริง (~1,650 kcal)",
      "ตารางเวท 30 นาทีพร้อมภาพท่าฝึก 6 ท่า + สเกล RPE + เช็กลิสต์ 4 สัปดาห์ติ๊กเก็บประวัติได้จริง"
    ],
    sampleChapters: [
      {
        title: "หน้า 01 · ทำไมคนส่วนใหญ่ถึงล้มเลิกในสัปดาห์ที่ 2?",
        body: "ปัญหาไม่ได้อยู่ที่คุณไม่มีวินัย แต่อยู่ที่แผนเริ่มต้นที่ 'ตึงเกินไป' จนขัดกับชีวิตจริง หลักการของ BAYTIS LAB คือเริ่มจากจุดที่ทำได้ 80% ของทุกสัปดาห์อย่างสม่ำเสมอ ดีกว่าทำ 100% แค่ 5 วันแล้วหยุด"
      },
      {
        title: "หน้า 02 · กฎ 3 ข้อของ Calorie Deficit แบบไม่ทรมาน",
        body: "1) ตั้งเป้าโปรตีนก่อนที่ 1.6–2.0 กรัม ต่อน้ำหนักตัว 1 กก. เพื่อรักษากล้ามเนื้อและอิ่มนานขึ้น\n2) เติมผัก/ไฟเบอร์อย่างน้อย 2 มื้อต่อวัน\n3) เพิ่ม NEAT ด้วยการเดินวันละ 7,000–9,000 ก้าว โดยไม่ต้องวิ่งหนักทุกวัน"
      },
      {
        title: "หน้า 03 · ตัวอย่างมื้ออาหาร 1 วัน (ซื้อได้จากร้านสะดวกซื้อ)",
        body: "เช้า: กาแฟดำ + ไข่ต้ม 2 ฟอง + ขนมปังโฮลวีต 1 แผ่น\nกลางวัน: ข้าวกะเพราอกไก่ไม่หนัง + ไข่ดาวน้ำ\nเย็น: ปลาย่าง/อกไก่ย่าง + สลัดผัก + ข้าวครึ่งทัพพี\n(ฉบับเต็มมีตารางคำนวณและเมนูทดแทนอีก 15 หน้า)"
      }
    ]
  },
  {
    id: "ig-office-recovery-mini",
    bookSlug: "office-recovery",
    category: "mini",
    badge: "POCKET GUIDE · พร้อมอ่าน",
    featured: true,
    bestseller: false,
    comingSoon: false,
    readerUrl: "./ebooks/office-recovery/",
    qrImage: "./assets/qr-office-recovery-79.jpg",
    qrFixedAmount: true,
    title: "7 ท่าคลายคอ บ่า ไหล่ สำหรับชาวออฟฟิศ",
    subtitle: "คู่มือพกพา 12 หน้า อ่านง่ายบนมือถือ สูตร 8 นาทีหน้าโต๊ะและก่อนนอน + วิธีใช้บอลนวด + เช็กโต๊ะทำงาน + เช็กลิสต์ 4 สัปดาห์ติ๊กได้จริง",
    price: 79,
    originalPrice: 129,
    pages: "12 หน้า · Member Web Reader + เช็กลิสต์ 4 สัปดาห์",
    format: "9:16 Mobile Ready",
    coverImage: "./assets/cover-ig-office-recovery-mini.jpg?v=2",
    accent: "#0B6E99",
    coverTag: "POCKET GUIDE 02",
    coverLine1: "OFFICE",
    coverLine2: "MOBILITY RESET",
    checkoutUrl: "",
    highlights: [
      "7 ท่าคลาย-ขยับ-ฝึกพยุงครบระบบ พร้อมภาพประกอบแตะซูมได้และลิงก์ข้ามหน้าดูท่าได้ทันที",
      "วิธีใช้ลูกบอลนวด & Foam Roller อย่างปลอดภัย + เช็กโต๊ะทำงาน 5 จุดใน 60 วินาที",
      "แผนทำจริงวันละ 8 นาที (กลางวัน 3 นาที + ก่อนนอน 5 นาที) + เช็กลิสต์ 4 สัปดาห์ติ๊กเก็บประวัติได้จริง"
    ],
    sampleChapters: [
      {
        title: "หน้า 02 · ทำไมนวดอย่างเดียวถึงกลับมาตึงซ้ำใน 2 วัน?",
        body: "นั่งจ้องจอนาน ๆ อาจทำให้คอยื่นและไหล่ห่อ (Upper Crossed Pattern) นวดแล้วอาจสบายขึ้นชั่วคราว แต่ถ้ากลับไปนั่งนิ่งนาน ๆ ก็อาจตึงอีก ลองคลายจุดตึง ขยับหลังส่วนอก และฝึกกล้ามเนื้อพยุงสะบักร่วมกัน"
      },
      {
        title: "หน้า 03 · สูตรรีเซ็ตร่างกาย 8 นาที (Release · Mobilize · Activate)",
        body: "1) ท่า 1–2 คลายอกและบ่า ลดแรงดึงรั้งก่อนเริ่มขยับไหล่\n2) ท่า 3–4 ขยับหลังส่วนอก (Open Book & Cat-Cow) อย่างนุ่มนวล\n3) ท่า 5–7 ฝึกกล้ามเนื้อคอชั้นลึกและสะบัก แล้วจบด้วยการยืดสีข้างพร้อมหายใจเข้า 4 วิ ออก 6 วิ"
      },
      {
        title: "หน้า 10 · แบ่งวันละ 2 ช่วง รวมแค่ 8 นาที",
        body: "หลังมื้อกลางวัน (3 นาที ข้างโต๊ะทำงาน): Doorway Pec Stretch + Upper Trap & Levator + Chin Tuck\nหลังอาบน้ำก่อนนอน (5 นาที เสื่อและผนัง): Open Book + Cat-Cow + Wall Slide + Child’s Pose Side Reach"
      }
    ]
  },
  {
    id: "ig-gym-starter-mini",
    bookSlug: "gym-starter",
    category: "mini",
    badge: "POCKET GUIDE · พร้อมอ่าน",
    featured: true,
    bestseller: false,
    comingSoon: false,
    readerUrl: "./ebooks/gym-starter/",
    qrImage: "./assets/qr-gym-starter-99.jpg",
    qrFixedAmount: true,
    title: "ตารางเวทมือใหม่ 3 วัน/สัปดาห์",
    subtitle: "คู่มือพกพา 12 หน้า เข้าฟิตเนสแบบไม่หลงทาง 6 รูปแบบท่าหลัก + Day A/B/C + ตัวจับเวลาพักในหน้า + Double Progression + เช็กลิสต์ 4 สัปดาห์ติ๊กได้จริง",
    price: 99,
    originalPrice: 149,
    pages: "12 หน้า · Member Web Reader + จับเวลาพัก + เช็กลิสต์ 4 สัปดาห์",
    format: "9:16 Mobile Ready",
    coverImage: "./assets/cover-ig-gym-starter-mini.jpg?v=2",
    accent: "#FACC15",
    coverTag: "POCKET GUIDE 03",
    coverLine1: "3-DAY GYM",
    coverLine2: "STARTER SHEET",
    checkoutUrl: "",
    highlights: [
      "โครงสร้าง Full Body 3 วัน (Day A / B / C) พร้อมภาพมาสคอตสาธิตท่าแตะซูมได้และปุ่มจับเวลาพักในตาราง",
      "วิธีเลือกน้ำหนักด้วยสเกล RPE 7–8 + สูตรวอร์มอัป 5 นาที + หลักเพิ่มน้ำหนัก Double Progression แบบไม่เจ็บ",
      "เทคนิค Tempo 2-0-1, การหายใจ Bracing, แนวทางโปรตีน/การนอน + เช็กลิสต์ 4 สัปดาห์ติ๊กเก็บประวัติบนคลาวด์"
    ],
    sampleChapters: [
      {
        title: "หน้า 02 · ทำไมมือใหม่ควรเริ่มที่ Full Body 3 วัน/สัปดาห์?",
        body: "ฝึกท่าหลักในรูปแบบเดิม 2–3 ครั้ง/สัปดาห์ ช่วยให้ระบบประสาทจำฟอร์มได้ไวกว่าการแยกเล่นส่วนละ 1 วัน พร้อมจังหวะพักซ่อมแซมกล้ามเนื้อ 48 ชั่วโมงพอดี"
      },
      {
        title: "หน้า 03 · จำ 6 รูปแบบท่าหลัก แล้วจะไม่หลงทางในยิม",
        body: "Squat · Hinge · Push แนวนอน · Pull แนวนอน · Push แนวตั้ง · Pull แนวตั้ง — ถ้าเครื่องไหนไม่ว่าง สลับใช้ท่าอื่นในรูปแบบเดียวกันได้ทันที"
      },
      {
        title: "หน้า 06–08 · ตารางฝึก Day A / B / C พร้อมตัวจับเวลาพักในตัว",
        body: "ระบุครบทั้งท่าฝึก เซ็ต × ครั้ง ระดับ RPE และเวลาพัก แค่แตะปุ่มเวลาพัก (เช่น 2 นาที / 90 วิ / 60 วิ) ในตารางก็เริ่มนับถอยหลังได้ทันที"
      }
    ]
  },
  {
    id: "ebook-hybrid-4day",
    bookSlug: "hybrid-4day",
    category: "ebook",
    badge: "FLAGSHIP E-BOOK · พร้อมอ่าน",
    featured: true,
    bestseller: true,
    comingSoon: false,
    readerUrl: "./ebooks/hybrid-4day/",
    qrImage: "./assets/qr-hybrid-390.jpg",
    qrFixedAmount: true,
    title: "HYBRID TRAINING & NUTRITION (4 Days/Week)",
    subtitle: "คู่มือฉบับเต็ม V2 (22 หน้า) ภาพมาสคอตสาธิตละเอียดครบทุกท่า + ซ้อม 4 วัน/สัปดาห์ 8–12 สัปดาห์ + Carb Cycling + คู่มืออาหารไทย + บัตรบันทึกการซ้อม D1–D4 ซิงค์คลาวด์",
    price: 390,
    originalPrice: 590,
    pages: "22 หน้า · Member Web Reader + บัตรบันทึก 12 สัปดาห์",
    format: "Flagship Edition V2",
    coverImage: "./assets/cover-hybrid-ebook-390.jpg?v=2",
    accent: "#FACC15",
    coverTag: "FLAGSHIP EDITION",
    coverLine1: "HYBRID TRAINING",
    coverLine2: "& NUTRITION",
    checkoutUrl: "",
    highlights: [
      "โครงสร้างโปรแกรมซ้อม Hybrid 8–12 สัปดาห์ (4 วัน/สัปดาห์) ลด Interference Effect พร้อมสัปดาห์ Deload",
      "ระบบโภชนาการ Carb Cycling แยกวันซ้อมหนัก vs วันพัก + คู่มือจัดอาหารไทยแบบไม่ชั่งกรัม",
      "อ่านผ่านระบบ Member Web Reader ป้องกันการส่งต่อ + ตารางบันทึกผลและเช็กลิสต์ 12 สัปดาห์ + งานวิจัยอ้างอิงจริง"
    ],
    sampleChapters: [
      {
        title: "บทที่ 1–6 · โครงสร้างซ้อม 4 วัน/สัปดาห์ (Phase 1–3, 12 สัปดาห์)",
        body: "แยกวันเวทขาหนัก (D1) ออกจากวันวิ่งคุณภาพ/วิ่งยาว (D4) ชัดเจน พร้อมวิธีคุมความหนักด้วย RPE และ Zone 2 ตามหลักวิทยาศาสตร์การกีฬา"
      },
      {
        title: "บทที่ 9–12 · Carb Cycling + คู่มือจัดอาหารไทยที่ใช้ได้จริง",
        body: "ปรับสัดส่วนคาร์บระหว่างวันซ้อมหนัก (5–6 g/kg) กับวันพัก (2.5–3.5 g/kg) โดยคงโปรตีน 1.8–2.2 g/kg พร้อมโพยร้านตามสั่งและ 7-Eleven"
      },
      {
        title: "บทที่ 14–16 · Recovery Protocol + ตารางบันทึกผล 12 สัปดาห์",
        body: "แนวทางการนอน 7–9 ชม., 5 สัญญาณ Overtraining, คลายบาดเจ็บยอดฮิต และตารางบันทึกน้ำหนักเวท + เพซวิ่ง + เช็กลิสต์ 12 สัปดาห์"
      }
    ]
  },
  {
    id: "ebook-strength-blueprint",
    category: "ebook",
    badge: "COMING SOON",
    featured: true,
    bestseller: false,
    comingSoon: true,
    title: "Strength & Body Composition Blueprint",
    subtitle: "คู่มือฉบับเต็มด้านวิทยาศาสตร์การฝึกเวทเทรนนิ่ง ลดไขมัน และสร้างกล้ามเนื้ออย่างยั่งยืน",
    price: 490,
    originalPrice: 690,
    pages: "14 หน้า · A4 PDF + Tracker 12 สัปดาห์",
    format: "Full Digital Book",
    coverImage: "./assets/cover-ebook-strength-blueprint.jpg",
    accent: "#0B1F3A",
    coverTag: "FULL EDITION 01",
    coverLine1: "STRENGTH",
    coverLine2: "BLUEPRINT",
    checkoutUrl: "",
    highlights: [
      "เจาะลึกหลัก Progressive Overload, Volume, Intensity และ RPE",
      "แนวทางวางแผนโภชนาการตามเป้าหมาย (Cut / Recomp / Lean Bulk)",
      "แถมฟรี! ตารางบันทึกน้ำหนักฝึก 12 สัปดาห์ และคู่มือเลือกท่าฝึกตามสรีระ"
    ],
    sampleChapters: [
      {
        title: "บทที่ 1 · รากฐานของการเปลี่ยนรูปร่างด้วยวิทยาศาสตร์การกีฬา",
        body: "การเปลี่ยนแปลงรูปร่างที่ยั่งยืนเกิดจากสมการ 3 ตัวแปรที่ทำงานร่วมกัน: แรงกระตุ้นที่เหมาะสม (Training Stimulus) + พลังงานและโปรตีนที่สอดคล้องเป้าหมาย (Nutrition) + การฟื้นตัวที่มีคุณภาพ (Sleep & Recovery)"
      },
      {
        title: "บทที่ 2 · วิธีประเมินความหนักด้วย RPE & RIR",
        body: "RIR (Reps in Reserve) คือจำนวนครั้งที่คุณยังยกต่อได้ก่อนหมดแรง ช่วงที่เหมาะสำหรับการสร้างกล้ามเนื้อและลดความเสี่ยงบาดเจ็บสำหรับคนทั่วไปคือ 1–3 RIR (หรือ RPE 7–9) ในเซ็ตทำงานหลัก"
      }
    ]
  },
  {
    id: "ebook-run-smart",
    category: "ebook",
    badge: "COMING SOON",
    featured: false,
    bestseller: false,
    comingSoon: true,
    title: "Run Smart: วิ่งอย่างเข้าใจ ไม่เจ็บ ไม่เหนื่อยเกิน",
    subtitle: "คู่มือฝึกวิ่งและคาร์ดิโอจากพื้นฐานสู่ 10K ด้วยหลัก Zone 2 และเวทเสริมสำหรับนักวิ่ง",
    price: 390,
    originalPrice: 550,
    pages: "14 หน้า · A4 PDF + แผน 10 สัปดาห์",
    format: "Full Digital Book",
    coverImage: "./assets/cover-ebook-run-smart.jpg",
    accent: "#0369A1",
    coverTag: "FULL EDITION 02",
    coverLine1: "RUN SMART",
    coverLine2: "0 TO 10K GUIDE",
    checkoutUrl: "",
    highlights: [
      "เข้าใจหัวใจโซน 2 (Aerobic Base) และการคุมความเหนื่อยให้วิ่งได้ไกลขึ้น",
      "โปรแกรมซ้อมวิ่ง 10 สัปดาห์ พร้อมวันเวทเสริมป้องกันเจ็บเข่า/หน้าแข้ง",
      "แนวทาง Recovery และยืดเหยียดหลังวิ่งยาว"
    ],
    sampleChapters: [
      {
        title: "บทที่ 1 · กฎ 80/20 ที่ทำให้นักวิ่งพัฒนาไวและเจ็บน้อยลง",
        body: "80% ของระยะทางวิ่งต่อสัปดาห์ควรเป็นการวิ่งช้าแบบพูดเป็นประโยคได้ (Easy / Zone 2) และอีก 20% ค่อยเป็นการฝึกความเร็วหรือจังหวะ เพื่อสร้างระบบหลอดเลือดฝอยและไมโทคอนเดรียโดยไม่ทำให้ระบบประสาทล้าเกินไป"
      }
    ]
  },
  {
    id: "program-8wk-lean",
    category: "program",
    badge: "COMING SOON",
    featured: false,
    bestseller: false,
    comingSoon: true,
    title: "8-Week Lean Strength Program",
    subtitle: "โปรแกรมฝึกด้วยตัวเอง 8 สัปดาห์ (เลือกได้ทั้งยิมและดัมเบลที่บ้าน) พร้อมตารางเพิ่มน้ำหนักอัตโนมัติ",
    price: 590,
    originalPrice: 890,
    pages: "12 หน้า · A4 PDF + Logbook",
    format: "Self-Guided Program",
    coverImage: "./assets/cover-program-8wk-lean.jpg",
    accent: "#0F172A",
    coverTag: "PROGRAM 01",
    coverLine1: "8-WEEK",
    coverLine2: "LEAN STRENGTH",
    checkoutUrl: "",
    highlights: [
      "แผนฝึก Upper/Lower 4 วัน หรือ Full Body 3 วันต่อสัปดาห์",
      "ระบุจำนวนเซ็ต ครั้ง เวลาพัก และเป้าหมาย RPE ครบทุกท่า",
      "มีโครงสร้าง Deload Week สัปดาห์ที่ 5 เพื่อฟื้นตัวและไปต่อได้ไกลกว่าเดิม"
    ],
    sampleChapters: [
      {
        title: "โครงสร้างโปรแกรม 8 สัปดาห์",
        body: "สัปดาห์ที่ 1–4: Foundation & Volume Accumulation (สร้างความชำนาญท่าและเพิ่มปริมาณฝึก)\nสัปดาห์ที่ 5: Active Deload (ลดปริมาณลง 35% ให้ข้อต่อและระบบประสาทฟื้นตัว)\nสัปดาห์ที่ 6–8: Strength & Density Peak (เพิ่มความเข้มข้นและเก็บผลลัพธ์)"
      }
    ]
  }
];

export const ARTICLES = [
  {
    id: "art-rpe",
    tag: "Training Science",
    readTime: "3 นาที",
    date: "Sport Science Note",
    title: "ออกกำลังกายต้องเหนื่อยแค่ไหนถึงจะเห็นผล? รู้จักสเกล RPE 1–10",
    excerpt:
      "หลายคนคิดว่ายิ่งเหนื่อยจนหมดแรงยิ่งดี แต่ความจริงแล้วการคุมความหนักให้อยู่ในโซน RPE 7–8.5 คือจุดสมดุลที่สร้างกล้ามเนื้อได้ดีและลดความเสี่ยงบาดเจ็บ",
    content: [
      "RPE (Rate of Perceived Exertion) คือมาตรวัดความรู้สึกเหนื่อยจาก 1 ถึง 10 ที่นักวิทยาศาสตร์การกีฬาใช้ควบคุมความหนักของการฝึก โดยไม่จำเป็นต้องพึ่งอุปกรณ์ราคาแพง",
      "สำหรับเวทเทรนนิ่ง ค่า RPE 8 หมายถึงคุณยกจนรู้สึกว่าเหลือแรงยกต่อได้อีกประมาณ 2 ครั้ง (2 RIR) ก่อนที่ฟอร์มจะเริ่มเสีย งานวิจัยพบว่าการฝึกในช่วง RPE 7–9 ให้ผลลัพธ์ด้านการสร้างความแข็งแรงและมวลกล้ามเนื้อใกล้เคียงการฝึกจนหมดแรง (Failure) แต่เกิดความล้าสะสมน้อยกว่ามาก",
      "ข้อดีคือคุณสามารถปรับน้ำหนักในแต่ละวันให้สอดคล้องกับคุณภาพการนอน ความเครียด และพลังงานในวันนั้นได้จริง ทำให้ฝึกได้อย่างต่อเนื่องในระยะยาว"
    ]
  },
  {
    id: "art-doms",
    tag: "Recovery",
    readTime: "3 นาที",
    date: "Recovery Note",
    title: "ปวดกล้ามเนื้อหลังเล่นเวท (DOMS) ควรพัก หรือซ้อมต่อ?",
    excerpt:
      "อาการปวดตึงหลังออกกำลังกาย 24–48 ชั่วโมงเกิดจากอะไร และวิธีดูแลตัวเองให้ฟื้นตัวเร็วขึ้นด้วย Active Recovery และ Sports Massage",
    content: [
      "DOMS (Delayed Onset Muscle Soreness) คืออาการปวดตึงกล้ามเนื้อที่มักเกิดขึ้น 12–24 ชั่วโมงหลังการฝึกที่หนักหรือท่าใหม่ที่ไม่คุ้นเคย และมักพีคในช่วง 24–72 ชั่วโมง",
      "ความเข้าใจผิดที่พบบ่อยคือ 'ต้องปวดมากถึงจะกล้ามขึ้น' จริงๆ แล้วอาการปวดไม่ได้เป็นตัวชี้วัดคุณภาพการฝึกเสมอไป หากปวดเพียงเล็กน้อยถึงปานกลาง คุณสามารถทำ Active Recovery เช่น เดินเบาๆ ยืดเหยียด หรือฝึกกล้ามเนื้อกลุ่มอื่นได้",
      "การนอนให้พอ (7–9 ชั่วโมง), การได้รับโปรตีนเพียงพอ และการนวด Sports Massage แบบปรับแรงกดที่เหมาะสม ล้วนช่วยบรรเทาความรู้สึกตึงล้าและทำให้คุณกลับมาเคลื่อนไหวได้สบายตัวขึ้น"
    ]
  },
  {
    id: "art-protein",
    tag: "Nutrition & Lifestyle",
    readTime: "4 นาที",
    date: "Nutrition Note",
    title: "กินโปรตีนเท่าไหร่ดี? สรุปตัวเลขที่ใช้งานได้จริงสำหรับคนทั่วไปและคนออกกำลังกาย",
    excerpt:
      "สรุปปริมาณโปรตีนที่เหมาะสมตามเป้าหมาย ลดไขมัน เพิ่มกล้ามเนื้อ และดูแลสุขภาพ พร้อมวิธีแบ่งมื้อแบบไม่ยุ่งยาก",
    content: [
      "โปรตีนไม่ได้สำคัญแค่กับนักเพาะกาย แต่เป็นสารอาหารหลักในการซ่อมแซมกล้ามเนื้อ รักษามวลกายในช่วงลดไขมัน และช่วยให้อิ่มท้องได้นานขึ้น",
      "แนวทางอ้างอิงจากงานวิจัยด้านโภชนาการกีฬา: สำหรับผู้ที่ออกกำลังกายสม่ำเสมอ เป้าหมายที่เหมาะสมอยู่ที่ 1.6 – 2.2 กรัม ต่อน้ำหนักตัว 1 กิโลกรัมต่อวัน (เช่น หนัก 65 กก. ควรกินราว 105–130 กรัม/วัน)",
      "เคล็ดลับที่ทำได้จริง: แบ่งโปรตีนออกเป็น 3–4 มื้อ มื้อละประมาณ 25–35 กรัม จะช่วยให้ร่างกายนำไปใช้สังเคราะห์โปรตีนกล้ามเนื้อ (MPS) ได้อย่างมีประสิทธิภาพและไม่รู้สึกอึดอัดท้อง"
    ]
  }
];
