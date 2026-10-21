import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { useNavigate, useParams } from "react-router-dom"
import type { Ammunition } from "@/types/inventory"
import { ammunitionService } from "@/service/inventory-service"

const CALIBERS = ["9mm", "12ga", "38mm", "357 magnum", "380 ACP", "40 S&W"]
const PACKAGES = ["Boîte", "Caisse", "Palette", "Sac"]
const CONDITIONS = ["Acceptable", "Bon", "Excellent", "Endommagé"]
const STATUSES = ["En stock", "Assigné", "Détruit", "Rebut"]

type AmmunitionFormData = Omit<Ammunition, "mnt_code" | "created_at" | "updated_at">

export default function AmmunitionForm() {
  const { t } = useTranslation(["inventory", "common"])
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditing = !!id

  const [isLoading, setIsLoading] = useState(isEditing)
  const [isSaving, setIsSaving] = useState(false)
  const [isEditable] = useState(!isEditing)
  const [formData, setFormData] = useState<AmmunitionFormData>({
    mnt_caliber: "",
    mnt_package: "Boîte",
    mnt_condition: "Excellent",
    mnt_status: "En stock",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (isEditing && id) {
      loadAmmunition()
    }
  }, [id, isEditing])

  const loadAmmunition = async () => {
    if (!id) return
    try {
      setIsLoading(true)
      const ammo = await ammunitionService.getAmmunition(Number(id))
      setFormData({
        mnt_caliber: ammo.mnt_caliber,
        mnt_package: ammo.mnt_package,
        mnt_condition: ammo.mnt_condition,
        mnt_status: ammo.mnt_status,
      })
    } catch (error) {
      console.error("Error loading ammunition:", error)
      setErrors({ general: t("Erreur lors du chargement de la munition") })
    } finally {
      setIsLoading(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.mnt_caliber) {
      newErrors.mnt_caliber = t("Le calibre est requis")
    }
    if (!formData.mnt_package) {
      newErrors.mnt_package = t("L'emballage est requis")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      setIsSaving(true)
      if (isEditing && id) {
        await ammunitionService.updateAmmunition(Number(id), formData)
      } else {
        await ammunitionService.createAmmunition(formData)
      }
      navigate("/inventory/ammunition/list")
    } catch (error) {
      console.error("Error saving ammunition:", error)
      setErrors({ general: t("Erreur lors de la sauvegarde de la munition") })
    } finally {
      setIsSaving(false)
    }
  }

  const handleInputChange = (field: keyof AmmunitionFormData, value: string | number | boolean | undefined) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">{isEditing ? t("Modifier la Munition") : t("Ajouter une Munition")}</h1>
        <p className="text-gray-600">
          {t("Remplissez tous les champs requis pour")} {isEditing ? t("mettre à jour") : t("créer")} {t("une munition")}
        </p>
      </div>

      <Card className="p-8 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.general && <div className="p-4 bg-red-100 text-red-800 rounded">{errors.general}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="mnt_caliber" className="required">
                {t("Calibre")} *
              </Label>
              <Select
                value={formData.mnt_caliber}
                onValueChange={(value) => handleInputChange("mnt_caliber", value)}
                disabled={!isEditable}
              >
                <SelectTrigger id="mnt_caliber" className={errors.mnt_caliber ? "border-red-500" : ""}>
                  <SelectValue placeholder={t("Sélectionner un calibre")} />
                </SelectTrigger>
                <SelectContent>
                  {CALIBERS.map((caliber) => (
                    <SelectItem key={caliber} value={caliber}>
                      {t(caliber)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.mnt_caliber && <p className="text-sm text-red-500">{errors.mnt_caliber}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="mnt_package" className="required">
                {t("Emballage")} *
              </Label>
              <Select
                value={formData.mnt_package}
                onValueChange={(value) => handleInputChange("mnt_package", value)}
                disabled={!isEditable}
              >
                <SelectTrigger id="mnt_package" className={errors.mnt_package ? "border-red-500" : ""}>
                  <SelectValue placeholder={t("Sélectionner un emballage")} />
                </SelectTrigger>
                <SelectContent>
                  {PACKAGES.map((pkg) => (
                    <SelectItem key={pkg} value={pkg}>
                      {t(pkg)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.mnt_package && <p className="text-sm text-red-500">{errors.mnt_package}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="mnt_condition">{t("État")}</Label>
              <Select
                value={formData.mnt_condition}
                onValueChange={(value) => handleInputChange("mnt_condition", value)}
                disabled={!isEditable}
              >
                <SelectTrigger id="mnt_condition">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map((condition) => (
                    <SelectItem key={condition} value={condition}>
                      {t(condition)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mnt_status">{t("Statut")}</Label>
              <Select
                value={formData.mnt_status}
                onValueChange={(value) => handleInputChange("mnt_status", value)}
                disabled={!isEditable}
              >
                <SelectTrigger id="mnt_status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {t(status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-6">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t("Sauvegarde en cours...")}
                </>
              ) : (
                <>{isEditing ? t("Mettre à jour") : t("Créer")}</>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate("/inventory/ammunition/list")}>
              {t("Annuler")}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
