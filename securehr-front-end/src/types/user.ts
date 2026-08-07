export interface User {
  id: string
  email: string
  username: string
  role: "super_admin" | "admin" | "user"
  branchId?: string
}