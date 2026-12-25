# การตั้งค่าระบบออนไลน์

รุ่นพัฒนา ใช้ Firebase โปรเจกต์ทดสอบว่างก่อน ข้อมูลเดิมใน school-brawler มี schema และชื่อบัญชีภายในต่างกัน ยังไม่มีเครื่องมือ migration อัตโนมัติ

1. สร้าง Firebase Realtime Database, Storage และเปิด Authentication แบบ Email/Password ฝั่ง API จะแปลงชื่อเป็นชื่อบัญชีภายใน ผู้เล่นไม่กรอกอีเมล
2. ติดตั้ง Node.js 22 หรือ 24 แล้วรัน npm ci ในโฟลเดอร์โปรเจกต์
3. ดู server/.env.example ตั้งค่าผ่าน environment ของเซิร์ฟเวอร์ เก็บ service account และไฟล์ environment ไว้นอกโฟลเดอร์สาธารณะ ห้ามตั้ง DSF_SANDBOX ในเครื่องจริง
4. ตรวจ database.rules.json และ storage.rules ฝั่งเบราว์เซอร์เข้าถึงข้อมูลผ่าน API เท่านั้น ตั้งค่า Firebase rules และสิทธิ์ของ service account ในโปรเจกต์ทดสอบ
5. รัน npm run server หรือ node --env-file=/path/to/private.env server/index.js ตั้ง HTTPS reverse proxy ให้ส่ง /api/ และ WebSocket /play ไปยังพอร์ต API กำหนด ALLOWED_ORIGIN ตรงกับต้นทาง frontend แบบไม่มี path
6. กำหนด SERVER_URL ใน config.js เป็น HTTPS origin ของ API เผยแพร่เฉพาะ index.html, style.css, config.js, js/, .nojekyll และ assets/ เมื่อมีสื่อ บน GitHub Pages หรือ static host
7. ลงทะเบียนบัญชีผู้ดูแล ตั้ง ADMIN_USERNAME แล้วรัน npm run admin ในสภาพแวดล้อมที่กำหนดตัวแปรแล้ว เข้าระบบใหม่โดยใช้ปุ่ม Admin
8. ทดสอบธุรกรรม การเชื่อมต่อหลุด การอัปโหลด สิทธิ์ และการคืนข้อมูลสำรองบน staging ก่อนเปิดระบบ

ห้องและการจำลองสนามอยู่ในหน่วยความจำของ API หนึ่งโปรเซส รุ่นนี้ยังไม่มีการย้ายห้องระหว่างหลายเซิร์ฟเวอร์ การหยุด API กลางเกมทำให้ห้องหาย การหมดอายุ token ต้องล็อกอินใหม่
การปิด flag มีผลกับรายการใหม่ ห้องที่เริ่มแล้วเก็บ configuration ตอนเริ่ม ควรปิดรับห้องก่อนเปลี่ยนกติกาเดิมพัน
