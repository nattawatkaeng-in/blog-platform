import { AuthProvider } from '@/context/AuthProvider'
import Navbar from '@/components/Navbar'
import './globals.css'

export const metadata = {
  title: 'Blog Platform',
  description: 'แพลตฟอร์มบล็อกสำหรับทุกคน',
}

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body className="bg-gray-50 min-h-screen">
        <AuthProvider>
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}