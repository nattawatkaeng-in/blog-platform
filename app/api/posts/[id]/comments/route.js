import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, unauthorized } from '@/lib/auth'

export async function POST(request, { params }) {
  try {
    const decoded = verifyToken(request)
    if (!decoded) return unauthorized()

    const { id: rawId } = await params
    const postId = parseInt(rawId)
    const { content } = await request.json()

    if (!content?.trim()) {
      return NextResponse.json(
        { success: false, message: 'กรุณาใส่ความคิดเห็น' },
        { status: 400 }
      )
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        postId,
        authorId: decoded.userId
      },
      include: {
        author: { select: { id: true, name: true } }
      }
    })

    return NextResponse.json({ success: true, data: comment }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    )
  }
}