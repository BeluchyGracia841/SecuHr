import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import type { StockAssigned } from "@/types/inventory"
import { stockAssignedService } from "@/service/inventory-service"

const CATEGORIES = ["Arme à feu", "Munition", "Équipement", "Véhicule", "Autres matériels"]
const CONSIGNEE_TYPES = ["Employé", "Poste d'affectation"]

interface StockAssignedFormData extends Omit<StockAssigned, "sta_code" | "created_at" | "updated_at"> {}

export default function StockAssignedForm() {
  const { t } = useTranslation(["inventory", "common"])
  const navigate = useNavigate()

  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState<StockAssignedFormData>({
    sta_date: new Date().toISOString().split("T")[0],
    sta_category: "Arme à feu",
    con_code: 0,
    sta_qty: 1,
    sta_comment: "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.sta_date) {
      newErrors.sta_date = t("La date est requise")
    }
    if (!formData.sta_category) {
      newErrors.sta_category = t("La catégorie est requise")
    }
    if (formData.con_code <= 0) {
      newErrors.con_code = t("Le code du destinataire est requis")
    }
    if (formData.sta_qty <= 0) {
      newErrors.sta_qty = t("La quantité doit être supérieure à 0")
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
      await stockAssignedService.createStockAssigned(formData)
      navigate("/inventory/stock-assigned/list")
    } catch (error) {
      console.error("Error saving stock assignment:", error)
      setErrors({ general: t("Erreur lors de la sauvegarde de l'assignation") })
    } finally {
      setIsSaving(false)
    }
  }

  const handleInputChange = (field: keyof StockAssignedFormData, value: any) => {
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
        <h1 className="text-2xl font-bold">{t("Créer une Assignation de Stock")}</h1>
        <p className="text-gray-600">{t("Assignez un article en stock à un employé ou à un poste d'affectation")}</p>
      </div>

      <Card className="p-8 max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.general && <div className="p-4 bg-red-100 text-red-800 rounded">{errors.general}</div>}
          {errors.reference && <div className="p-4 bg-red-100 text-red-800 rounded">{errors.reference}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Date */}
            <div className="space-y-2">
              <Label htmlFor="sta_date" className="required">
                {t("Date d'Assignation")} *
              </Label>
              <Input
                id="sta_date"
                type="date"
                value={formData.sta_date}
                onChange={(e) => handleInputChange("sta_date", e.target.value)}
                className={errors.sta_date ? "border-red-500" : ""}
              />
              {errors.sta_date && <p className="text-sm text-red-500">{errors.sta_date}</p>}
            </div>

            {/* Catégorie */}
            <div className="space-y-2">
              <Label htmlFor="sta_category" className="required">
                {t("Catégorie")} *
              </Label>
              <Select
                value={formData.sta_category}
                onValueChange={(value: any) => handleInputChange("sta_category", value)}
              >
                <SelectTrigger id="sta_category" className={errors.sta_category ? "border-red-500" : ""}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.sta_category && <p className="text-sm text-red-500">{errors.sta_category}</p>}
            </div>

            {/* Code Destinataire */}
            <div className="space-y-2">
              <Label htmlFor="con_code" className="required">
                {t("Code du Destinataire")} *
              </Label>
              <Input
                id="con_code"
                type="number"
                min="1"
                value={formData.con_code || ""}
                onChange={(e) => handleInputChange("con_code", parseInt(e.target.value) || 0)}
                placeholder={t("Ex: 1")}
                className={errors.con_code ? "border-red-500" : ""}
              />
              {errors.con_code && <p className="text-sm text-red-500">{errors.con_code}</p>}
            </div>

            {/* Quantité */}
            <div className="space-y-2">
              <Label htmlFor="sta_qty" className="required">
                {t("Quantité")} *
              </Label>
              <Input
                id="sta_qty"
                type="number"
                min="1"
                value={formData.sta_qty}
                onChange={(e) => handleInputChange("sta_qty", parseInt(e.target.value))}
                className={errors.sta_qty ? "border-red-500" : ""}
              />
              {errors.sta_qty && <p className="text-sm text-red-500">{errors.sta_qty}</p>}
            </div>
          </div>

          {/* Commentaire */}
          <div className="space-y-2">
            <Label htmlFor="sta_comment">{t("Commentaire")}</Label>
            <Textarea
              id="sta_comment"
              value={formData.sta_comment || ""}
              onChange={(e) => handleInputChange("sta_comment", e.target.value)}
              placeholder={t("Entrez tout commentaire pertinent...")}
              rows={3}
            />
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold mb-4">{t("Références (Sélectionnez selon la catégorie)")}</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Numéro de Série Arme */}
              {formData.sta_category === "Arme à feu" && (
                <div className="space-y-2">
                  <Label htmlFor="wp_serie">{t("Numéro de Série de l'Arme")}</Label>
                  <Input
                    id="wp_serie"
                    value={formData.wp_serie || ""}
                    onChange={(e) => handleInputChange("wp_serie", e.target.value)}
                    placeholder={t("Ex: SN123456")}
                  />
                </div>
              )}

              {/* Série Équipement */}
              {formData.sta_category === "Équipement" && (
                <div className="space-y-2">
                  <Label htmlFor="eq_serie">{t("Série de l'Équipement (IMEI)")}</Label>
                  <Input
                    id="eq_serie"
                    value={formData.eq_serie || ""}
                    onChange={(e) => handleInputChange("eq_serie", e.target.value)}
                    placeholder={t("Ex: 356938095636790")}
                  />
                </div>
              )}

              {/* VIN Véhicule */}
              {formData.sta_category === "Véhicule" && (
                <div className="space-y-2">
                  <Label htmlFor="vh_vin">{t("VIN du Véhicule")}</Label>
                  <Input
                    id="vh_vin"
                    value={formData.vh_vin || ""}
                    onChange={(e) => handleInputChange("vh_vin", e.target.value)}
                    placeholder={t("Ex: 1HGCM82646A004352")}
                  />
                </div>
              )}

              {/* Code Munition */}
              {formData.sta_category === "Munition" && (
                <div className="space-y-2">
                  <Label htmlFor="mn_code">{t("Code Munition")}</Label>
                  <Input
                    id="mn_code"
                    type="number"
                    value={formData.mn_code || ""}
                    onChange={(e) => handleInputChange("mn_code", parseInt(e.target.value) || undefined)}
                    placeholder={t("Ex: 1")}
                  />
                </div>
              )}

              {/* Code Matériel */}
              {formData.sta_category === "Autres matériels" && (
                <div className="space-y-2">
                  <Label htmlFor="mat_code">{t("Code Matériel")}</Label>
                  <Input
                    id="mat_code"
                    type="number"
                    value={formData.mat_code || ""}
                    onChange={(e) => handleInputChange("mat_code", parseInt(e.target.value) || undefined)}
                    placeholder={t("Ex: 1")}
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
            <Button type="button" variant="outline" onClick={() => navigate("/inventory/stock-assigned/list")}>
              {t("Annuler")}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
