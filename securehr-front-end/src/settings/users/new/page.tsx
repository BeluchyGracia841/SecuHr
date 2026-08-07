"use client"

import type React from "react"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User, Mail, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export default function NewUserPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    function: "",
    userRole: "",
    userStatus: "actif",
  })

  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showError, setShowError] = useState(false)

  const functions = [
    "Gestionnaire",
    "Ressources Humaines",
    "Comptable",
    "Employé",
    "Superviseur",
    "Directeur",
    "Assistant",
  ]

  const userRoles = [
    { value: "proprio", label: "Propriétaire" },
    { value: "admin", label: "Administrateur" },
    { value: "gestion", label: "Gestion" },
    { value: "lecture", label: "Lecture" },
  ]

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: false }))
      setShowError(false)
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {}
    let hasErrors = false

    if (!formData.firstName.trim()) {
      newErrors.firstName = true
      hasErrors = true
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = true
      hasErrors = true
    }
    if (!formData.email.trim() || !formData.email.includes("@")) {
      newErrors.email = true
      hasErrors = true
    }
    if (!formData.function) {
      newErrors.function = true
      hasErrors = true
    }
    if (!formData.userRole) {
      newErrors.userRole = true
      hasErrors = true
    }

    setErrors(newErrors)
    if (hasErrors) {
      setShowError(true)
    }
    return !hasErrors
  }

  const isFormValid = () => {
    return formData.firstName && formData.lastName && formData.email && formData.function && formData.userRole
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsSubmitting(true)

    try {
      const invitationData = {
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        function: formData.function,
        user_role: formData.userRole,
        user_status: formData.userStatus,
        created_at: new Date().toISOString(),
      }

      console.log("Saving to user_invitation table:", invitationData)

      // Simulate API call to save data
      await new Promise((resolve) => setTimeout(resolve, 1000))

      window.location.href = `/settings/users/invite?email=${encodeURIComponent(formData.email)}&firstName=${encodeURIComponent(formData.firstName)}&lastName=${encodeURIComponent(formData.lastName)}`
    } catch (error) {
      console.error("Error creating user invitation:", error)
      setShowError(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    window.location.href = "/settings/users/list"
  }

  return (
    <div className="min-h-screen bg-gray-50">
      
      <div className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#001f3f]">
              <User className="w-5 h-5 text-[#ff6600]" />
              Informations de l'utilisateur
            </CardTitle>
          </CardHeader>
          <CardContent>
            {showError && (
              <Alert className="mb-6 border-red-500 bg-red-50">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <AlertDescription className="text-red-700">Champs vide ou saisie incorrecte.</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Prénom *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    placeholder="Entrez le prénom"
                    className={errors.firstName ? "border-red-500" : ""}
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
                    className={errors.lastName ? "border-red-500" : ""}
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
                    className={`pl-10 ${errors.email ? "border-red-500" : ""}`}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="function">Fonction *</Label>
                <Select onValueChange={(value) => handleInputChange("function", value)}>
                  <SelectTrigger className={errors.function ? "border-red-500" : ""}>
                    <SelectValue placeholder="Sélectionnez une fonction" />
                  </SelectTrigger>
                  <SelectContent>
                    {functions.map((func) => (
                      <SelectItem key={func} value={func}>
                        {func}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="userRole">Droits *</Label>
                <Select onValueChange={(value) => handleInputChange("userRole", value)}>
                  <SelectTrigger className={errors.userRole ? "border-red-500" : ""}>
                    <SelectValue placeholder="Sélectionnez les droits" />
                  </SelectTrigger>
                  <SelectContent>
                    {userRoles.map((role) => (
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
                  <SelectContent className="text-[#001f3f]">
                    <SelectItem value="actif">Actif</SelectItem>
                    <SelectItem value="inactif">Inactif</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-4 pt-6">
                <Button
                  type="submit"
                  disabled={!isFormValid() || isSubmitting}
                  className="flex-1 bg-[#001f3f] hover:bg-[#001f3f]/90"
                >
                  {isSubmitting ? "Envoi en cours..." : "Envoyez l'invitation"}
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
