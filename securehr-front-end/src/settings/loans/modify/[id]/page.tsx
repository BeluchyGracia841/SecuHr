import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { getLoanById, updateLoan } from "@/service/loan-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function ModifyLoanPage() {
  const { t } = useTranslation(["settings", "common"])
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const slCode = Number(id)

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    slName: "",
    slDescrip: "",
    slCategory: "",
    slEligibility: "",
  })
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  useEffect(() => {
    getLoanById(slCode)
      .then((loan) =>
        setFormData({
          slName: loan.slName,
          slDescrip: loan.slDescrip,
          slCategory: loan.slCategory,
          slEligibility: loan.slEligibility ?? "",
        }),
      )
      .catch((err) => setApiError(getApiErrorMessage(err, t("Erreur lors du chargement du prêt/avance"))))
      .finally(() => setLoading(false))
  }, [slCode])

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

  const handleEdit = () => setIsEditing(true)

  const handleSave = async () => {
    if (!validateForm()) return

    setSaving(true)
    setApiError(null)
    try {
      await updateLoan(slCode, formData)
      setIsEditing(false)
      navigate("/settings/loans/list")
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de la mise à jour du prêt/avance")))
    } finally {
      setSaving(false)
    }
  }

  const handleClose = () => navigate("/settings/loans/list")

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#111827]">
              {t("Modifier le Prêt ou Avance sur Salaire")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}
            {loading ? (
              <p className="text-sm text-muted-foreground">{t("Chargement...")}</p>
            ) : (
            <form className="space-y-6">
              {/* Code */}
              <div className="space-y-2">
                <Label htmlFor="slCode" className="text-[#111827] font-semibold">
                  {t("Code")}
                </Label>
                <Input id="slCode" value={slCode} disabled className="bg-gray-100" />
              </div>

              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="slName" className="text-[#111827] font-semibold">
                  {t("Nom du Prêt/Avance *")}
                </Label>
                <Input
                  id="slName"
                  value={formData.slName}
                  onChange={(e) => handleChange("slName", e.target.value)}
                  disabled={!isEditing}
                  maxLength={20}
                  className={`${!isEditing ? "bg-gray-100" : ""} ${errors.slName ? "border-red-500" : ""}`}
                />
                {errors.slName && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="slDescrip" className="text-[#111827] font-semibold">
                  {t("Description *")}
                </Label>
                <Textarea
                  id="slDescrip"
                  value={formData.slDescrip}
                  onChange={(e) => handleChange("slDescrip", e.target.value)}
                  disabled={!isEditing}
                  rows={4}
                  maxLength={120}
                  className={`${!isEditing ? "bg-gray-100" : ""} ${
                    errors.slDescrip ? "border-red-500" : ""
                  }`}
                />
                {errors.slDescrip && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="slCategory" className="text-[#111827] font-semibold">
                  {t("Catégorie *")}
                </Label>
                <Select
                  value={formData.slCategory}
                  onValueChange={(value) => handleChange("slCategory", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger
                    className={`${!isEditing ? "bg-gray-100" : ""} ${errors.slCategory ? "border-red-500" : ""}`}
                  >
                    <SelectValue placeholder={t("Sélectionnez...")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Prêt Interne">{t("Prêt Interne")}</SelectItem>
                    <SelectItem value="Prêt Externe">{t("Prêt Externe")}</SelectItem>
                  </SelectContent>
                </Select>
                {errors.slCategory && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
              </div>

              {/* Eligibility */}
              <div className="space-y-2">
                <Label htmlFor="slEligibility" className="text-[#111827] font-semibold">
                  {t("Éligibilité")}
                </Label>
                <Textarea
                  id="slEligibility"
                  value={formData.slEligibility}
                  onChange={(e) => handleChange("slEligibility", e.target.value)}
                  disabled={!isEditing}
                  rows={2}
                  maxLength={80}
                  className={!isEditing ? "bg-gray-100" : ""}
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end space-x-4 pt-6">
                {!isEditing ? (
                  <>
                    <Button
                      type="button"
                      onClick={handleEdit}
                      className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
                    >
                      {t("Modifier")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleClose}
                      className="text-[#111827] border-[#111827] bg-transparent"
                    >
                      {t("Fermer")}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleClose}
                      className="text-[#111827] border-[#111827] bg-transparent"
                    >
                      {t("Fermer")}
                    </Button>
                    <Button
                      type="button"
                      onClick={handleSave}
                      disabled={saving}
                      className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
                    >
                      {saving ? t("Sauvegarde...") : t("Sauvegarder")}
                    </Button>
                  </>
                )}
              </div>
            </form>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
