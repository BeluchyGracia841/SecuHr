import { Navigate, Outlet, useLocation } from "react-router-dom"
import { authService } from "@/service/auth-service"

export default function ProtectedRoute() {
  const location = useLocation()

  if (!authService.isAuthenticated()) {
    return <Navigate to="/auth/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
