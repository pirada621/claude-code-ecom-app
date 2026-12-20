# บันทึกงาน

## 2026-12-20

### ที่ทำ

- ลบ git worktree `feature-about-page` และ branch `worktree-feature-about-page` (ไม่มีงานค้างและไม่มี commit ที่ขาดจาก `main`)
- ติดตั้ง `openwiki` 0.10.1 แบบ global
- เริ่มตั้งค่า OpenWiki ของ repo นี้
  - `AGENTS.md`: เปลี่ยนคำแนะนำ OpenWiki ให้เปิดใช้เฉพาะเมื่อจำเป็น
  - `CLAUDE.md`: เปลี่ยนส่วน OpenWiki ให้อ้างอิง `AGENTS.md`
  - เพิ่ม `openwiki/INSTRUCTIONS.md`

### ค้างอยู่

- การสร้าง wiki ครั้งแรกมีสถานะ `interrupted` ในขั้น planning จึงยังไม่มี `openwiki/quickstart.md`
- `.github/workflows/openwiki-update.yml` ถูกสร้างไว้ในเครื่องแต่ยังไม่ commit: ตั้งให้รันทุกวัน 08:00 UTC (15:00 น. เวลาไทย) และตัวไฟล์ระบุเองว่าการ login แบบ `openai-chatgpt` ใช้แบบอัตโนมัติใน CI ไม่ได้ ต้องจัดการ credentials ก่อน
- โฟลเดอร์ว่าง `.claude/worktrees/feature-about-page` ยังเหลืออยู่ในเครื่อง (ตอนลบมี process อื่นใช้งานอยู่)
