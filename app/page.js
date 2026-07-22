import Link from 'next/link'
import { fetchPosts } from '@/lib/api'

// Server Component — ดึงข้อมูลโดยตรงโดยไม่ต้องใช้ useEffect
export default async function Home() {
  const posts = await fetchPosts()

  return (
    <main className="max-w-4xl mx-auto px-8 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">บทความล่าสุด</h1>
        <p className="text-gray-500">อ่านบทความจากนักเขียนทุกคน</p>
      </div>

      {posts?.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-2">ยังไม่มีบทความ</p>
          <Link href="/write" className="text-indigo-600 hover:underline text-sm">
            เป็นคนแรกที่เขียนบทความ →
          </Link>
        </div>
      )}

      <div className="space-y-6">
        {posts?.map((post) => (
          <article
            key={post.id}
            className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow"
          >
            {/* Tags */}
            {post.tags?.length > 0 && (
              <div className="flex gap-2 mb-3 flex-wrap">
                {post.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full font-medium"
                  >
                    {tag.name}
                  </span>
                ))}
              </div>
            )}

            {/* Title */}
            <Link href={`/blog/${post.id}`}>
              <h2 className="text-xl font-bold text-gray-800 hover:text-indigo-600 transition-colors mb-2">
                {post.title}
              </h2>
            </Link>

            {/* Excerpt */}
            <p className="text-gray-500 text-sm leading-relaxed mb-4">
              {post.excerpt}
            </p>

            {/* Footer */}
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>โดย <span className="font-medium text-gray-600">{post.author?.name}</span></span>
              <div className="flex items-center gap-3">
                <span>💬 {post._count?.comments} ความคิดเห็น</span>
                <span>{new Date(post.createdAt).toLocaleDateString('th-TH')}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}