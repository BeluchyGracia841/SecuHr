import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import { stockAssignedService, stockInService, stockOutService } from "@/service/inventory-service"

const GESTIONS = ["Réception", "Réassignation", "Sortie", "Statut"] as const
const CATEGORIES = ["Arme à feu", "Munition", "Équipement", "Véhicule", "Autres matériels"] as const
const WEAPON_TYPES = ["Pistolet", "Revolver", "Fusil de chasse", "Fusil d’assaut", "Fusil de précision"] as const
const EQUIPMENT_TYPES = ["Antenne", "Imprimante", "Laptop", "Ordinateur de bureau", "Radio", "Routeur", "Téléphone"] as const
const VEHICLE_TYPES = ["Motocyclette", "Tricycle", "Voiture", "SUV AWD", "SUV 4WV", "Pickup", "Poids Lourd"] as const
const CONDITIONS = ["Bon", "Acceptable", "Excellent", "Endommagé"] as const
const OUTPUT_TYPES = ["Assignation", "Remise", "Mise au rancart"] as const
const CONSIGNEE_TYPES = ["Employé", "Poste d'affectation", "Autre"] as const

const DESCRIPTION_OPTIONS_BY_CATEGORY: Record<CategoryType, string[]> = {
  "Arme à feu": ["Pistolet Glock 17", "Revolver Smith & Wesson", "Fusil de chasse Remington"],
  "Munition": ["Cartouche 9mm", "Cartouche 12 gauge", "Cartouche .223"],
  "Équipement": ["Laptop HP EliteBook", "Radio Motorola", "Routeur Cisco"],
  "Véhicule": ["Voiture Toyota Hilux", "SUV Ford Explorer", "Pickup Nissan Navara"],
  "Autres matériels": ["Fauteuil de bureau", "Imprimante laser", "Table pliante"],
}

const getDefaultQuantity = (category: CategoryType) => (category === "Munition" ? 0 : 1)

type GestionType = (typeof GESTIONS)[number]
type CategoryType = (typeof CATEGORIES)[number]
type WeaponType = (typeof WEAPON_TYPES)[number]
type EquipmentType = (typeof EQUIPMENT_TYPES)[number]
type VehicleType = (typeof VEHICLE_TYPES)[number]
type ConditionType = (typeof CONDITIONS)[number]
type OutputType = (typeof OUTPUT_TYPES)[number]
type ConsigneeType = (typeof CONSIGNEE_TYPES)[number]

interface InventoryMoveFormData {
  date: string
  gestion: GestionType
  category: CategoryType
  qty: number
  wp_serie?: string
  wp_mark?: string
  wp_model?: string
  wp_caliber?: string
  wp_type?: WeaponType
  eq_serie?: string
  eq_mark?: string
  eq_model?: string
  eq_reference?: string
  eq_type?: EquipmentType
  vh_vin?: string
  vh_mark?: string
  vh_model?: string
  vh_type?: VehicleType
  vh_year?: number
  vh_engineserie?: string
  vh_power?: string
  vh_color?: string
  mn_code?: number
  mat_code?: number
  mat_type?: string
  mat_package?: string
  packaging?: string
  condition?: ConditionType
  con_code?: number
  cons_type?: ConsigneeType
  cons_name?: string
  output_type?: OutputType
  description?: string
  status_before?: ConditionType
  status_after?: ConditionType
  status_note?: string
  sto_comment?: string
}

