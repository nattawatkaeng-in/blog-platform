import { PrismaClient } from '@prisma/client'

// Next.js รัน development mode จะ hot-reload บ่อย
// ถ้าสร้าง PrismaClient ใหม่ทุกครั้งจะเปิด connection เยอะเกินไปจน error
// globalThis คือ object ที่อยู่ได้ข้ามการ reload
const globalForPrisma = globalThis

const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma