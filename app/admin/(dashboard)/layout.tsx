// app/(admin)/layout.tsx — Admin shell with sidebar navigation

import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { AdminNav } from '@/components/admin/AdminNav'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')

  return (
    <div className="admin-layout">
      <AdminNav user={session.user} />
      <div className="flex flex-col min-h-screen">
        <main
          className="flex-1 p-4 lg:p-8"
          style={{
            background: 'var(--color-cool-white)',
            // On mobile, offset for the fixed top bar (56px)
            paddingTop: 'calc(56px + 1rem)',
          }}
        >
          {/* Remove mobile top-bar offset on desktop */}
          <style>{`
            @media (min-width: 1024px) {
              [data-admin-main] { padding-top: 2rem !important; }
            }
          `}</style>
          <div data-admin-main style={{ display: 'contents' }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}