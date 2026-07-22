"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/useAuth'
import { createPost } from '@/lib/api'

export default function Write() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState('')        // รับเป็น string "React, Next.js"
  const [published, setPublished] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const { user } = useAuth()
  const router = useRouter()

  // ถ้ายังไม่ login ให้ redirect ไป login
  if (!user) {
    router.push('/login')
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      // แปลง string "React, Next.js" → array ["React", "Next.js"]
      const tagArray = tags
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0)

      const res = await createPost({
        title,
        content,
        published,
        tags: tagArray
      })

      if (!res.success) {
        setError(res.message)
        return
      }

      // หลังสร้างสำเร็จพาไปดูบทความที่เพิ่งสร้าง
      router.push(`/blog/${res.data.id}`)
    } catch {
      setError('เกิดข้อผิดพลาด ลองใหม่อีกครั้ง')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-8 py-12">
      <h1 className="text-2xl font-bold text-gray-800 mb-8">เขียนบทความใหม่</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">ชื่อบทความ *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="ชื่อบทความที่น่าสนใจ..."
            required
            className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">เนื้อหา *</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="เขียนเนื้อหาที่นี่..."
            required
            rows={12}
            className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            Tags <span className="text-gray-400 font-normal">(คั่นด้วยจุลภาค)</span>
          </label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="React, Next.js, JavaScript"
            className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="published"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="w-4 h-4 text-indigo-600"
          />
          <label htmlFor="published" className="text-sm text-gray-700">
            เผยแพร่ทันที <span className="text-gray-400">(ถ้าไม่ tick จะบันทึกเป็น draft)</span>
          </label>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isLoading}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {isLoading ? 'กำลังบันทึก...' : published ? 'เผยแพร่บทความ' : 'บันทึก Draft'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="border border-gray-200 text-gray-600 px-6 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition-colors"
          >
            ยกเลิก
          </button>
        </div>
      </form>
    </main>
  )
}