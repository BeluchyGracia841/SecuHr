import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { useNavigate, useParams } from "react-router-dom"
import type { Equipment } from "@/types/inventory"
import { equipmentService } from "@/service/inventory-service"

const EQUIPMENT_TYPES = ["Téléphone", "Radio", "Ordinateur de bureau", "Laptop", "Imprimante", "Routeur", "Antenne"]
const CONDITIONS = ["Acceptable", "Bon", "Excellent", "Endommagé"]
const STATUSES = ["En stock", "Assigné", "Détruit", "Rebut"]

type EquipmentFormData = Omit<Equipment, "created_at" | "updated_at">

export default function EquipmentForm() {
  const { t } = useTranslation(["inventory", "common"])
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditing = !!id

  const [isLoading, setIsLoading] = useState(isEditing)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState<EquipmentFormData>({
    eq_série: "",
    eq_mark: "",
    eq_model: "",
    eq_type: "Téléphone",
    eq_ref: "",
    ep_condition: "Excellent",
    eq_status: "En stock",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (isEditing && id) {
      loadEquipment()
    }
  }, [id, isEditing])

  const loadEquipment = async () => {
    if (!id) return
    try {
      setIsLoading(true)
      const eq = await equipmentService.getEquipment(id)
      setFormData(eq)
    } catch (error) {
      console.error("Error loading equipment:", error)
      setErrors({ general: t("Erreur lors du chargement de l'équipement") })
    } finally {
      setIsLoading(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.eq_série.trim()) {
      newErrors.eq_série = t("La série est requise")
    }
    if (!formData.eq_mark.trim()) {
      newErrors.eq_mark = t("La marque est requise")
    }
    if (!formData.eq_model.trim()) {
      newErrors.eq_model = t("Le modèle est requis")
    }
    if (!formData.eq_type) {
      newErrors.eq_type = t("Le type est requis")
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
        await equipmentService.updateEquipment(id, formData)
      } else {
        await equipmentService.createEquipment(formData)
      }
      navigate("/inventory/equipment/list")
    } catch (error) {
      console.error("Error saving equipment:", error)
      setErrors({ general: t("Erreur lors de la sauvegarde de l'équipement") })
    } finally {
      setIsSaving(false)
    }
  }

  const handleInputChange = (field: keyof EquipmentFormData, value: string | number | boolean | undefined) => {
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
        <h1 className="text-2xl font-bold">{isEditing ? t("Modifier l'Équipement") : t("Ajouter un Équipement")}</h1>
        <p className="text-gray-600">
          {t("Remplissez tous les champs requis pour")} {isEditing ? t("mettre à jour") : t("créer")} {t("un équipement")}
        </p>
      </div>

      <Card className="p-8 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.general && <div className="p-4 bg-red-100 text-red-800 rounded">{errors.general}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Série */}
            <div className="space-y-2">
              <Label htmlFor="eq_série" className="required">
                {t("Série (IMEI)")} *
              </Label>
              <Input
                id="eq_série"
                value={formData.eq_série}
                onChange={(e) => handleInputChange("eq_série", e.target.value)}
                placeholder={t("Ex: 356938095636790")}
                disabled={isEditing}
                className={errors.eq_série ? "border-red-500" : ""}
              />
              {errors.eq_série && <p className="text-sm text-red-500">{errors.eq_série}</p>}
            </div>

            {/* Marque */}
            <div className="space-y-2">
              <Label htmlFor="eq_mark" className="required">
                {t("Marque")} *
              </Label>
              <Input
                id="eq_mark"
                value={formData.eq_mark}
                onChange={(e) => handleInputChange("eq_mark", e.target.value)}
                placeholder="Ex: Apple"
                className={errors.eq_mark ? "border-red-500" : ""}
              />
              {errors.eq_mark && <p className="text-sm text-red-500">{errors.eq_mark}</p>}
            </div>

            {/* Modèle */}
            <div className="space-y-2">
              <Label htmlFor="eq_model" className="required">
                {t("Modèle")} *
              </Label>
              <Input
                id="eq_model"
                value={formData.eq_model}
                onChange={(e) => handleInputChange("eq_model", e.target.value)}
                placeholder="Ex: iPhone 14 Pro"
                className={errors.eq_model ? "border-red-500" : ""}
              />
              {errors.eq_model && <p className="text-sm text-red-500">{errors.eq_model}</p>}
            </div>

            {/* Référence */}
            <div className="space-y-2">
              <Label htmlFor="eq_ref">{t("Référence (Optionnel)")}</Label>
              <Input
                id="eq_ref"
                value={formData.eq_ref || ""}
                onChange={(e) => handleInputChange("eq_ref", e.target.value)}
                placeholder={t("Code de référence")}
              />
            </div>

            {/* Type */}
            <div className="space-y-2">
              <Label htmlFor="eq_type" className="required">
                {t("Type")} *
              </Label>
              <Select
                value={formData.eq_type}
                onValueChange={(value) => handleInputChange("eq_type", value)}
              >
                <SelectTrigger id="eq_type" className={errors.eq_type ? "border-red-500" : ""}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EQUIPMENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {t(type)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.eq_type && <p className="text-sm text-red-500">{errors.eq_type}</p>}
            </div>

            {/* État */}
            <div className="space-y-2">
              <Label htmlFor="ep_condition">{t("État")}</Label>
              <Select
                value={formData.ep_condition}
                onValueChange={(value) => handleInputChange("ep_condition", value)}
              >
                <SelectTrigger id="ep_condition">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map((cond) => (
                    <SelectItem key={cond} value={cond}>
                      {t(cond)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Statut */}
            <div className="space-y-2">
              <Label htmlFor="eq_status">{t("Statut")}</Label>
              <Select
                value={formData.eq_status}
                onValueChange={(value) => handleInputChange("eq_status", value)}
              >
                <SelectTrigger id="eq_status">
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
            <Button type="button" variant="outline" onClick={() => navigate("/inventory/equipment/list")}>
              {t("Annuler")}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
