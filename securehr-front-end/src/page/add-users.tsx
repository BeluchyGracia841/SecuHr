"use client"
import type React from "react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User, Mail } from "lucide-react"
import { inviteUser, type UserRole, type UserStatus } from "@/service/user-service"
import { USER_ROLE_OPTIONS } from "@/lib/access-control"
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
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const isFormValid = () => {
    return formData.firstName && formData.lastName && formData.email && formData.fonction && formData.userRole
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isFormValid()) return

    setIsSubmitting(true)
    setApiError(null)

    try {
      await inviteUser({
        firstName: formData.firstName,
        lastName: formData.lastName,
        fonction: formData.fonction,
        email: formData.email,
        userRole: formData.userRole as UserRole,
        userStatus: formData.userStatus,
      })

      // L'invitation est déjà créée ET l'email déjà envoyé côté backend
      // (AuthenticationService.SendInvitationAsync). L'étape suivante n'est
      // qu'un écran de confirmation.
      navigate(
        `/settings/invite/users?email=${encodeURIComponent(formData.email)}&firstName=${encodeURIComponent(formData.firstName)}&lastName=${encodeURIComponent(formData.lastName)}`,
      )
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
                    {USER_ROLE_OPTIONS.map((role) => (
                      <SelectItem key={role.value} value={role.value}>
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
