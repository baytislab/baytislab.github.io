# BAYTIS LAB — Minimalist Web App, Link-in-Bio & E-Book Store

เว็บแอพใหม่สำหรับ **BAYTIS LAB (TRAIN · RECOVER · LEARN)** เขียนโค้ดใหม่ทั้งหมดแบบ Zero-Dependency (HTML5 + Modern CSS + Vanilla ES Modules) โหลดไวมากบนจอมือถือหน้า IG และ **เปิดใช้งานออนไลน์ได้ฟรี 100%** ไม่มีค่าเซิร์ฟเวอร์รายเดือน

## โครงสร้างไฟล์

- `index.html` — หน้าเว็บแอพหลัก (หน้าแรก Link-in-Bio, Train, Recover, ร้าน E-Book/IG Mini E-Book, บทความ, เครื่องคำนวณ TDEE & โปรตีน)
- `studio.html` — สตูดิโอเขียน E-Book และ IG Mini E-Book (9:16 มือถือ / A4) กด **Export เป็น PDF** เพื่อนำไปขายได้ทันที
- `js/data.js` — **ไฟล์เดียวสำหรับแก้ไขข้อมูลทั้งหมด** (เบอร์ PromptPay, ลิงก์ LINE/IG, รายการ E-Book, ราคา, บทความ)
- `js/app.js` — ระบบหน้าเว็บ ตัวอ่านตัวอย่าง E-Book หน้าสั่งซื้อ ระบบนัดหมายบริการ และตัวคำนวณ TDEE
- `css/styles.css` — ระบบดีไซน์สไตล์มินิมอล รองรับทั้งมือถือ (Bottom App Bar) และคอมพิวเตอร์
- `assets/` — โลโก้และภาพประกอบแบรนด์ BAYTIS LAB ที่บีบอัดให้โหลดเร็วแล้ว

## วิธีแก้ไขข้อมูลของคุณก่อนเปิดขายจริง

เปิดไฟล์ `js/data.js`:
1. แก้ไข `BRAND.payment.promptPayId` และ `BRAND.payment.accountName` เป็นข้อมูลรับโอนของคุณ (ฟรีค่าธรรมเนียม 0%)
2. หากต้องการใช้ลิงก์จ่ายเงินอัตโนมัติ (เช่น Gumroad, Meb, LINE Shopping) สามารถใส่ลิงก์ไว้ในช่อง `checkoutUrl` ของแต่ละเล่มได้
3. เพิ่มเล่มใหม่ได้ง่ายๆ โดยเขียนใน `studio.html` แล้วกด **"คัดลอกโค้ดลงร้าน"** นำมาวางเพิ่มใน `PRODUCTS` ใน `js/data.js`

## วิธีนำขึ้นออนไลน์ฟรี (เลือกได้ 3 วิธี)

### วิธีที่ 1: Netlify Drop (เร็วที่สุด ใช้เวลา 30 วินาที ไม่ต้องเขียนคำสั่ง)
1. ไปที่ https://app.netlify.com/drop
2. ลากโฟลเดอร์ `baytislab-web` ทั้งโฟลเดอร์ไปวางบนหน้าเว็บ
3. ได้ลิงก์เว็บใช้งานจริงฟรีทันที (ตั้งชื่อเป็น `baytislab.netlify.app` ได้ฟรีในหน้า Site Settings)

### วิธีที่ 2: GitHub Pages (ฟรีถาวร)
1. สร้าง Repository ใหม่บน GitHub (เช่น `baytislab`)
2. อัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้ขึ้นไป
3. เข้า `Settings → Pages → Branch: main → Save` จะได้ลิงก์ `https://<username>.github.io/baytislab/`

### วิธีที่ 3: Cloudflare Pages (ฟรีและโหลดเร็วทั่วโลก)
1. เข้า https://pages.cloudflare.com → Create a project → Direct Upload
2. ลากโฟลเดอร์ `baytislab-web` อัปโหลดแล้วกด Deploy

## ลิงก์พิเศษสำหรับแปะหน้า Instagram (Deep Links)

เมื่อนำเว็บขึ้นออนไลน์แล้ว สามารถใช้ลิงก์ตรงเหล่านี้แปะหน้า Bio หรือ IG Story ได้ทันที:
- หน้าหลัก (Link-in-Bio): `https://your-site.com/`
- หน้า **IG Mini E-Book ฉบับย่อ** โดยตรง: `https://your-site.com/#mini`
- หน้าบริการ Personal Training: `https://your-site.com/#train`
- หน้าบริการ Mobile Sports Massage: `https://your-site.com/#recover`
- หน้าคำนวณ TDEE & โปรตีน (ดึงคนเข้าเว็บ): `https://your-site.com/#lab`
- ลิงก์ตรงไปหน้าสั่งซื้อ E-Book รายเล่ม: กดปุ่มไอคอนแชร์มุมขวาบนของการ์ดหนังสือแต่ละเล่มได้เลย

## วิธีเปิดทดสอบบนเครื่อง Mac ของคุณ

รันคำสั่งนี้ใน Terminal:
```bash
cd /Users/baytis/.gemini/antigravity/scratch/baytislab-web
python3 -m http.server 8765
```
แล้วเปิดเบราว์เซอร์ไปที่ `http://localhost:8765` (และ `http://localhost:8765/studio.html` สำหรับสตูดิโอเขียน E-Book)
