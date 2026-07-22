# Blog Platform 📝

A full-stack blog platform built with Next.js, PostgreSQL, and Prisma — deployed on Vercel with JWT authentication, draft system, and comment support.

> **Live Demo:** [blog-platform-lyart-phi.vercel.app](https://blog-platform-lyart-phi.vercel.app) &nbsp;|&nbsp; **Demo Video:** [youtu.be/FiXrHNA3IcA](https://youtu.be/FiXrHNA3IcA)

---

## Features

- **JWT Authentication** — Register, Login, secure logout
- **Write & Publish** — Rich text posts with tag support
- **Draft System** — Save drafts before publishing, toggle publish/unpublish anytime
- **Comment System** — Authenticated users can comment on any post
- **Author Dashboard** — Manage all your posts (edit, delete, publish/unpublish)
- **Tag System** — Many-to-many tagging with auto-create
- **Per-user Authorization** — Users can only edit/delete their own posts
- **Responsive UI** — Works on desktop and mobile

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 (App Router) | Full-stack framework — Frontend + Backend in one |
| Tailwind CSS | Utility-first styling |
| PostgreSQL | Relational database |
| Prisma ORM | Type-safe database queries + migrations |
| JWT + bcryptjs | Authentication and password hashing |
| Vercel | Hosting with auto-deploy on push |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                  Vercel (Single Deployment)          │
│                                                      │
│   Next.js App                                        │
│   ├── app/page.jsx          ← Home (Server Component)│
│   ├── app/blog/[id]/        ← Post detail + comments │
│   ├── app/write/            ← Write new post         │
│   ├── app/edit/[id]/        ← Edit post              │
│   ├── app/dashboard/        ← Manage your posts      │
│   ├── app/login/            ← Login page             │
│   ├── app/register/         ← Register page          │
│   └── app/api/              ← API Routes (Backend)   │
│       ├── auth/register     ← POST /api/auth/register│
│       ├── auth/login        ← POST /api/auth/login   │
│       ├── posts/            ← GET, POST /api/posts   │
│       ├── posts/[id]/       ← GET, PUT, DELETE       │
│       ├── posts/[id]/comments ← POST comment         │
│       └── posts/my/         ← GET own posts          │
└──────────────────────────┬──────────────────────────┘
                           │  Prisma ORM
                           ▼
┌─────────────────────────────────────────────────────┐
│               PostgreSQL Database                    │
│                                                      │
│   User ──< Post ──< Comment                         │
│   User ──< Comment                                   │
│   Post >──< Tag  (Many-to-Many)                     │
└─────────────────────────────────────────────────────┘
```

---

## Key Concept: Server vs Client Components

This project uses Next.js App Router which introduces two types of components:

**Server Components** (default) — render on the server, can fetch data directly:
```jsx
// app/page.jsx — no "use client" needed
export default async function Home() {
  const posts = await fetchPosts()  // runs on server
  return <div>{posts.map(...)}</div>
}
```

**Client Components** — for interactivity (useState, onClick):
```jsx
"use client"
export default function CommentSection() {
  const [comments, setComments] = useState([])
  // ...
}
```

---

## Database Schema

```prisma
model User {
  id        Int       @id @default(autoincrement())
  email     String    @unique
  password  String    // bcrypt hashed
  name      String
  bio       String?
  createdAt DateTime  @default(now())
  posts     Post[]
  comments  Comment[]
}

model Post {
  id         Int       @id @default(autoincrement())
  title      String
  content    String
  excerpt    String?
  coverImage String?
  published  Boolean   @default(false)  // draft system
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt
  authorId   Int
  author     User      @relation(fields: [authorId], references: [id])
  comments   Comment[]
  tags       Tag[]     @relation("PostTags")
}

model Comment {
  id        Int      @id @default(autoincrement())
  content   String
  createdAt DateTime @default(now())
  postId    Int
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  authorId  Int
  author    User     @relation(fields: [authorId], references: [id])
}

model Tag {
  id    Int    @id @default(autoincrement())
  name  String @unique
  posts Post[] @relation("PostTags")
}
```

---

## API Endpoints

### Auth (Public)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create new account |
| `POST` | `/api/auth/login` | Login and receive JWT token |

### Posts (Public)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/posts` | Get all published posts |
| `GET` | `/api/posts/:id` | Get single post with comments |

### Posts (Protected — requires JWT)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/posts` | Create new post |
| `PUT` | `/api/posts/:id` | Update post (owner only) |
| `DELETE` | `/api/posts/:id` | Delete post (owner only) |
| `GET` | `/api/posts/my` | Get all own posts (incl. drafts) |
| `POST` | `/api/posts/:id/comments` | Add comment |

---

## Running Locally

### Prerequisites
- Node.js v18+
- PostgreSQL
- Git

### 1. Clone the repository
```bash
git clone https://github.com/nattawatkaeng-in/blog-platform.git
cd blog-platform
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup environment variables

Create a `.env` file:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/blogplatform"
JWT_SECRET="your-secret-key-here"
JWT_EXPIRES_IN="7d"
```

### 4. Run database migrations
```bash
npx prisma migrate dev --name init
```

### 5. Start development server
```bash
npm run dev
```

Open **http://localhost:3000**

---

## Project Structure

```
blog-platform/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.js
│   │   │   └── register/route.js
│   │   └── posts/
│   │       ├── route.js           # GET all, POST new
│   │       ├── my/route.js        # GET own posts
│   │       └── [id]/
│   │           ├── route.js       # GET, PUT, DELETE
│   │           └── comments/route.js
│   ├── blog/[id]/page.jsx         # Post detail page
│   ├── dashboard/page.jsx         # Author dashboard
│   ├── edit/[id]/page.jsx         # Edit post page
│   ├── login/page.jsx
│   ├── register/page.jsx
│   ├── write/page.jsx
│   ├── layout.jsx                 # Root layout + Navbar
│   └── page.jsx                   # Home page
├── components/
│   ├── Navbar.jsx
│   └── CommentSection.jsx
├── context/
│   ├── AuthContext.js
│   ├── AuthProvider.jsx
│   └── useAuth.js
├── lib/
│   ├── api.js                     # Client-side fetch helpers
│   ├── auth.js                    # JWT helpers
│   └── prisma.js                  # Prisma singleton
├── prisma/
│   └── schema.prisma
└── .env                           # ← create this (not in git)
```

---

## Deployment

Deployed on **Vercel** with automatic CI/CD:
- Push to `main` → Vercel rebuilds automatically
- No separate backend server needed — Next.js handles everything

### Environment Variables on Vercel
| Key | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) |
| `NEXT_PUBLIC_BASE_URL` | Vercel deployment URL |

---

## What I Learned

- **Next.js App Router** — file-based routing, layouts, and the difference between Server and Client Components
- **Full-stack in one project** — API Routes eliminate the need for a separate backend server
- **Draft system** — boolean `published` flag to control content visibility
- **Many-to-Many relations** — Prisma's `connectOrCreate` for tag management
- **Hydration errors** — how SSR/CSR mismatches happen and how to fix them with `mounted` state
- **Relative vs absolute URLs** — why Server Components can't use `localhost` to call their own API
- **Authorization vs Authentication** — 401 (who are you?) vs 403 (you can't do this)
- **Production debugging** — using Vercel runtime logs to trace `ECONNREFUSED` errors

---

## Roadmap

- [ ] Rich text editor (Markdown or TipTap)
- [ ] Cover image upload (Cloudinary)
- [ ] Search posts by title or tag
- [ ] Author profile page
- [ ] Like / bookmark posts
- [ ] TypeScript migration

---

## License

MIT — feel free to fork and build on top of this.
