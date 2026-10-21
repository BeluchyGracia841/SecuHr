import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { createLoan } from "@/service/loan-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function NewLoanPage() {
  const { t } = useTranslation(["settings", "common"])
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    slName: "",
    slDescrip: "",
    slCategory: "",
    slEligibility: "",
  })
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: false }))
  }

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {}
    if (!formData.slName.trim()) newErrors.slName = true
    if (!formData.slDescrip.trim()) newErrors.slDescrip = true
    if (!formData.slCategory) newErrors.slCategory = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setSaving(true)
    setApiError(null)
    try {
      await createLoan(formData)
      navigate("/settings/loans/list")
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de la création du prêt/avance")))
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate("/settings/loans/list")
  }

  const isFormValid = formData.slName.trim() && formData.slDescrip.trim() && formData.slCategory

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#111827]">
              {t("Créer un Nouveau Prêt ou Avance sur Salaire")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}
            <form className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="slName" className="text-[#111827] font-semibold">
                  {t("Nom du Prêt/Avance *")}
                </Label>
                <Input
                  id="slName"
                  value={formData.slName}
                  onChange={(e) => handleChange("slName", e.target.value)}
                  placeholder={t("Ex: Prêt Personnel")}
                  maxLength={20}
                  className={errors.slName ? "border-red-500" : ""}
                />
                {errors.slName && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="slDescrip" className="text-[#111827] font-semibold">
                  {t("Description *")}
                </Label>
                <Textarea
                  id="slDescrip"
                  value={formData.slDescrip}
                  onChange={(e) => handleChange("slDescrip", e.target.value)}
                  placeholder={t("Décrivez le type de prêt ou avance...")}
                  rows={4}
                  maxLength={120}
                  className={errors.slDescrip ? "border-red-500" : ""}
                />
                <p className="text-sm text-muted-foreground">{t("{{n}}/120 caractères", { n: formData.slDescrip.length })}</p>
                {errors.slDescrip && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="slCategory" className="text-[#111827] font-semibold">
                  {t("Catégorie *")}
                </Label>
                <Select value={formData.slCategory} onValueChange={(value) => handleChange("slCategory", value)}>
                  <SelectTrigger className={errors.slCategory ? "border-red-500" : ""}>
                    <SelectValue placeholder={t("Sélectionnez...")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Prêt Interne">{t("Prêt Interne")}</SelectItem>
                    <SelectItem value="Prêt Externe">{t("Prêt Externe")}</SelectItem>
                  </SelectContent>
                </Select>
                {errors.slCategory && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="slEligibility" className="text-[#111827] font-semibold">
                  {t("Éligibilité")}
                </Label>
                <Textarea
                  id="slEligibility"
                  value={formData.slEligibility}
                  onChange={(e) => handleChange("slEligibility", e.target.value)}
                  placeholder={t("Conditions d'éligibilité (optionnel)...")}
                  rows={2}
                  maxLength={80}
                />
                <p className="text-sm text-muted-foreground">{t("{{n}}/80 caractères", { n: formData.slEligibility.length })}</p>
              </div>

              <div className="flex justify-end space-x-4 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  className="text-[#111827] border-[#111827] bg-transparent"
                >
                  {t("Ignorer")}
                </Button>
                <Button
                  type="button"
                  onClick={handleSave}
                  disabled={!isFormValid || saving}
                  className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white disabled:opacity-50"
                >
                  {saving ? t("Sauvegarde...") : t("Sauvegarder")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
