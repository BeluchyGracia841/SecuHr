"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save, X, Edit } from "lucide-react"
import { getLeaveById, updateLeave } from "@/service/leave-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function ModifyLeavePage() {
 const { t } = useTranslation(["settings", "common"]);
 const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const lvCode = id as string
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
    duration: "",
    paymentTerm: "",
    cumulent: 0,
  })
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  useEffect(() => {
    if (!lvCode) return
    getLeaveById(lvCode)
      .then((leave) =>
        setFormData({
          code: leave.lvCode,
          name: leave.lvName,
          description: leave.lvDescrip,
          duration: String(leave.lvDuration),
          paymentTerm: leave.lvPmtTerm,
          cumulent: leave.lvCumulent,
        }),
      )
      .catch((err) => setApiError(getApiErrorMessage(err, t("Erreur lors du chargement du type de congé"))))
      .finally(() => setLoading(false))
  }, [lvCode])

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: false }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {}
    if (!formData.description.trim()) newErrors.description = true
    if (!formData.duration || Number.parseInt(formData.duration) <= 0) newErrors.duration = true
    if (!formData.paymentTerm) newErrors.paymentTerm = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setSaving(true)
    setApiError(null)
    try {
      await updateLeave(lvCode, {
        lvName: formData.name,
        lvDescrip: formData.description,
        lvDuration: Number.parseInt(formData.duration),
        lvPmtTerm: formData.paymentTerm,
        lvCumulent: formData.cumulent,
      })
      setIsEditing(false)
      navigate("/settings/leaves/list")
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de la mise à jour du type de congé")))
    } finally {
      setSaving(false)
    }
  }

  const handleClose = () => {
    navigate("/settings/leaves/list")
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#111827]">{t("Modifier le Type de Congé")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {apiError && <p className="text-sm text-red-500">{apiError}</p>}
            {loading ? (
              <p className="text-sm text-muted-foreground">{t("Chargement...")}</p>
            ) : (
            <>
            <div className="space-y-2">
              <Label htmlFor="code">{t("Code")}</Label>
              <Input id="code" value={formData.code} disabled className="bg-gray-100" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">{t("Nom du Congé")}</Label>
              <Input id="name" value={formData.name} disabled className="bg-gray-100" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">
                {t("Description")} <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                disabled={!isEditing}
                placeholder={t("Détails sur la nature du congé...")}
                rows={4}
                maxLength={120}
                className={`${errors.description ? "border-red-500" : ""} ${!isEditing ? "bg-gray-100" : ""}`}
              />
              <p className="text-sm text-muted-foreground">{t("{{n}}/120 caractères", { n: formData.description.length })}</p>
              {errors.description && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">
                {t("Durée Maximale (jours/an)")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="duration"
                type="number"
                min="1"
                value={formData.duration}
                onChange={(e) => handleChange("duration", e.target.value)}
                disabled={!isEditing}
                className={`${errors.duration ? "border-red-500" : ""} ${!isEditing ? "bg-gray-100" : ""}`}
              />
              {errors.duration && <p className="text-sm text-red-500">{t("Veuillez entrer une durée valide")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentTerm">
                {t("Couverture Salariale")} <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.paymentTerm}
                onValueChange={(value) => handleChange("paymentTerm", value)}
                disabled={!isEditing}
              >
                <SelectTrigger
                  className={`${errors.paymentTerm ? "border-red-500" : ""} ${!isEditing ? "bg-gray-100" : ""}`}
                >
                  <SelectValue placeholder={t("Sélectionnez...")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Payé">{t("Payé")}</SelectItem>
                  <SelectItem value="Non-payé">{t("Non-payé")}</SelectItem>
                </SelectContent>
              </Select>
              {errors.paymentTerm && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
            </div>

            <div className="flex justify-end space-x-4 pt-6">
              {!isEditing ? (
                <>
                  <Button onClick={handleEdit} className="bg-[#ff6600] hover:bg-[#ff6600]/90">
                    <Edit className="w-4 h-4 mr-2" />
                    {t("Modifie")}
                  </Button>
                  <Button variant="outline" onClick={handleClose}>
                    <X className="w-4 h-4 mr-2" />
                    {t("Ferme")}
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" onClick={handleClose}>
                    <X className="w-4 h-4 mr-2" />
                    {t("Ferme")}
                  </Button>
                  <Button onClick={handleSave} disabled={saving} className="bg-[#ff6600] hover:bg-[#ff6600]/90">
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? t("Sauvegarde...") : t("Sauvegarde")}
                  </Button>
                </>
              )}
            </div>
            </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
