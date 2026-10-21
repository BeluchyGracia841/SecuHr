"use client"
import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User, Edit3, Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getUserByUsername, updateUser, type UserInfo, type UserRole, type UserStatus } from "@/service/user-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function ModifyUserPage() {
  const navigate = useNavigate()
  const { t } = useTranslation(["settings", "common"])
  const params = useParams<{ id: string }>()
  const username = params.id ?? ""

  const [userData, setUserData] = useState<UserInfo | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    fonction: "",
    userRole: "user" as UserRole,
    userStatus: "actif" as UserStatus,
  })

  useEffect(() => {
    getUserByUsername(username)
      .then((user) => {
        setUserData(user)
        setFormData({
          fonction: user.fonction,
          userRole: user.userRole,
          userStatus: user.userStatus,
        })
      })
      .catch((err) => setApiError(getApiErrorMessage(err, t("Erreur lors du chargement de l'utilisateur"))))
      .finally(() => setLoading(false))
  }, [username])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSave = async () => {
    setIsSaving(true)
    setApiError(null)

    try {
      await updateUser(username, formData)
      navigate("/settings/users/list")
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de la sauvegarde")))
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    navigate("/settings/users/list")
  }

  const getRightsLabel = (role: string) => {
    const labels: Record<string, string> = {
      super_admin: t("Super Administrateur"),
      admin: t("Administrateur"),
      user: t("Utilisateur"),
    }
    return labels[role] || role
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-sm text-muted-foreground">{t("Chargement...")}</p>
      </div>
    )
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-sm text-red-500">{apiError ?? t("Utilisateur non trouvé")}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#111827]">
              <User className="w-5 h-5 text-[#ff6600]" />
              {t("Modification d'un utilisateur")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("Code Utilisateur")}</Label>
                  <Input value={userData.username} disabled className="bg-gray-100 cursor-not-allowed" />
                </div>

                <div className="space-y-2">
                  <Label>{t("Email")}</Label>
                  <Input value={userData.email} disabled className="bg-gray-100 cursor-not-allowed" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("Prénom")}</Label>
                  <Input value={userData.firstName} disabled className="bg-gray-100 cursor-not-allowed" />
                </div>

                <div className="space-y-2">
                  <Label>{t("Nom")}</Label>
                  <Input value={userData.lastName} disabled className="bg-gray-100 cursor-not-allowed" />
                </div>
              </div>

              <div className="space-y-4 border-t pt-6">
                <h3 className="text-lg font-medium text-[#111827]">{t("Informations modifiables")}</h3>

                <div className="space-y-2">
                  <Label htmlFor="fonction">{t("Fonction")}</Label>
                  <Input
                    id="fonction"
                    value={formData.fonction}
                    onChange={(e) => handleInputChange("fonction", e.target.value)}
                    disabled={!isEditing}
                    className={!isEditing ? "bg-gray-100 cursor-not-allowed" : ""}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="userRole">{t("Droits")}</Label>
                  <Select
                    value={formData.userRole}
                    onValueChange={(value) => handleInputChange("userRole", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger className={!isEditing ? "bg-gray-100 cursor-not-allowed" : ""}>
                      <SelectValue>{getRightsLabel(formData.userRole)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="super_admin">{t("Super Administrateur")}</SelectItem>
                      <SelectItem value="admin">{t("Administrateur")}</SelectItem>
                      <SelectItem value="user">{t("Utilisateur")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="userStatus">{t("Statut")}</Label>
                  <Select
                    value={formData.userStatus}
                    onValueChange={(value) => handleInputChange("userStatus", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger className={!isEditing ? "bg-gray-100 cursor-not-allowed" : ""}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="actif">{t("Actif")}</SelectItem>
                      <SelectItem value="inactif">{t("Inactif")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-4 pt-6">
                {!isEditing ? (
                  <>
                    <Button
                      onClick={handleEdit}
                      className="flex-1 bg-[#111827] hover:bg-[#111827]/90 flex items-center gap-2"
                    >
                      <Edit3 className="w-4 h-4" />
                      {t("Modifie")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      className="flex-1 bg-transparent flex items-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      {t("Annule")}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="flex-1 bg-[#111827] hover:bg-[#111827]/90 flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? t("Sauvegarde...") : t("Sauvegarde")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      className="flex-1 bg-transparent flex items-center gap-2"
                      disabled={isSaving}
                    >
                      <X className="w-4 h-4" />
                      {t("Annule")}
                    </Button>
                  </>
                )}
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-700">
                  <strong>{t("Note :")}</strong> {t("Seuls les champs Fonction, Droits et Statut peuvent être modifiés. Les autres informations sont en lecture seule.")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
