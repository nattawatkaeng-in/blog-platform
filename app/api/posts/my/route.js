import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, unauthorized } from '@/lib/auth'

// GET /api/posts/my — ดึง post ทั้งหมดของ user ที่ login อยู่
// รวมทั้ง draft และ published
export async function GET(request) {
  try {
    const decoded = verifyToken(request)
    if (!decoded) return unauthorized()

    const posts = await prisma.post.findMany({
      where: { authorId: decoded.userId },  // ไม่กรอง published เพราะอยากเห็นทั้งหมด
      orderBy: { createdAt: 'desc' },
      include: {
        tags: true,
        _count: { select: { comments: true } }
      }
    })

    return NextResponse.json({ success: true, data: posts })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    )
  }
}