import jwt from 'jsonwebtoken'
import { NextResponse } from 'next/server'

// สร้าง JWT token
export function generateToken(userId) {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  )
}

// ตรวจสอบ token จาก request
// เรียกฟังก์ชันเองในแต่ละ route
export function verifyToken(request) {
  try {
    // ดึง Authorization header เหมือนเดิม
    const authHeader = request.headers.get('authorization')

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null  // ไม่มี token
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    return decoded  // { userId: 1, iat: ..., exp: ... }
  } catch {
    return null  // token ผิดหรือหมดอายุ
  }
}

// สร้าง error response สำเร็จรูป — ไม่ต้องเขียนซ้ำทุกที่
export function unauthorized() {
  return NextResponse.json(
    { success: false, message: 'กรุณา login ก่อน' },
    { status: 401 }
  )
}