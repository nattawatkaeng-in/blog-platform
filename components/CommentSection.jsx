"use client"
import { useState } from 'react'
import { useAuth } from '@/context/useAuth'

export default function CommentSection({ postId, initialComments }) {
  const [comments, setComments] = useState(initialComments || [])
  const [content, setContent] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { user } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    setIsLoading(true)

    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ content })
      })
      const data = await res.json()
      if (data.success) {
        // เพิ่ม comment ใหม่เข้าไปใน list โดยไม่ต้อง refresh หน้า
        setComments([{ ...data.data, author: user }, ...comments])
        setContent('')
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-800 mb-6">
        ความคิดเห็น ({comments.length})
      </h2>

      {/* ฟอร์มเพิ่ม comment — แสดงเฉพาะเมื่อ login */}
      {user ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="แสดงความคิดเห็น..."
            rows={3}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none mb-2"
          />
          <button
            type="submit"
            disabled={isLoading || !content.trim()}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {isLoading ? 'กำลังส่ง...' : 'ส่งความคิดเห็น'}
          </button>
        </form>
      ) : (
        <p className="text-sm text-gray-500 mb-8">
          <a href="/login" className="text-indigo-600 hover:underline">Login</a> เพื่อแสดงความคิดเห็น
        </p>
      )}

      {/* List comments */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xs">
                {comment.author?.name[0].toUpperCase()}
              </div>
              <span className="text-sm font-medium text-gray-700">{comment.author?.name}</span>
              <span className="text-xs text-gray-400">
                {new Date(comment.createdAt).toLocaleDateString('th-TH')}
              </span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">{comment.content}</p>
          </div>
        ))}
        {comments.length === 0 && (
          <p className="text-gray-400 text-sm text-center py-8">ยังไม่มีความคิดเห็น เป็นคนแรกได้เลย!</p>
        )}
      </div>
    </div>
  )
}