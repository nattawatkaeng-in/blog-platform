import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, unauthorized } from '@/lib/auth'

export async function GET(request, { params }) {
  try {
    const { id: rawId } = await params
    const id = parseInt(rawId)

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, bio: true } },
        tags: true,
        comments: {
          include: {
            author: { select: { id: true, name: true } }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!post) {
      return NextResponse.json(
        { success: false, message: 'ไม่พบบทความนี้' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: post })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    )
  }
}

export async function PUT(request, { params }) {
  try {
    const decoded = verifyToken(request)
    if (!decoded) return unauthorized()

    const { id: rawId } = await params
    const id = parseInt(rawId)
    const body = await request.json()

    const post = await prisma.post.findUnique({ where: { id } })
    if (!post) {
      return NextResponse.json(
        { success: false, message: 'ไม่พบบทความ' },
        { status: 404 }
      )
    }
    if (post.authorId !== decoded.userId) {
      return NextResponse.json(
        { success: false, message: 'ไม่มีสิทธิ์แก้ไขบทความนี้' },
        { status: 403 }
      )
    }

    const updated = await prisma.post.update({
      where: { id },
      data: {
        title: body.title,
        content: body.content,
        excerpt: body.excerpt,
        coverImage: body.coverImage,
        published: body.published,
      },
      include: {
        author: { select: { id: true, name: true } },
        tags: true
      }
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    )
  }
}

export async function DELETE(request, { params }) {
  try {
    const decoded = verifyToken(request)
    if (!decoded) return unauthorized()

    const { id: rawId } = await params
    const id = parseInt(rawId)

    const post = await prisma.post.findUnique({ where: { id } })
    if (!post) {
      return NextResponse.json(
        { success: false, message: 'ไม่พบบทความ' },
        { status: 404 }
      )
    }
    if (post.authorId !== decoded.userId) {
      return NextResponse.json(
        { success: false, message: 'ไม่มีสิทธิ์ลบบทความนี้' },
        { status: 403 }
      )
    }

    await prisma.post.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'ลบบทความเรียบร้อยแล้ว' })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    )
  }
}