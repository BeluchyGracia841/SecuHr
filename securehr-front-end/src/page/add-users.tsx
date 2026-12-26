"use client"
import type React from "react"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User, Mail } from "lucide-react"
import { inviteUser, type UserRole, type UserStatus } from "@/service/user-service"
import { USER_ROLE_OPTIONS } from "@/lib/access-control"
import { authService } from "@/service/auth-service"
import { getBranches, type Branch } from "@/service/branch-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function NewUserPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    fonction: "",
    userRole: "" as UserRole | "",
    userStatus: "actif" as UserStatus,
    branchId: "",
    message: "",
  })
  const isSuperAdmin = authService.getCurrentUser()?.userRole === "super_admin"
  const [branches, setBranches] = useState<Branch[]>([])

  useEffect(() => {
    if (!isSuperAdmin) return
    getBranches().then(setBranches).catch((err) => setApiError(getApiErrorMessage(err, "Impossible de charger les branches")))
  }, [isSuperAdmin])

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const isFormValid = () => {
    return formData.firstName && formData.lastName && formData.email && formData.fonction && formData.userRole &&
      // Without a branch, only a super admin has something to work on.
      (!isSuperAdmin || formData.userRole === "super_admin" || formData.branchId)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isFormValid()) return

    setIsSubmitting(true)
    setApiError(null)

    try {
      const result = await inviteUser({
        firstName: formData.firstName,
        lastName: formData.lastName,
        fonction: formData.fonction,
        email: formData.email,
        userRole: formData.userRole as UserRole,
        userStatus: formData.userStatus,
        branchId: formData.branchId ? Number(formData.branchId) : undefined,
        message: formData.message || undefined,
      })

      // The link opens an account: it travels in the page state, not in the address bar.
      navigate("/settings/invite/users", {
        state: { email: formData.email, name: `${formData.firstName} ${formData.lastName}`, ...result },
      })
    } catch (err) {
      setApiError(getApiErrorMessage(err, "Erreur lors de la création de l'invitation"))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    navigate("/settings/users/list")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#111827]">
              <User className="w-5 h-5 text-[#ff6600]" />
              Informations de l'utilisateur
            </CardTitle>
          </CardHeader>
          <CardContent>
            {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Prénom *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    placeholder="Entrez le prénom"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName">Nom *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    placeholder="Entrez le nom"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="utilisateur@exemple.com"
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fonction">Fonction *</Label>
                <Input
                  id="fonction"
                  value={formData.fonction}
                  onChange={(e) => handleInputChange("fonction", e.target.value)}
                  placeholder="Ex: Gestionnaire, Ressources Humaines..."
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="userRole">Rôle Utilisateur *</Label>
                <Select onValueChange={(value) => handleInputChange("userRole", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez un rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    {USER_ROLE_OPTIONS.filter((role) => isSuperAdmin || role.value !== "super_admin").map((role) => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {isSuperAdmin && formData.userRole !== "super_admin" && (
                <div className="space-y-2">
                  <Label htmlFor="branchId">Branche *</Label>
                  <Select value={formData.branchId} onValueChange={(value) => handleInputChange("branchId", value)}>
                    <SelectTrigger id="branchId">
                      <SelectValue placeholder="Sélectionnez une branche" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch) => (
                        <SelectItem key={branch.branchId} value={String(branch.branchId)}>
                          {branch.branchName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Input
                  id="message"
                  value={formData.message}
                  onChange={(e) => handleInputChange("message", e.target.value)}
                  placeholder="Ajouté à l'email d'invitation (facultatif)"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="userStatus">Statut</Label>
                <Select value={formData.userStatus} onValueChange={(value) => handleInputChange("userStatus", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="actif">Actif</SelectItem>
                    <SelectItem value="inactif">Inactif</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-4 pt-6">
                <Button
                  type="submit"
                  disabled={!isFormValid() || isSubmitting}
                  className="flex-1 bg-[#111827] hover:bg-[#111827]/90"
                >
                  {isSubmitting ? "Création..." : "Créer"}
                </Button>

                <Button type="button" variant="outline" onClick={handleCancel} className="flex-1 bg-transparent">
                  Annuler
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
