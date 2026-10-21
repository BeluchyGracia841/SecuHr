"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { createSanction } from "@/service/sanction-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function NewSanctionPage() {
    const { t } = useTranslation(["settings", "common"]);
    const navigate = useNavigate()
  const [formData, setFormData] = useState({
    sancCode: "",
    sancName: "",
    sancDescrip: "",
    sancValue: 0,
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
    if (!formData.sancCode.trim() || formData.sancCode.trim().length !== 4) newErrors.sancCode = true
    if (!formData.sancName.trim()) newErrors.sancName = true
    if (!formData.sancDescrip.trim()) newErrors.sancDescrip = true
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setSaving(true)
    setApiError(null)
    try {
      await createSanction(formData)
      navigate("/settings/sanctions/list")
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de la création de la sanction")))
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate("/settings/sanctions/list")
  }

  const isSaveDisabled =
    !formData.sancCode.trim() || formData.sancCode.trim().length !== 4 || !formData.sancName.trim() || !formData.sancDescrip.trim()

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#111827]">{t("Créer une Nouvelle Sanction")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {apiError && <p className="text-sm text-red-500">{apiError}</p>}
            <div className="space-y-2">
              <Label htmlFor="sancCode" className="text-[#111827] font-semibold">
                {t("Code")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="sancCode"
                value={formData.sancCode}
                onChange={(e) => handleChange("sancCode", e.target.value.toUpperCase())}
                maxLength={4}
                placeholder={t("Ex: AVER")}
                className={errors.sancCode ? "border-red-500" : ""}
              />
              <p className="text-xs text-muted-foreground">{t("Exactement 4 caractères")}</p>
              {errors.sancCode && <p className="text-sm text-red-500">{t("Le code doit comporter exactement 4 caractères")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="sancName" className="text-[#111827] font-semibold">
                {t("Nom")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="sancName"
                value={formData.sancName}
                onChange={(e) => handleChange("sancName", e.target.value)}
                maxLength={40}
                placeholder={t("Nom de la sanction")}
                className={errors.sancName ? "border-red-500" : ""}
              />
              {errors.sancName && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="sancDescrip" className="text-[#111827] font-semibold">
                {t("Description")} <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="sancDescrip"
                value={formData.sancDescrip}
                onChange={(e) => handleChange("sancDescrip", e.target.value)}
                maxLength={120}
                rows={4}
                placeholder={t("Note explicative donnant des détails sur la nature de la sanction")}
                className={errors.sancDescrip ? "border-red-500" : ""}
              />
              <p className="text-xs text-muted-foreground">{t("{{n}}/120 caractères", { n: formData.sancDescrip.length })}</p>
              {errors.sancDescrip && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button
                variant="outline"
                onClick={handleCancel}
                className="border-[#111827] text-[#111827] hover:bg-[#111827] hover:text-white bg-transparent"
              >
                {t("Ignore")}
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaveDisabled || saving}
                className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white disabled:opacity-50"
              >
                {saving ? t("Sauvegarde...") : t("Sauvegarde")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
