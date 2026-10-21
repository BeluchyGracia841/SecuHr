import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import type { StockIn } from "@/types/inventory"
import { stockInService } from "@/service/inventory-service"

const CATEGORIES = ["Arme à feu", "Munition", "Équipement", "Véhicule", "Autres matériels"]

type StockInFormData = Omit<StockIn, "sti_code" | "created_at" | "updated_at">

export default function StockInForm() {
  const { t } = useTranslation(["inventory", "common"])
  const navigate = useNavigate()

  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState<StockInFormData>({
    sti_date: new Date().toISOString().split("T")[0],
    sti_category: "Arme à feu",
    sti_qty: 1,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.sti_date) {
      newErrors.sti_date = t("La date est requise")
    }
    if (!formData.sti_category) {
      newErrors.sti_category = t("La catégorie est requise")
    }
    if (formData.sti_qty <= 0) {
      newErrors.sti_qty = t("La quantité doit être supérieure à 0")
    }

    // Check if at least one reference is provided
    if (!formData.wp_serie && !formData.eq_serie && !formData.vh_vin && !formData.mn_code && !formData.mat_code) {
      newErrors.reference = t("Vous devez fournir une référence d'article")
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
      await stockInService.createStockIn(formData)
      navigate("/inventory/stock-in/list")
    } catch (error) {
      console.error("Error saving stock-in:", error)
      setErrors({ general: t("Erreur lors de la sauvegarde de l'entrée de stock") })
    } finally {
      setIsSaving(false)
    }
  }

  const handleInputChange = (field: keyof StockInFormData, value: string | number | boolean | undefined) => {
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

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">{t("Enregistrer une Entrée de Stock")}</h1>
        <p className="text-gray-600">{t("Créez un nouvel enregistrement d'entrée d'article en stock")}</p>
      </div>

      <Card className="p-8 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.general && <div className="p-4 bg-red-100 text-red-800 rounded">{errors.general}</div>}
          {errors.reference && <div className="p-4 bg-red-100 text-red-800 rounded">{errors.reference}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Date */}
            <div className="space-y-2">
              <Label htmlFor="sti_date" className="required">
                {t("Date")} *
              </Label>
              <Input
                id="sti_date"
                type="date"
                value={formData.sti_date}
                onChange={(e) => handleInputChange("sti_date", e.target.value)}
                className={errors.sti_date ? "border-red-500" : ""}
              />
              {errors.sti_date && <p className="text-sm text-red-500">{errors.sti_date}</p>}
            </div>

            {/* Catégorie */}
            <div className="space-y-2">
              <Label htmlFor="sti_category" className="required">
                {t("Catégorie")} *
              </Label>
              <Select
                value={formData.sti_category}
                onValueChange={(value) => handleInputChange("sti_category", value)}
              >
                <SelectTrigger id="sti_category" className={errors.sti_category ? "border-red-500" : ""}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {t(cat)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.sti_category && <p className="text-sm text-red-500">{errors.sti_category}</p>}
            </div>

            {/* Quantité */}
            <div className="space-y-2">
              <Label htmlFor="sti_qty" className="required">
                {t("Quantité")} *
              </Label>
              <Input
                id="sti_qty"
                type="number"
                min="1"
                value={formData.sti_qty}
                onChange={(e) => handleInputChange("sti_qty", parseInt(e.target.value))}
                className={errors.sti_qty ? "border-red-500" : ""}
              />
              {errors.sti_qty && <p className="text-sm text-red-500">{errors.sti_qty}</p>}
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold mb-4">{t("Références (Sélectionnez selon la catégorie)")}</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Numéro de Série Arme */}
              {formData.sti_category === "Arme à feu" && (
                <div className="space-y-2">
                  <Label htmlFor="wp_serie">{t("Numéro de Série de l'Arme")}</Label>
                  <Input
                    id="wp_serie"
                    value={formData.wp_serie || ""}
                    onChange={(e) => handleInputChange("wp_serie", e.target.value)}
                    placeholder="Ex: SN123456"
                  />
                </div>
              )}

              {/* Série Équipement */}
              {formData.sti_category === "Équipement" && (
                <div className="space-y-2">
                  <Label htmlFor="eq_serie">{t("Série de l'Équipement (IMEI)")}</Label>
                  <Input
                    id="eq_serie"
                    value={formData.eq_serie || ""}
                    onChange={(e) => handleInputChange("eq_serie", e.target.value)}
                    placeholder="Ex: 356938095636790"
                  />
                </div>
              )}

              {/* VIN Véhicule */}
              {formData.sti_category === "Véhicule" && (
                <div className="space-y-2">
                  <Label htmlFor="vh_vin">{t("VIN du Véhicule")}</Label>
                  <Input
                    id="vh_vin"
                    value={formData.vh_vin || ""}
                    onChange={(e) => handleInputChange("vh_vin", e.target.value)}
                    placeholder="Ex: 1HGCM82646A004352"
                  />
                </div>
              )}

              {/* Code Munition */}
              {formData.sti_category === "Munition" && (
                <div className="space-y-2">
                  <Label htmlFor="mn_code">{t("Code Munition")}</Label>
                  <Input
                    id="mn_code"
                    type="number"
                    value={formData.mn_code || ""}
                    onChange={(e) => handleInputChange("mn_code", parseInt(e.target.value) || undefined)}
                    placeholder="Ex: 1"
                  />
                </div>
              )}

              {/* Code Matériel */}
              {formData.sti_category === "Autres matériels" && (
                <div className="space-y-2">
                  <Label htmlFor="mat_code">{t("Code Matériel")}</Label>
                  <Input
                    id="mat_code"
                    type="number"
                    value={formData.mat_code || ""}
                    onChange={(e) => handleInputChange("mat_code", parseInt(e.target.value) || undefined)}
                    placeholder="Ex: 1"
                  />
                </div>
              )}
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
                <>{t("Créer")}</>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate("/inventory/stock-in/list")}>
              {t("Annuler")}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
