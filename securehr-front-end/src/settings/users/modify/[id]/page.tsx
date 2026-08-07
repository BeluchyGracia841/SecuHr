"use client"
import { useState, useEffect } from "react"
import { useParams } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User, Edit3, Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"

const mockUser = {
  id: 1,
  username: "jdupont",
  firstName: "Jean",
  lastName: "Dupont",
  email: "jean.dupont@example.com",
  function: "Gestionnaire",
  rights: "admin",
  status: "actif",
}

export default function ModifyUserPage() {
  const params = useParams()
  const userId = params.id

  const [userData] = useState(mockUser)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    function: mockUser.function,
    rights: mockUser.rights,
    status: mockUser.status,
  })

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

  useEffect(() => {
    console.log("Loading user data for ID:", userId)
    setFormData({
      function: userData.function,
      rights: userData.rights,
      status: userData.status,
    })
  }, [userId, userData])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSave = async () => {
    setIsSaving(true)

    try {
      const updatedData = {
        ...userData,
        function: formData.function,
        rights: formData.rights,
        status: formData.status,
        updated_at: new Date().toISOString(),
      }

      console.log("Saving user modifications:", updatedData)

      await new Promise((resolve) => setTimeout(resolve, 1000))

      window.location.href = "/settings/users/list"
    } catch (error) {
      console.error("Error saving user modifications:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    window.location.href = "/settings/users/list"
  }

  const getRightsLabel = (rights: string) => {
    const labels: Record<string, string> = {
      proprio: "Propriétaire",
      admin: "Administrateur",
      gestion: "Gestion",
      lecture: "Lecture",
    }
    return labels[rights] || rights
  }

  return (
    <div className="min-h-screen bg-gray-50">
     

      <div className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#001f3f]">
              <User className="w-5 h-5 text-[#ff6600]" />
              Modification d'un utilisateur
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Code Utilisateur</Label>
                  <Input value={userData.username} disabled className="bg-gray-100 cursor-not-allowed" />
                </div>

                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={userData.email} disabled className="bg-gray-100 cursor-not-allowed" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Prénom</Label>
                  <Input value={userData.firstName} disabled className="bg-gray-100 cursor-not-allowed" />
                </div>

                <div className="space-y-2">
                  <Label>Nom</Label>
                  <Input value={userData.lastName} disabled className="bg-gray-100 cursor-not-allowed" />
                </div>
              </div>

              <div className="space-y-4 border-t pt-6">
                <h3 className="text-lg font-medium text-[#001f3f]">Informations modifiables</h3>

                <div className="space-y-2">
                  <Label htmlFor="function">Fonction</Label>
                  <Select
                    value={formData.function}
                    onValueChange={(value) => handleInputChange("function", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger className={!isEditing ? "bg-gray-100 cursor-not-allowed" : ""}>
                      <SelectValue />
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
                  <Label htmlFor="rights">Droits</Label>
                  <Select
                    value={formData.rights}
                    onValueChange={(value) => handleInputChange("rights", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger className={!isEditing ? "bg-gray-100 cursor-not-allowed" : ""}>
                      <SelectValue />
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
                  <Label htmlFor="status">Statut</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => handleInputChange("status", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger className={!isEditing ? "bg-gray-100 cursor-not-allowed" : ""}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="actif">Actif</SelectItem>
                      <SelectItem value="inactif">Inactif</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-4 pt-6">
                {!isEditing ? (
                  <>
                    <Button
                      onClick={handleEdit}
                      className="flex-1 bg-[#001f3f] hover:bg-[#001f3f]/90 flex items-center gap-2"
                    >
                      <Edit3 className="w-4 h-4" />
                      Modifie
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      className="flex-1 bg-transparent flex items-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      Annule
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="flex-1 bg-[#001f3f] hover:bg-[#001f3f]/90 flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? "Sauvegarde..." : "Sauvegarde"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      className="flex-1 bg-transparent flex items-center gap-2"
                      disabled={isSaving}
                    >
                      <X className="w-4 h-4" />
                      Annule
                    </Button>
                  </>
                )}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-700">
                  <strong>Note :</strong> Seuls les champs Fonction, Droits et Statut peuvent être modifiés. Les autres
                  informations sont en lecture seule.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
