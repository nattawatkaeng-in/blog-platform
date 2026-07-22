const BASE_URL = typeof window === 'undefined'
  ? process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  : ''

// ดึง token จาก localStorage
function getToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

// ดึง posts ทั้งหมด
export async function fetchPosts() {
  const res = await fetch(`${BASE_URL}/api/posts`, {
    cache: 'no-store'  // ไม่ cache เพราะข้อมูลเปลี่ยนบ่อย
  })
  const data = await res.json()
  return data.data
}

// ดึง post เดี่ยว
export async function fetchPost(id) {
  const res = await fetch(`${BASE_URL}/api/posts/${id}`, {
    cache: 'no-store'
  })
  const data = await res.json()
  return data.data
}

// สร้าง post ใหม่
export async function createPost(postData) {
  const res = await fetch(`${BASE_URL}/api/posts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`
    },
    body: JSON.stringify(postData)
  })
  return res.json()
}

// Register
export async function registerUser(data) {
  const res = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

// Login
export async function loginUser(data) {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return res.json()
}

// ดึง post ทั้งหมดของตัวเอง (รวม draft)
export async function fetchMyPosts() {
  const res = await fetch(`${BASE_URL}/api/posts/my`, {
    cache: 'no-store',
    headers: {
      'Authorization': `Bearer ${getToken()}`
    }
  })
  const data = await res.json()
  return data.data
}

// แก้ไข post
export async function updatePost(id, postData) {
  const res = await fetch(`${BASE_URL}/api/posts/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`
    },
    body: JSON.stringify(postData)
  })
  return res.json()
}

// ลบ post
export async function deletePost(id) {
  const res = await fetch(`${BASE_URL}/api/posts/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${getToken()}`
    }
  })
  return res.json()
}