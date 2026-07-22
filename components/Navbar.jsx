"use client"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/useAuth'
import { useRouter } from 'next/navigation'

export default function Navbar() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  // รอให้ render บน client เสร็จก่อนค่อยแสดง auth state
  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  return (
    <nav className="bg-white border-b border-gray-100 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
      <Link href="/" className="text-xl font-bold text-indigo-600">
        BlogPlatform
      </Link>

      <div className="flex items-center gap-4">
        {/* ถ้ายัง mount ไม่เสร็จ ไม่แสดงอะไรใน auth section ก่อน */}
        {mounted && (
          user ? (
            <>
              <span className="text-sm text-gray-600">สวัสดี, {user.name}</span>
              <Link
                href="/dashboard"
                className="text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                บทความของฉัน
              </Link>
              <Link
                href="/write"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition-colors"
              >
                + เขียนบทความ
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm text-gray-500 hover:text-red-500 transition-colors"
              >
                ออกจากระบบ
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-gray-600 hover:text-gray-800">
                Login
              </Link>
              <Link
                href="/register"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition-colors"
              >
                สมัครสมาชิก
              </Link>
            </>
          )
        )}
      </div>
    </nav>
  )
}