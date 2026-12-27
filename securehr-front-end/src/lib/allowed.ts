import type { ReactNode } from "react"
import { can, canOpen, isUserRole, type Permission } from "@/lib/access-control"
import { authService } from "@/service/auth-service"

/** Whether the signed-in user may do `permission`. */
export const allowed = (permission: Permission): boolean => {
  const role = authService.getCurrentUser()?.userRole
  return isUserRole(role) && can(role, permission)
}

/** Shows a button only to those who may open the screen it leads to. */
export const IfCanOpen = ({ path, children }: { path: string; children: ReactNode }): ReactNode => {
  const role = authService.getCurrentUser()?.userRole
  return isUserRole(role) && canOpen(role, path) ? children : null
}
