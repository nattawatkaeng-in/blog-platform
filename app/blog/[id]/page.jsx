import { fetchPost } from '@/lib/api'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import CommentSection from '@/components/CommentSection'

// Server Component — ดึงข้อมูลบน server โดยตรง
export default async function BlogPost({ params }) {
  const { id } = await params 
  const post = await fetchPost(id)

  // ถ้าหา post ไม่เจอ Next.js จะแสดงหน้า 404 อัตโนมัติ
  if (!post) notFound()

  return (
    <main className="max-w-3xl mx-auto px-8 py-12">
      {/* Tags */}
      {post.tags?.length > 0 && (
        <div className="flex gap-2 mb-4 flex-wrap">
          {post.tags.map((tag) => (
            <span key={tag.id} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full font-medium">
              {tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <h1 className="text-3xl font-bold text-gray-800 mb-4">{post.title}</h1>

      {/* Author + Date */}
      <div className="flex items-center gap-3 mb-8 pb-8 border-b border-gray-100">
        <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-sm">
          {post.author?.name[0].toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700">{post.author?.name}</p>
          <p className="text-xs text-gray-400">
            {new Date(post.createdAt).toLocaleDateString('th-TH', {
              year: 'numeric', month: 'long', day: 'numeric'
            })}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="prose prose-gray max-w-none mb-12">
        {/* แสดงเนื้อหาแบบ plain text ก่อน */}
        {post.content.split('\n').map((paragraph, i) => (
          <p key={i} className="text-gray-700 leading-relaxed mb-4">{paragraph}</p>
        ))}
      </div>

      {/* Comments — Client Component */}
      <CommentSection postId={post.id} initialComments={post.comments} />

      <div className="mt-8 pt-8 border-t border-gray-100">
        <Link href="/" className="text-indigo-600 hover:underline text-sm">
          ← กลับหน้าหลัก
        </Link>
      </div>
    </main>
  )
}