export default function InventoryNewPage() {
  const { t } = useTranslation(["inventory", "common"])
  const navigate = useNavigate()
  const [isSaving, setIsSaving] = useState(false)
  const [isNewEnabled, setIsNewEnabled] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [formData, setFormData] = useState<InventoryMoveFormData>({
    date: new Date().toISOString().split("T")[0],
    gestion: "Réception",
    category: "Arme à feu",
    qty: getDefaultQuantity("Arme à feu"),
    condition: "Bon",
    output_type: "Assignation",
    cons_type: "Employé",
  })

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      qty: getDefaultQuantity(prev.category),
      output_type: prev.output_type || "Assignation",
      cons_type: prev.cons_type || "Employé",
    }))
  }, [formData.category])

  const validateForm = () => {
    const validationErrors: Record<string, string> = {}
    const isReception = formData.gestion === "Réception"
    const isSortie = formData.gestion === "Sortie"
    const isStatus = formData.gestion === "Statut"
    const isSerialCategory = ["Arme à feu", "Équipement", "Véhicule"].includes(formData.category)

    if (!formData.date) validationErrors.date = t("La date est requise")
    if (!formData.gestion) validationErrors.gestion = t("Le type de gestion est requis")
    if (!formData.category) validationErrors.category = t("La catégorie est requise")

    if (!isStatus && formData.qty < (formData.category === "Munition" ? 0 : 1)) {
      validationErrors.qty = t("La quantité doit être valide")
    }

    if (formData.gestion === "Réassignation" && (!formData.con_code || formData.con_code <= 0)) {
      validationErrors.con_code = t("Le code du destinataire est requis")
    }

    if (isSortie && formData.output_type === "Assignation" && !formData.cons_name) {
      validationErrors.cons_name = t("Le nom du consignataire est requis")
    }

    if (isReception && formData.category === "Véhicule") {
      if (!formData.vh_mark) validationErrors.vh_mark = t("La marque du véhicule est requise")
      if (!formData.vh_model) validationErrors.vh_model = t("Le modèle du véhicule est requis")
      if (!formData.vh_vin) validationErrors.vh_vin = t("Le numéro de série est requis")
      if (!formData.vh_type) validationErrors.vh_type = t("Le type de véhicule est requis")
    }

    if (isReception && formData.category === "Autres matériels" && !formData.mat_type) {
      validationErrors.mat_type = t("La description du matériel est requise")
    }

    if (isReception && formData.category === "Munition" && !formData.mn_code) {
      validationErrors.mn_code = t("Le code de munition est requis")
    }

    if (isSortie && isSerialCategory) {
      const serialValue = formData.category === "Arme à feu" ? formData.wp_serie : formData.category === "Équipement" ? formData.eq_serie : formData.vh_vin
      if (!serialValue) validationErrors.reference = t("Le numéro de série est requis pour cette catégorie")
    }

    if (!isStatus && !formData.wp_serie && !formData.eq_serie && !formData.vh_vin && !formData.mn_code && !formData.mat_code) {
      validationErrors.reference = t("Vous devez fournir une référence d'article")
    }

    if (isStatus && !formData.description) {
      validationErrors.description = t("La description est requise pour le statut")
    }

    if (isStatus && isSerialCategory) {
      const serialValue = formData.category === "Arme à feu" ? formData.wp_serie : formData.category === "Équipement" ? formData.eq_serie : formData.vh_vin
      if (!serialValue) validationErrors.reference = t("Le numéro de série est requis pour la mise à jour de statut")
    }

    setErrors(validationErrors)
    return Object.keys(validationErrors).length === 0
  }

  const handleInputChange = (field: keyof InventoryMoveFormData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
    if (errors[field]) {
      setErrors((prev) => {
        const update = { ...prev }
        delete update[field]
        return update
      })
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSuccessMessage(null)

    if (!validateForm()) return

    try {
      setIsSaving(true)
      const isReception = formData.gestion === "Réception"
      const isSortie = formData.gestion === "Sortie"
      const isStatus = formData.gestion === "Statut"
      const defaultStatus = "En stock"
      const articleDescription =
        formData.category === "Véhicule"
          ? [formData.vh_type, formData.vh_mark, formData.vh_model].filter(Boolean).join(" ")
          : formData.category === "Arme à feu"
          ? [formData.wp_type, formData.wp_mark, formData.wp_model].filter(Boolean).join(" ")
          : formData.category === "Munition"
          ? ["Cartouche", formData.wp_caliber].filter(Boolean).join(" ")
          : formData.category === "Autres matériels"
          ? formData.mat_type || ""
          : [formData.eq_type, formData.eq_mark, formData.eq_model].filter(Boolean).join(" ")

      if (formData.gestion === "Statut") {
        setSuccessMessage(t("Statut enregistré. Les changements restent à l'écran."))
      } else if (formData.gestion === "Réassignation") {
        await stockAssignedService.createStockAssigned({
          sta_date: formData.date,
          sta_category: formData.category,
          wp_serie: formData.wp_serie,
          eq_serie: formData.eq_serie,
          vh_vin: formData.vh_vin,
          mn_code: formData.mn_code,
          mat_code: formData.mat_code,
          con_code: formData.con_code ?? 0,
          sta_qty: formData.qty,
          sta_comment: formData.status_note,
        })
        setSuccessMessage(t("Réassignation enregistrée avec succès."))
      } else if (formData.gestion === "Réception") {
        await stockInService.createStockIn({
          sti_date: formData.date,
          sti_category: formData.category,
          wp_serie: formData.wp_serie,
          eq_serie: formData.eq_serie,
          vh_vin: formData.vh_vin,
          mn_code: formData.mn_code,
          mat_code: formData.mat_code,
          sti_qty: formData.qty,
        })
        setSuccessMessage(
          `${t("Réception enregistrée avec succès.")} ${t("Statut")}: ${defaultStatus}. ${t("Description")}: ${articleDescription}`
        )
      } else if (formData.gestion === "Sortie") {
        await stockOutService.createStockOut({
          sto_date: formData.date,
          sto_category: formData.category,
          wp_serie: formData.wp_serie,
          eq_serie: formData.eq_serie,
          vh_vin: formData.vh_vin,
          mn_code: formData.mn_code,
          mat_code: formData.mat_code,
          sto_qty: formData.qty,
        })
        setSuccessMessage(t("Sortie enregistrée avec succès."))
      }
      setIsNewEnabled(true)
    } catch (error) {
      console.error(error)
      setErrors({ general: t("Erreur lors de la sauvegarde. Vérifiez les champs et réessayez.") })
    } finally {
      setIsSaving(false)
    }
  }

  const handleNew = () => {
    setFormData((prev) => ({
      date: prev.date,
      gestion: prev.gestion,
      category: prev.category,
      qty: getDefaultQuantity(prev.category),
      condition: "Bon",
    }))
    setIsNewEnabled(false)
    setSuccessMessage(null)
    setErrors({})
  }

  const isSerialCategory = ["Arme à feu", "Équipement", "Véhicule"].includes(formData.category)
  const statusQuantityFixed = ["Arme à feu", "Équipement", "Munition"].includes(formData.category)
  const descriptionOptions = DESCRIPTION_OPTIONS_BY_CATEGORY[formData.category] || []
  const selectedSerial =
    formData.category === "Arme à feu"
      ? formData.wp_serie
      : formData.category === "Équipement"
      ? formData.eq_serie
      : formData.category === "Véhicule"
      ? formData.vh_vin
      : undefined
  const outputAvailability = isSerialCategory ? 1 : formData.qty

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">{t("Nouveau Mouvement d'Inventaire")}</h1>
        <p className="text-gray-600 max-w-2xl">
          {t("Saisissez une nouvelle réception, sortie, réassignation ou changement de statut pour les articles d'inventaire.")}
        </p>
      </div>

      <Card className="p-8 max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.general && <div className="p-4 bg-red-100 text-red-800 rounded">{errors.general}</div>}
          {errors.reference && <div className="p-4 bg-red-100 text-red-800 rounded">{errors.reference}</div>}
          {successMessage && <div className="p-4 bg-green-100 text-green-800 rounded">{successMessage}</div>}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="date" className="required">
                {t("Date")}
              </Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => handleInputChange("date", e.target.value)}
                className={errors.date ? "border-red-500" : ""}
              />
              {errors.date && <p className="text-sm text-red-500">{errors.date}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="gestion" className="required">
                {t("Gestion")}
              </Label>
              <Select
                value={formData.gestion}
                onValueChange={(value: any) => handleInputChange("gestion", value)}
              >
                <SelectTrigger id="gestion" className={errors.gestion ? "border-red-500" : ""}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GESTIONS.map((gestion) => (
                    <SelectItem key={gestion} value={gestion}>
                      {gestion}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.gestion && <p className="text-sm text-red-500">{errors.gestion}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category" className="required">
                {t("Catégorie")}
              </Label>
              <Select
                value={formData.category}
                onValueChange={(value: any) => handleInputChange("category", value)}
              >
                <SelectTrigger id="category" className={errors.category ? "border-red-500" : ""}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && <p className="text-sm text-red-500">{errors.category}</p>}
            </div>
          </div>

          {formData.gestion !== "Statut" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="qty" className="required">
                  {t("Quantité")}
                </Label>
                <Input
                  id="qty"
                  type="number"
                  min={formData.category === "Munition" ? 0 : 1}
                  value={formData.qty}
                  onChange={(e) => handleInputChange("qty", parseInt(e.target.value) || 0)}
                  className={errors.qty ? "border-red-500" : ""}
                />
                {errors.qty && <p className="text-sm text-red-500">{errors.qty}</p>}
              </div>

              {formData.gestion === "Réassignation" && (
                <div className="space-y-2">
                  <Label htmlFor="con_code" className="required">
                    {t("Code destinataire")}
                  </Label>
                  <Input
                    id="con_code"
                    type="number"
                    min="1"
                    value={formData.con_code || ""}
                    onChange={(e) => handleInputChange("con_code", parseInt(e.target.value) || 0)}
                    className={errors.con_code ? "border-red-500" : ""}
                  />
                  {errors.con_code && <p className="text-sm text-red-500">{errors.con_code}</p>}
                </div>
              )}
            </div>
          )}

          <div className="border-t pt-6">
            <h2 className="font-semibold text-xl">{t("Détails de l'article")}</h2>
            <p className="text-sm text-gray-600">
              {t("Sélectionnez les champs appropriés selon la catégorie pour décrire l'article et le référencer.")}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              {formData.category === "Arme à feu" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="wp_mark">{t("Marque")}</Label>
                    <Input
                      id="wp_mark"
                      value={formData.wp_mark || ""}
                      onChange={(e) => handleInputChange("wp_mark", e.target.value)}
                      placeholder={t("Ex: Glock")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wp_model">{t("Modèle")}</Label>
                    <Input
                      id="wp_model"
                      value={formData.wp_model || ""}
                      onChange={(e) => handleInputChange("wp_model", e.target.value)}
                      placeholder={t("Ex: 17")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wp_caliber">{t("Calibre")}</Label>
                    <Input
                      id="wp_caliber"
                      value={formData.wp_caliber || ""}
                      onChange={(e) => handleInputChange("wp_caliber", e.target.value)}
                      placeholder={t("Ex: 9mm")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wp_type">{t("Type")}</Label>
                    <Select
                      value={formData.wp_type || "Pistolet"}
                      onValueChange={(value: any) => handleInputChange("wp_type", value)}
                    >
                      <SelectTrigger id="wp_type"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {WEAPON_TYPES.map((weaponType) => (
                          <SelectItem key={weaponType} value={weaponType}>
                            {weaponType}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wp_serie">{t("No. Série")}</Label>
                    <Input
                      id="wp_serie"
                      value={formData.wp_serie || ""}
                      onChange={(e) => handleInputChange("wp_serie", e.target.value)}
                      placeholder={t("Ex: SN123456")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="condition">{t("Condition")}</Label>
                    <Select
                      value={formData.condition || "Bon"}
                      onValueChange={(value: any) => handleInputChange("condition", value)}
                    >
                      <SelectTrigger id="condition"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CONDITIONS.map((condition) => (
                          <SelectItem key={condition} value={condition}>
                            {condition}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {formData.category === "Munition" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="mn_code">{t("Code munition")}</Label>
                    <Input
                      id="mn_code"
                      type="number"
                      value={formData.mn_code || ""}
                      onChange={(e) => handleInputChange("mn_code", parseInt(e.target.value) || undefined)}
                      placeholder={t("Ex: 1")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wp_caliber">{t("Calibre")}</Label>
                    <Input
                      id="wp_caliber"
                      value={formData.wp_caliber || ""}
                      onChange={(e) => handleInputChange("wp_caliber", e.target.value)}
                      placeholder={t("Ex: 9mm")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="packaging">{t("Emballage")}</Label>
                    <Input
                      id="packaging"
                      value={formData.packaging || ""}
                      onChange={(e) => handleInputChange("packaging", e.target.value)}
                      placeholder={t("Ex: Boîte")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="condition">{t("Condition")}</Label>
                    <Select
                      value={formData.condition || "Bon"}
                      onValueChange={(value: any) => handleInputChange("condition", value)}
                    >
                      <SelectTrigger id="condition"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CONDITIONS.map((condition) => (
                          <SelectItem key={condition} value={condition}>
                            {condition}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {formData.category === "Équipement" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="eq_mark">{t("Marque")}</Label>
                    <Input
                      id="eq_mark"
                      value={formData.eq_mark || ""}
                      onChange={(e) => handleInputChange("eq_mark", e.target.value)}
                      placeholder={t("Ex: HP")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="eq_model">{t("Modèle")}</Label>
                    <Input
                      id="eq_model"
                      value={formData.eq_model || ""}
                      onChange={(e) => handleInputChange("eq_model", e.target.value)}
                      placeholder={t("Ex: EliteBook")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="eq_reference">{t("Référence")}</Label>
                    <Input
                      id="eq_reference"
                      value={formData.eq_reference || ""}
                      onChange={(e) => handleInputChange("eq_reference", e.target.value)}
                      placeholder={t("Identifiant administratif")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="eq_type">{t("Type")}</Label>
                    <Select
                      value={formData.eq_type || "Téléphone"}
                      onValueChange={(value: any) => handleInputChange("eq_type", value)}
                    >
                      <SelectTrigger id="eq_type"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {EQUIPMENT_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="eq_serie">{t("No. Série")}</Label>
                    <Input
                      id="eq_serie"
                      value={formData.eq_serie || ""}
                      onChange={(e) => handleInputChange("eq_serie", e.target.value)}
                      placeholder={t("Ex: 356938095636790")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="condition">{t("Condition")}</Label>
                    <Select
                      value={formData.condition || "Bon"}
                      onValueChange={(value: any) => handleInputChange("condition", value)}
                    >
                      <SelectTrigger id="condition"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CONDITIONS.map((condition) => (
                          <SelectItem key={condition} value={condition}>
                            {condition}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {formData.category === "Véhicule" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="vh_mark">{t("Marque")}</Label>
                    <Input
                      id="vh_mark"
                      value={formData.vh_mark || ""}
                      onChange={(e) => handleInputChange("vh_mark", e.target.value)}
                      placeholder={t("Ex: Toyota")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vh_model">{t("Modèle")}</Label>
                    <Input
                      id="vh_model"
                      value={formData.vh_model || ""}
                      onChange={(e) => handleInputChange("vh_model", e.target.value)}
                      placeholder={t("Ex: Hilux")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vh_type">{t("Type")}</Label>
                    <Select
                      value={formData.vh_type || "Voiture"}
                      onValueChange={(value: any) => handleInputChange("vh_type", value)}
                    >
                      <SelectTrigger id="vh_type"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {VEHICLE_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vh_year">{t("Année")}</Label>
                    <Input
                      id="vh_year"
                      type="number"
                      min="1900"
                      max="2100"
                      value={formData.vh_year || ""}
                      onChange={(e) => handleInputChange("vh_year", parseInt(e.target.value) || undefined)}
                      placeholder={t("Ex: 2024")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vh_vin">{t("No. Série (VIN)")}</Label>
                    <Input
                      id="vh_vin"
                      value={formData.vh_vin || ""}
                      onChange={(e) => handleInputChange("vh_vin", e.target.value)}
                      placeholder={t("Ex: 1HGCM82646A004352")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vh_engineserie">{t("No. Moteur")}</Label>
                    <Input
                      id="vh_engineserie"
                      value={formData.vh_engineserie || ""}
                      onChange={(e) => handleInputChange("vh_engineserie", e.target.value)}
                      placeholder={t("Ex: ENG123456")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vh_power">{t("Puissance")}</Label>
                    <Input
                      id="vh_power"
                      value={formData.vh_power || ""}
                      onChange={(e) => handleInputChange("vh_power", e.target.value)}
                      placeholder={t("Ex: 150 HP")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vh_color">{t("Couleur")}</Label>
                    <Input
                      id="vh_color"
                      value={formData.vh_color || ""}
                      onChange={(e) => handleInputChange("vh_color", e.target.value)}
                      placeholder={t("Ex: Blanc")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="condition">{t("Condition")}</Label>
                    <Select
                      value={formData.condition || "Bon"}
                      onValueChange={(value: any) => handleInputChange("condition", value)}
                    >
                      <SelectTrigger id="condition"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CONDITIONS.map((condition) => (
                          <SelectItem key={condition} value={condition}>
                            {condition}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {formData.category === "Autres matériels" && (
                <>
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
                  <div className="space-y-2">
                    <Label htmlFor="mat_type">{t("Description")}</Label>
                    <Input
                      id="mat_type"
                      value={formData.mat_type || ""}
                      onChange={(e) => handleInputChange("mat_type", e.target.value)}
                      placeholder={t("Ex: Fauteuil, Bureau")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mat_package">{t("Emballage")}</Label>
                    <Input
                      id="mat_package"
                      value={formData.mat_package || ""}
                      onChange={(e) => handleInputChange("mat_package", e.target.value)}
                      placeholder={t("Ex: Carton")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="condition">{t("Condition")}</Label>
                    <Select
                      value={formData.condition || "Bon"}
                      onValueChange={(value: any) => handleInputChange("condition", value)}
                    >
                      <SelectTrigger id="condition"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CONDITIONS.map((condition) => (
                          <SelectItem key={condition} value={condition}>
                            {condition}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
            </div>
          </div>

          {formData.gestion === "Sortie" && (
            <div className="border-t pt-6">
              <h2 className="font-semibold text-xl">{t("Sortie de stock")}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="output_type">{t("Type de sortie")}</Label>
                  <Select
                    value={formData.output_type || "Assignation"}
                    onValueChange={(value: any) => handleInputChange("output_type", value)}
                  >
                    <SelectTrigger id="output_type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {OUTPUT_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">{t("Description")}</Label>
                  <Select
                    value={formData.description || descriptionOptions[0] || ""}
                    onValueChange={(value: any) => handleInputChange("description", value)}
                  >
                    <SelectTrigger id="description"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {descriptionOptions.map((description) => (
                        <SelectItem key={description} value={description}>
                          {description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="status_after">{t("Etat actuel")}</Label>
                  <Select
                    value={formData.status_after || "Bon"}
                    onValueChange={(value: any) => handleInputChange("status_after", value)}
                  >
                    <SelectTrigger id="status_after"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CONDITIONS.map((condition) => (
                        <SelectItem key={condition} value={condition}>
                          {condition}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="available_qty">{t("Disponibilité")}</Label>
                  <Input
                    id="available_qty"
                    value={outputAvailability.toString()}
                    disabled
                    placeholder={t("Solde disponible")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="output_qty">{t("Quantité")}</Label>
                  <Input
                    id="output_qty"
                    type="number"
                    min="1"
                    value={formData.qty}
                    disabled={isSerialCategory}
                    onChange={(e) => handleInputChange("qty", parseInt(e.target.value) || 0)}
                  />
                  {isSerialCategory && <p className="text-sm text-gray-500">{t("Quantité fixe à 1 pour cette catégorie.")}</p>}
                </div>
              </div>
              {(formData.category === "Arme à feu" || formData.category === "Équipement" || formData.category === "Véhicule") && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <div className="space-y-2">
                    <Label htmlFor="wp_serie">{t("No. Série")}</Label>
                    <Input
                      id="wp_serie"
                      value={formData.wp_serie || formData.eq_serie || formData.vh_vin || ""}
                      onChange={(e) => {
                        if (formData.category === "Arme à feu") handleInputChange("wp_serie", e.target.value)
                        if (formData.category === "Équipement") handleInputChange("eq_serie", e.target.value)
                        if (formData.category === "Véhicule") handleInputChange("vh_vin", e.target.value)
                      }}
                      placeholder={t("Ex: SN123456 / VIN")}
                    />
                  </div>
                </div>
              )}
              {formData.output_type === "Assignation" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                  <div className="space-y-2">
                    <Label htmlFor="cons_type">{t("Type de consignataire")}</Label>
                    <Select
                      value={formData.cons_type || "Employé"}
                      onValueChange={(value: any) => handleInputChange("cons_type", value)}
                    >
                      <SelectTrigger id="cons_type"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CONSIGNEE_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cons_name">{t("Nom Consignataire")}</Label>
                    <Input
                      id="cons_name"
                      value={formData.cons_name || ""}
                      onChange={(e) => handleInputChange("cons_name", e.target.value)}
                      placeholder={t("Ex: Agent Dupont")}
                    />
                    {errors.cons_name && <p className="text-sm text-red-500">{errors.cons_name}</p>}
                  </div>
                </div>
              )}
              <div className="space-y-2 mt-6">
                <Label htmlFor="sto_comment">{t("Commentaire")}</Label>
                <Textarea
                  id="sto_comment"
                  value={formData.sto_comment || ""}
                  onChange={(e) => handleInputChange("sto_comment", e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}

          {formData.gestion === "Statut" && (
            <div className="border-t pt-6">
              <h2 className="font-semibold text-xl">{t("Mise à jour de statut")}</h2>
              <p className="text-sm text-gray-600 mt-2">
                {t("Sélectionnez l’article en stock, son état initial et le nouvel état. Le numéro de série est requis pour les catégories d’équipement sérialisées.")}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="description">{t("Description")}</Label>
                  <Select
                    value={formData.description || descriptionOptions[0] || ""}
                    onValueChange={(value: any) => handleInputChange("description", value)}
                  >
                    <SelectTrigger id="description"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {descriptionOptions.map((description) => (
                        <SelectItem key={description} value={description}>
                          {description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status_before">{t("État initial")}</Label>
                  <Select
                    value={formData.status_before || "Bon"}
                    onValueChange={(value: any) => handleInputChange("status_before", value)}
                  >
                    <SelectTrigger id="status_before"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CONDITIONS.map((condition) => (
                        <SelectItem key={condition} value={condition}>
                          {condition}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="available_qty">{t("Disponibilité")}</Label>
                  <Input
                    id="available_qty"
                    value={statusQuantityFixed ? "1" : formData.qty.toString()}
                    disabled
                    placeholder={t("Solde disponible")}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                {isSerialCategory && (
                  <div className="space-y-2">
                    <Label htmlFor="serial">{t("No. Série")}</Label>
                    <Input
                      id="serial"
                      value={selectedSerial || ""}
                      onChange={(e) => {
                        if (formData.category === "Arme à feu") handleInputChange("wp_serie", e.target.value)
                        if (formData.category === "Équipement") handleInputChange("eq_serie", e.target.value)
                        if (formData.category === "Véhicule") handleInputChange("vh_vin", e.target.value)
                      }}
                      placeholder={t("Ex: SN123456 / VIN")}
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="status_after">{t("État actuel")}</Label>
                  <Select
                    value={formData.status_after || "Bon"}
                    onValueChange={(value: any) => handleInputChange("status_after", value)}
                  >
                    <SelectTrigger id="status_after"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CONDITIONS.filter((condition) => condition !== formData.status_before).map((condition) => (
                        <SelectItem key={condition} value={condition}>
                          {condition}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status_qty">{t("Quantité")}</Label>
                  <Input
                    id="status_qty"
                    type="number"
                    min="1"
                    value={statusQuantityFixed ? 1 : formData.qty}
                    disabled={statusQuantityFixed}
                    onChange={(e) => handleInputChange("qty", parseInt(e.target.value) || 0)}
                  />
                  {statusQuantityFixed && <p className="text-sm text-gray-500">{t("Quantité fixe à 1 pour cette catégorie.")}</p>}
                </div>
              </div>
              <div className="space-y-2 mt-6">
                <Label htmlFor="status_note">{t("Commentaire")}</Label>
                <Textarea
                  id="status_note"
                  value={formData.status_note || ""}
                  onChange={(e) => handleInputChange("status_note", e.target.value)}
                  rows={3}
                  placeholder={t("Décrivez le changement de statut")}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-4 pt-6">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t("Sauvegarde en cours...")}
                </>
              ) : (
                <>{t("Sauvegarde")}</>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={handleNew} disabled={!isNewEnabled}>
              {t("Nouveau")}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/inventory")}>{t("Abandonne")}</Button>
            <Button type="button" variant="ghost" onClick={() => navigate("/inventory")}>{t("Sortie")}</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
