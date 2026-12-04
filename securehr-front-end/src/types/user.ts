import type { UserRole } from "@/lib/access-control"

export interface User {
  id: string
  email: string
  username: string
  role: UserRole
  branchId?: string
}