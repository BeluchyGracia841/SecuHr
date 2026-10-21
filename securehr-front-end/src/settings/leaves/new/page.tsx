"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save, X } from "lucide-react"
import { createLeave } from "@/service/leave-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function NewLeavePage() {
  const { t } = useTranslation(["settings", "common"]);
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
    duration: "",
    paymentTerm: "",
  })
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: false }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {}
    if (!formData.code.trim() || formData.code.trim().length !== 4) newErrors.code = true
    if (!formData.name.trim()) newErrors.name = true
    if (!formData.description.trim()) newErrors.description = true
    if (!formData.duration || Number.parseInt(formData.duration) <= 0) newErrors.duration = true
    if (!formData.paymentTerm) newErrors.paymentTerm = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setSaving(true)
    setApiError(null)
    try {
      await createLeave({
        lvCode: formData.code.trim().toUpperCase(),
        lvName: formData.name,
        lvDescrip: formData.description,
        lvDuration: Number.parseInt(formData.duration),
        lvPmtTerm: formData.paymentTerm,
        lvCumulent: 0,
      })
      navigate("/settings/leaves/list")
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de la création du type de congé")))
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate("/settings/leaves/list")
  }

  const isFormValid =
    formData.code.trim().length === 4 &&
    formData.name.trim() &&
    formData.description.trim() &&
    formData.duration &&
    Number.parseInt(formData.duration) > 0 &&
    formData.paymentTerm

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#111827]">{t("Créer un Nouveau Type de Congé")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {apiError && <p className="text-sm text-red-500">{apiError}</p>}
            <div className="space-y-2">
              <Label htmlFor="code">
                {t("Code")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="code"
                value={formData.code}
                onChange={(e) => handleChange("code", e.target.value.toUpperCase())}
                placeholder={t("Ex: L001")}
                maxLength={4}
                className={errors.code ? "border-red-500" : ""}
              />
              <p className="text-sm text-muted-foreground">{t("Exactement 4 caractères")}</p>
              {errors.code && <p className="text-sm text-red-500">{t("Le code doit comporter exactement 4 caractères")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">
                {t("Nom du Congé")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder={t("Ex: Congé annuel")}
                maxLength={40}
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">
                {t("Description")} <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder={t("Détails sur la nature du congé...")}
                rows={4}
                maxLength={120}
                className={errors.description ? "border-red-500" : ""}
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
                placeholder={t("Ex: 15")}
                className={errors.duration ? "border-red-500" : ""}
              />
              {errors.duration && <p className="text-sm text-red-500">{t("Veuillez entrer une durée valide")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentTerm">
                {t("Couverture Salariale")} <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.paymentTerm} onValueChange={(value) => handleChange("paymentTerm", value)}>
                <SelectTrigger className={errors.paymentTerm ? "border-red-500" : ""}>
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
              <Button variant="outline" onClick={handleCancel}>
                <X className="w-4 h-4 mr-2" />
                {t("Ignore")}
              </Button>
              <Button
                onClick={handleSave}
                disabled={!isFormValid || saving}
                className="bg-[#ff6600] hover:bg-[#ff6600]/90 disabled:opacity-50"
              >
                <Save className="w-4 h-4 mr-2" />
                {saving ? t("Sauvegarde...") : t("Sauvegarde")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
