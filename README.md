# CoachHub — Web App (GitHub Pages + Google Sheet Backend)

เว็บแอปจัดการลูกค้า Personal Training (วิ่ง / เวทเทรนนิ่ง / นวดกีฬา / ลดน้ำหนัก) พร้อมลิงก์ส่วนตัวสำหรับแชร์ลูกค้าทาง LINE

- **หน้าเว็บ (Frontend):** โฮสต์ฟรีบน **GitHub Pages** ได้ลิงก์สวยสั้น ไม่มีแถบเตือน Google และติดตั้งเป็นไอคอนแอปบนมือถือ (PWA) ได้
- **ฐานข้อมูล & รูปภาพ (Backend):** เก็บข้อมูลส่วนตัวทั้งหมดใน **Google Sheet** และ **Google Drive** ของโค้ชเอง (ไม่มีข้อมูลลูกค้าเก็บใน GitHub Repository นี้)

---

## โครงสร้างไฟล์ในโฟลเดอร์นี้ (ปลอดภัยสำหรับ Public Repo 100%)
- `index.html` — หน้าเว็บแอปหลัก (เชื่อมต่อไปยัง Google Apps Script API ของคุณ)
- `manifest.json` — ตั้งค่า PWA สำหรับ Add to Home Screen บน iPhone / Android
- `.gitignore` — ป้องกันการอัปโหลดไฟล์ Excel / CSV / ข้อมูลส่วนตัวขึ้น GitHub

---

## วิธีเอาขึ้น GitHub Pages (ทำครั้งเดียว 2 นาที)

### ขั้นที่ 1: อัปเดต `Code.gs` ใน Apps Script (เปิดรับคำสั่งจาก GitHub Pages)
1. เปิด Google Sheet กลาง **CoachHub_MasterDB** → เมนู **ส่วนขยาย (Extensions) → Apps Script**
2. เปิดไฟล์ **`Code.gs`** → กด `Cmd+A` → `Delete` → วางโค้ดล่าสุดจากไฟล์ `coach-hub/Code.gs` → กด **`Cmd+S`**
3. กด **ทำให้ใช้งานได้ (Deploy) → จัดการการทำให้ใช้งานได้ → รูปดินสอ ✏️ ตรงรายการ `..._kPA/exec` → เปลี่ยนเป็น "เวอร์ชันใหม่" → กด ทำให้ใช้งานได้**

### ขั้นที่ 2: อัปโหลดขึ้น GitHub (เลือกได้ 2 แบบ)

**แบบ A: สร้าง Repo ใหม่แยกเฉพาะแอพโค้ช (แนะนำ)**
1. ไปที่ https://github.com/new → ตั้งชื่อ Repo เช่น **`coach-hub`** → เลือก **Public** → กด **Create repository**
2. กด **uploading an existing file** → ลากไฟล์ทั้งหมดในโฟลเดอร์ `coach-hub-github` (`index.html`, `manifest.json`, `.gitignore`, `README.md`) วางลงไป → กด **Commit changes**
3. ไปที่ **Settings → Pages → Branch: `main` / `/ (root)` → กด Save**
4. รอประมาณ 1 นาที จะได้ลิงก์สวยๆ พร้อมใช้งาน:
   - หน้าโค้ช: `https://<username>.github.io/coach-hub/`
   - ลิงก์ส่วนตัวลูกค้า: `https://<username>.github.io/coach-hub/?client=<token>` *(กดปุ่ม `🔗 ลิงก์ลูกค้า` หรือ `📤 LINE` ในเว็บ ระบบจะสร้างลิงก์ GitHub Pages นี้ให้เองอัตโนมัติ!)*

**แบบ B: ใส่รวมใน Repo เว็บหลัก `baytislab` ของคุณ**
- สร้างโฟลเดอร์ชื่อ `coach` ใน Repo เว็บหลัก แล้วอัปโหลดไฟล์ `index.html` และ `manifest.json` เข้าไป → จะเปิดใช้งานได้ที่ `https://<username>.github.io/<repo-เว็บหลัก>/coach/` ทันทีครับ
