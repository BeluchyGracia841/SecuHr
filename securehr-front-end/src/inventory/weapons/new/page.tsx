import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { useNavigate, useParams } from "react-router-dom"
import type { Weapon } from "@/types/inventory"
import { weaponService } from "@/service/inventory-service"

const WEAPON_TYPES = ["Pistolet", "Revolver", "Fusil de chasse", "Fusil d'assaut", "Fusil de précision"]
const CALIBERS = ["9mm", "12ga", "38mm", "357 magnum", "380 ACP", "40 S&W"]
const CONDITIONS = ["Acceptable", "Bon", "Excellent", "Endommagé"]
const STATUSES = ["En stock", "Assigné", "Détruit", "Rebut"]

type WeaponFormData = Omit<Weapon, "created_at" | "updated_at">

export default function WeaponForm() {
  const { t } = useTranslation(["inventory", "common"])
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditing = !!id

  const [isLoading, setIsLoading] = useState(isEditing)
  const [isSaving, setIsSaving] = useState(false)
  const [isEditable, setIsEditable] = useState(!isEditing)
  const [formData, setFormData] = useState<WeaponFormData>({
    wp_serie: "",
    wp_mark: "",
    wp_model: "",
    wp_caliber: "",
    wp_type: "Pistolet",
    wp_condition: "Excellent",
    wp_status: "En stock",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (isEditing && id) {
      loadWeapon()
    }
  }, [id, isEditing])

  const loadWeapon = async () => {
    if (!id) return
    try {
      setIsLoading(true)
      const weapon = await weaponService.getWeapon(id)
      setFormData(weapon)
    } catch (error) {
      console.error("Error loading weapon:", error)
      setErrors({ general: t("Erreur lors du chargement de l'arme") })
    } finally {
      setIsLoading(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.wp_serie.trim()) {
      newErrors.wp_serie = t("Le numéro de série est requis")
    }
    if (!formData.wp_mark.trim()) {
      newErrors.wp_mark = t("La marque est requise")
    }
    if (!formData.wp_model.trim()) {
      newErrors.wp_model = t("Le modèle est requis")
    }
    if (!formData.wp_caliber) {
      newErrors.wp_caliber = t("Le calibre est requis")
    }
    if (!formData.wp_type) {
      newErrors.wp_type = t("Le type est requis")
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
        await weaponService.updateWeapon(id, formData)
      } else {
        await weaponService.createWeapon(formData)
      }
      navigate("/inventory/weapons/list")
    } catch (error) {
      console.error("Error saving weapon:", error)
      setErrors({ general: t("Erreur lors de la sauvegarde de l'arme") })
    } finally {
      setIsSaving(false)
    }
  }

  const handleInputChange = (field: keyof WeaponFormData, value: string | number | boolean | undefined) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
    // Clear error for this field when user starts editing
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
        <h1 className="text-2xl font-bold">{isEditing ? t("Modifier l'Arme") : t("Ajouter une Arme")}</h1>
        <p className="text-gray-600">{t("Remplissez tous les champs requis pour")} {isEditing ? t("mettre à jour") : t("créer")} {t("une arme")}</p>
      </div>

      <Card className="p-8 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.general && <div className="p-4 bg-red-100 text-red-800 rounded">{errors.general}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Numéro de Série */}
            <div className="space-y-2">
              <Label htmlFor="wp_serie" className="required">
                {t("Numéro de Série")} *
              </Label>
              <Input
                id="wp_serie"
                value={formData.wp_serie}
                onChange={(e) => handleInputChange("wp_serie", e.target.value)}
                placeholder="Ex: SN123456"
                disabled={!isEditable}
                className={errors.wp_serie ? "border-red-500" : ""}
              />
              {errors.wp_serie && <p className="text-sm text-red-500">{errors.wp_serie}</p>}
            </div>

            {/* Marque */}
            <div className="space-y-2">
              <Label htmlFor="wp_mark" className="required">
                {t("Marque")} *
              </Label>
              <Input
                id="wp_mark"
                value={formData.wp_mark}
                onChange={(e) => handleInputChange("wp_mark", e.target.value)}
                placeholder="Ex: Glock"
                className={errors.wp_mark ? "border-red-500" : ""}
              />
              {errors.wp_mark && <p className="text-sm text-red-500">{errors.wp_mark}</p>}
            </div>

            {/* Modèle */}
            <div className="space-y-2">
              <Label htmlFor="wp_model" className="required">
                {t("Modèle")} *
              </Label>
              <Input
                id="wp_model"
                value={formData.wp_model}
                onChange={(e) => handleInputChange("wp_model", e.target.value)}
                placeholder="Ex: G19"
                className={errors.wp_model ? "border-red-500" : ""}
              />
              {errors.wp_model && <p className="text-sm text-red-500">{errors.wp_model}</p>}
            </div>

            {/* Calibre */}
            <div className="space-y-2">
              <Label htmlFor="wp_caliber" className="required">
                {t("Calibre")} *
              </Label>
              <Select value={formData.wp_caliber} onValueChange={(value) => handleInputChange("wp_caliber", value)} disabled={!isEditable}>
                <SelectTrigger id="wp_caliber" className={errors.wp_caliber ? "border-red-500" : ""}>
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
              {errors.wp_caliber && <p className="text-sm text-red-500">{errors.wp_caliber}</p>}
            </div>

            {/* Type */}
            <div className="space-y-2">
              <Label htmlFor="wp_type" className="required">
                {t("Type")} *
              </Label>
              <Select value={formData.wp_type} onValueChange={(value) => handleInputChange("wp_type", value)} disabled={!isEditable}>
                <SelectTrigger id="wp_type" className={errors.wp_type ? "border-red-500" : ""}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WEAPON_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {t(type)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.wp_type && <p className="text-sm text-red-500">{errors.wp_type}</p>}
            </div>

            {/* État */}
            <div className="space-y-2">
              <Label htmlFor="wp_condition">{t("État")}</Label>
              <Select value={formData.wp_condition} onValueChange={(value) => handleInputChange("wp_condition", value)} disabled={!isEditable}>
                <SelectTrigger id="wp_condition">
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

            {/* Statut */}
            <div className="space-y-2">
              <Label htmlFor="wp_status">{t("Statut")}</Label>
              <Select value={formData.wp_status} onValueChange={(value) => handleInputChange("wp_status", value)} disabled={!isEditable}>
                <SelectTrigger id="wp_status">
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
          <div className="flex flex-wrap items-center gap-4 pt-6">
            {isEditing && !isEditable ? (
              <Button type="button" onClick={() => setIsEditable(true)}>
                {t("Modifie")}
              </Button>
            ) : null}
            <Button type="submit" disabled={isSaving || !isEditable}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t("Sauvegarde en cours...")}
                </>
              ) : (
                <>
                  {isEditing ? t("Mettre à jour") : t("Créer")}
                </>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate("/inventory/weapons/list")}>
              {t("Annuler")}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
