# 🌌 Nebula Social — Share Your Universe

**Nebula Social** คือเว็บโซเชียลมีเดียสไตล์ Premium Glassmorphism ที่พัฒนาด้วย **Next.js (App Router)**, **React 19**, และ **Prisma ORM** โดยเชื่อมต่อกับฐานข้อมูลระบบคลาวด์ **PostgreSQL (Supabase)** แอปพลิเคชันได้รับการออกแบบและทดสอบให้ทำงานแบบตอบสนอง (Responsive) อย่างสมบูรณ์บนทุกหน้าจอ ทั้งคอมพิวเตอร์ แท็บเล็ต และสมาร์ทโฟน

---

## ✨ คุณสมบัติหลัก (Key Features)

* **💎 Premium Glassmorphic UI**: การออกแบบที่สวยงาม ทันสมัย ใช้เฉดสีโปร่งแสงและเอฟเฟกต์เบลอฉากหลัง (Backdrop Blur) พร้อมลูกเล่นไฟสะท้อนขอบ (Accent Glows)
* **🎨 Custom Accent Theme**: ระบบเปลี่ยนธีมของแอปพลิเคชันได้ 4 เฉดสี (Purple, Pink, Emerald, Cyan) ดึงข้อมูลและเซฟค่าลงใน Local Storage ทันที
* **📰 Dynamic Feed**: แท็บระบบฟีดแบบ "สำหรับคุณ (For You)" และ "กำลังติดตาม (Following)" พร้อมฟังก์ชันการโพสต์ข้อความ แนบรูปภาพ ติดแฮชแท็ก (#Hashtags) กดไลค์ กดเซฟโพสต์ (Bookmarks) และแชร์ลิงก์โพสต์
* **💬 Private Chat (Direct Messages)**: ระบบแชทส่วนตัวแบบโต้ตอบกับคนที่กำลังติดตาม สามารถพิมพ์ส่งข้อความ แนบไฟล์รูปภาพ และใส่อิโมจิ โดยบนหน้าจอมือถือจะปรับ Layout ให้ขยายเต็มหน้าจอเหมือนแอปพลิเคชันแชททั่วไป
* **👤 Scrollable Edit Profile Modal**: หน้าต่างป๊อปอัปแก้ไขโปรไฟล์ของคุณ ที่มาพร้อมกับระบบครอปตัดขนาดรูปโปรไฟล์ (Image Cropper) ในตัว ปัดหน้าจอเลื่อนหน้าต่างได้อย่างอิสระบนสมาร์ทโฟน
* **⚙️ Mobile-native Settings Flow**: หน้าตั้งค่าการใช้งานที่แสดงผลเป็นเมนูลิสต์แนวตั้งอย่างสวยงามบนมือถือ พร้อมระบบย้อนกลับ (Back Button) เพื่อใช้งานแยกทีละเมนู

---

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

* **Core**: Next.js 16 (App Router + Turbopack), React 19
* **Styling**: Vanilla CSS (ระบบการดีไซน์และ Grid แบบกำหนดเอง) ร่วมกับ Lucide React Icons
* **Database ORM**: Prisma 6 (รองรับ PostgreSQL ในตัว)
* **Hosting / Database**: Vercel (Frontend) + Supabase PostgreSQL (Backend Cloud Database)

---

## 💻 วิธีการรันโปรเจกต์ในเครื่องตัวเอง (Local Development)

### 1. ติดตั้ง Dependencies
เปิด Terminal ในโฟลเดอร์โปรเจกต์นี้และติดตั้งไลบรารีที่จำเป็น:
```bash
npm install
```

### 2. ตั้งค่าไฟล์สภาพแวดล้อม (.env)
สร้างหรือแก้ไขไฟล์ `.env` ที่อยู่ในโฟลเดอร์ราก (Root) และใส่ที่อยู่ของฐานข้อมูล PostgreSQL ของคุณ (เช่น Supabase หรือ Neon):
```env
DATABASE_URL="postgres://postgres.[YOUR-PROJECT-ID]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres"
```
*(แนะนำให้ใช้พอร์ต `6543` ในโหมด Connection Pooler เพื่อเลี่ยงปัญหาการเชื่อมต่อ IPv6 ของเครือข่ายอินเทอร์เน็ตในไทย)*

### 3. บิลด์สคีมาฐานข้อมูล (Database Schema)
รันคำสั่งเหล่านี้เพื่อสร้างโมเดลฝั่งไคลเอนต์และอัปเดตตารางฐานข้อมูลจริง:
```bash
npx prisma generate
npx prisma db push
```

### 4. รัน Development Server
เปิดรันโปรเจกต์ทดสอบในเครื่อง:
```bash
npm run dev
```
เปิดบราวเซอร์เข้าเล่นได้ทันทีที่: [http://localhost:3000](http://localhost:3000)

---

## 🚀 การ Deploy ขึ้นระบบจริง (Vercel + Supabase)

โปรเจกต์นี้ได้รับการตั้งค่าและปรับปรุงไฟล์สำหรับการ Deploy ขึ้น **Vercel** และ **Supabase** ฟรีตลอดชีพเรียบร้อยแล้ว:

1. **ฐานข้อมูล (Database)**: สร้างโปรเจกต์บน [Supabase](https://supabase.com) คัดลอก Connection String (พอร์ต 6543) นำมาใส่ใน Vercel
2. **โฮสติ้ง (Frontend)**: ผูกโปรเจกต์ GitHub บน [Vercel](https://vercel.com) และใส่ตัวแปรสภาพแวดล้อม `DATABASE_URL` 
3. **การสร้างตาราง**: รันคำสั่ง `npx prisma db push` ในเครื่องตัวเองที่เชื่อมต่อไปยังคีย์ Supabase เพื่อสร้างตารางข้อมูลบน Cloud