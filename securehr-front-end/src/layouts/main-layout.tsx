// src/layouts/MainLayout.tsx
import { Outlet, useLocation } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { SharedHeader } from "@/components/primary-header"
import { authService } from "@/service/auth-service"
import { canOpen, isUserRole, type UserRole } from "@/lib/access-control"

interface MainLayoutProps {
  userRole: UserRole
}

export default function MainLayout({ userRole }: MainLayoutProps) {
  const { t } = useTranslation("common")
  const { pathname } = useLocation()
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
      {/* The bar is sticky and stays in the flow, so the page needs no offset. */}
      <main className="min-w-0 overflow-x-hidden p-4 sm:p-6">
        {canOpen(resolvedRole, pathname) ? (
          <Outlet />
        ) : (
          <div role="alert" className="mx-auto mt-16 max-w-md text-center">
            <h1 className="text-xl font-semibold">{t("Accès refusé")}</h1>
            <p className="mt-2 text-muted-foreground">{t("Votre rôle ne donne pas accès à cet écran.")}</p>
          </div>
        )}
      </main>
    </div>
  )
}
