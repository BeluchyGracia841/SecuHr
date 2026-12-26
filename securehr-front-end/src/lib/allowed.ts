import { can, isUserRole, type Permission } from "@/lib/access-control"
import { authService } from "@/service/auth-service"

/** Whether the signed-in user may do `permission`. */
export const allowed = (permission: Permission): boolean => {
  const role = authService.getCurrentUser()?.userRole
  return isUserRole(role) && can(role, permission)
}
