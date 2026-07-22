import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, unauthorized } from '@/lib/auth'

// GET /api/posts — ดึง post ทั้งหมดที่ published แล้ว (ทุกคนเห็น)
export async function GET() {
  try {
    const posts = await prisma.post.findMany({
      where: { published: true },  // แสดงเฉพาะที่ publish แล้ว
      orderBy: { createdAt: 'desc' },
      include: {
        // include ดึง relation มาพร้อมกัน
        author: {
          select: { id: true, name: true }  // เอาแค่ id กับ name ไม่เอา password
        },
        tags: true,
        // นับจำนวน comment แต่ไม่ดึงเนื้อหามา เพราะหน้า list ไม่ต้องแสดง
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

// POST /api/posts — สร้าง post ใหม่ (ต้อง login)
export async function POST(request) {
  try {
    const decoded = verifyToken(request)
    if (!decoded) return unauthorized()

    const { title, content, excerpt, coverImage, published, tags } = await request.json()

    if (!title || !content) {
      return NextResponse.json(
        { success: false, message: 'กรุณาใส่ชื่อและเนื้อหาบทความ' },
        { status: 400 }
      )
    }

    // จัดการ Tags — ถ้า tag ยังไม่มีใน database ให้สร้างใหม่
    // ถ้ามีแล้วให้เชื่อมกับ post นี้เลย
    // upsert = update ถ้ามีอยู่แล้ว, insert ถ้ายังไม่มี
    const tagConnections = tags?.length ? {
      connectOrCreate: tags.map(tagName => ({
        where: { name: tagName },
        create: { name: tagName }
      }))
    } : undefined

    const post = await prisma.post.create({
      data: {
        title,
        content,
        excerpt: excerpt || content.substring(0, 150) + '...',
        coverImage,
        published: published ?? false,
        authorId: decoded.userId,
        tags: tagConnections
      },
      include: {
        author: { select: { id: true, name: true } },
        tags: true
      }
    })

    return NextResponse.json({ success: true, data: post }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    )
  }
}