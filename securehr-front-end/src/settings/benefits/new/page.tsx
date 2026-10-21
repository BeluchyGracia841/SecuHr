"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useNavigate} from "react-router-dom"
import { useTranslation } from "react-i18next"
import { createBenefit } from "@/service/benefit-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function NewBenefitPage() {
  const { t } = useTranslation(["settings", "common"])
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    benefitName: "",
    benefitDescrip: "",
    benefitEligibility: "",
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
    if (!formData.benefitName.trim()) newErrors.benefitName = true
    if (!formData.benefitDescrip.trim()) newErrors.benefitDescrip = true
    if (!formData.benefitEligibility.trim()) newErrors.benefitEligibility = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) {
      return
    }

    setSaving(true)
    setApiError(null)
    try {
      await createBenefit(formData)
      navigate("/settings/benefits/list")
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de la création du bénéfice")))
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate("/settings/benefits/list")
  }

  const isFormValid =
    formData.benefitName.trim() && formData.benefitDescrip.trim() && formData.benefitEligibility.trim()

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm border p-6">
          {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="benefitName">
                {t("Nom du Bénéfice")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="benefitName"
                value={formData.benefitName}
                onChange={(e) => handleChange("benefitName", e.target.value)}
                placeholder={t("Ex: Assurance santé")}
                maxLength={20}
                className={errors.benefitName ? "border-red-500" : ""}
              />
              {errors.benefitName && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="benefitDescrip">
                {t("Description")} <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="benefitDescrip"
                value={formData.benefitDescrip}
                onChange={(e) => handleChange("benefitDescrip", e.target.value)}
                placeholder={t("Expliquez le but du bénéfice...")}
                maxLength={120}
                rows={3}
                className={errors.benefitDescrip ? "border-red-500" : ""}
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                {errors.benefitDescrip && <span className="text-red-500">{t("Ce champ est obligatoire")}</span>}
                <span className="ml-auto">{formData.benefitDescrip.length}/120</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="benefitEligibility">
                {t("Éligibilité")} <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="benefitEligibility"
                value={formData.benefitEligibility}
                onChange={(e) => handleChange("benefitEligibility", e.target.value)}
                placeholder={t("Établissez les conditions pour qu'un employé soit éligible...")}
                maxLength={80}
                rows={2}
                className={errors.benefitEligibility ? "border-red-500" : ""}
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                {errors.benefitEligibility && <span className="text-red-500">{t("Ce champ est obligatoire")}</span>}
                <span className="ml-auto">{formData.benefitEligibility.length}/80</span>
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-4">
              <Button onClick={handleCancel} variant="outline">
                {t("Ignore")}
              </Button>
              <Button onClick={handleSave} disabled={!isFormValid || saving} className="bg-[#111827] hover:bg-[#111827]/90">
                {saving ? t("Sauvegarde...") : t("Sauvegarde")}
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
