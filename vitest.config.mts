import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // รองรับ path alias `@/*` จาก tsconfig.json แบบ native (แทน vite-tsconfig-paths)
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    include: ['__tests__/**/*.test.{ts,tsx}', 'src/**/*.test.{ts,tsx}'],
    // Testing Library ผูก cleanup อัตโนมัติผ่าน afterEach แบบ global เท่านั้น
    // ถ้าไม่เปิด globals แต่ละ test จะเห็น DOM ที่ค้างมาจาก test ก่อนหน้า
    globals: true,
  },
})
