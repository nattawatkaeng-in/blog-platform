"use client"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/useAuth'
import { fetchMyPosts, deletePost } from '@/lib/api'

export default function Dashboard() {
  const [posts, setPosts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // ถ้ายังไม่ login ให้ redirect ไป login
    if (!user) {
      router.push('/login')
      return
    }
    loadPosts()
  }, [user])

  const loadPosts = async () => {
    setIsLoading(true)
    try {
      const data = await fetchMyPosts()
      setPosts(data || [])
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id, title) => {
    // ขอยืนยันก่อนลบ
    if (!confirm(`ต้องการลบบทความ "${title}" ใช่ไหม?`)) return

    try {
      const res = await deletePost(id)
      if (res.success) {
        // ลบออกจาก state โดยไม่ต้อง reload หน้า
        setPosts(posts.filter(p => p.id !== id))
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handlePublishToggle = async (post) => {
    // toggle published — ถ้า published อยู่ให้เปลี่ยนเป็น draft และกลับกัน
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ published: !post.published })
      })
      const data = await res.json()
      if (data.success) {
        // อัปเดต state เฉพาะ post ที่เปลี่ยน
        setPosts(posts.map(p => p.id === post.id ? { ...p, published: !p.published } : p))
      }
    } catch (error) {
      console.error(error)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const published = posts.filter(p => p.published)
  const drafts = posts.filter(p => !p.published)

  return (
    <main className="max-w-4xl mx-auto px-8 py-12">
      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">บทความของฉัน</h1>
          <p className="text-gray-500 text-sm mt-1">
            {published.length} เผยแพร่แล้ว · {drafts.length} draft
          </p>
        </div>
        <Link
          href="/write"
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition-colors"
        >
          + เขียนบทความใหม่
        </Link>
      </div>

      {posts.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-2">ยังไม่มีบทความ</p>
          <Link href="/write" className="text-indigo-600 hover:underline text-sm">
            เขียนบทความแรกได้เลย →
          </Link>
        </div>
      )}

      {/* Draft section */}
      {drafts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Drafts ({drafts.length})
          </h2>
          <div className="space-y-3">
            {drafts.map(post => (
              <PostRow
                key={post.id}
                post={post}
                onDelete={handleDelete}
                onPublishToggle={handlePublishToggle}
              />
            ))}
          </div>
        </div>
      )}

      {/* Published section */}
      {published.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            เผยแพร่แล้ว ({published.length})
          </h2>
          <div className="space-y-3">
            {published.map(post => (
              <PostRow
                key={post.id}
                post={post}
                onDelete={handleDelete}
                onPublishToggle={handlePublishToggle}
              />
            ))}
          </div>
        </div>
      )}
    </main>
  )
}

// Component แสดงแต่ละ post row — แยกออกมาเพื่อให้โค้ดอ่านง่าย
function PostRow({ post, onDelete, onPublishToggle }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4">
      {/* Status badge */}
      <span className={`text-xs px-2 py-1 rounded-full font-medium shrink-0 ${
        post.published
          ? 'bg-green-50 text-green-600'
          : 'bg-yellow-50 text-yellow-600'
      }`}>
        {post.published ? 'เผยแพร่แล้ว' : 'Draft'}
      </span>

      {/* Title และ meta */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-800 truncate">{post.title}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          {new Date(post.createdAt).toLocaleDateString('th-TH')}
          {' · '}💬 {post._count?.comments} ความคิดเห็น
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 shrink-0">
        {/* ปุ่ม publish/unpublish */}
        <button
          onClick={() => onPublishToggle(post)}
          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
            post.published
              ? 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100'
              : 'bg-green-50 text-green-600 hover:bg-green-100'
          }`}
        >
          {post.published ? 'เปลี่ยนเป็น Draft' : 'เผยแพร่'}
        </button>

        {/* ปุ่มแก้ไข */}
        <Link
          href={`/edit/${post.id}`}
          className="text-xs px-3 py-1.5 rounded-lg font-medium bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors"
        >
          แก้ไข
        </Link>

        {/* ปุ่มดู (เฉพาะที่ published) */}
        {post.published && (
          <Link
            href={`/blog/${post.id}`}
            className="text-xs px-3 py-1.5 rounded-lg font-medium bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
          >
            ดู
          </Link>
        )}

        {/* ปุ่มลบ */}
        <button
          onClick={() => onDelete(post.id, post.title)}
          className="text-xs px-3 py-1.5 rounded-lg font-medium bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
        >
          ลบ
        </button>
      </div>
    </div>
  )
}