// src/layouts/MainLayout.tsx
import { Outlet } from "react-router-dom"
import { SharedHeader } from "@/components/primary-header"
import { authService } from "@/service/auth-service"
import { isUserRole, type UserRole } from "@/lib/access-control"

interface MainLayoutProps {
  userRole: UserRole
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

  // The role comes from the JWT the backend issued; fall back to the prop only
  // when it is missing or is not one of the roles of the spec.
  const resolvedRole: UserRole = isUserRole(authUser?.userRole)
    ? authUser.userRole
    : userRole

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
