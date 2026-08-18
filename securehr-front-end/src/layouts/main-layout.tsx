// src/layouts/MainLayout.tsx
import { Outlet } from "react-router-dom"
import { SharedHeader } from "@/components/primary-header"
import { authService } from "@/service/auth-service"


interface MainLayoutProps {
  userRole: "super_admin" | "admin" | "user"
}

export default function MainLayout({ userRole }: MainLayoutProps) {
  const authUser = authService.getCurrentUser()

  const currentUser = authUser
    ? {
        id: 0,
        name: `${authUser.firstName} ${authUser.lastName}`.trim(),
        email: authUser.email,
        role: authUser.userRole,
        avatar: "/avatars/user-1.jpg",
        notifications: 0,
      }
    : undefined

  const resolvedRole = (authUser?.userRole as MainLayoutProps["userRole"]) ?? userRole

  return (
    <div className="min-h-screen bg-gray-50">
      <SharedHeader userRole={resolvedRole} currentUser={currentUser} />
      <main
        className="min-w-0 overflow-x-hidden p-6 transition-[margin-left] duration-200 ease-in-out"
        style={{ marginLeft: "var(--sidebar-width, 16rem)" }}
      >
        <Outlet />
      </main>
    </div>
  )
}
