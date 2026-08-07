import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { useNavigate, useParams } from "react-router-dom"
import type { Ammunition } from "@/types/inventory"
import { ammunitionService } from "@/service/inventory-service"

const CALIBERS = ["9mm", "12ga", "38mm", "357 magnum", "380 ACP", "40 S&W"]

interface AmmunitionFormData extends Omit<Ammunition, "mnt_code" | "created_at" | "updated_at"> {}

export default function AmmunitionForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditing = !!id

  const [isLoading, setIsLoading] = useState(isEditing)
  const [isSaving, setIsSaving] = useState(false)
  const [isEditable, setIsEditable] = useState(!isEditing)
  const [formData, setFormData] = useState<AmmunitionFormData>({
    mnt_caliber: "",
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
      })
    } catch (error) {
      console.error("Error loading ammunition:", error)
      setErrors({ general: "Erreur lors du chargement de la munition" })
    } finally {
      setIsLoading(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.mnt_caliber) {
      newErrors.mnt_caliber = "Le calibre est requis"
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
      setErrors({ general: "Erreur lors de la sauvegarde de la munition" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleInputChange = (field: keyof AmmunitionFormData, value: any) => {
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
        <h1 className="text-2xl font-bold">{isEditing ? "Modifier la Munition" : "Ajouter une Munition"}</h1>
        <p className="text-gray-600">
          Remplissez tous les champs requis pour {isEditing ? "mettre à jour" : "créer"} une munition
        </p>
      </div>

      <Card className="p-8 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.general && <div className="p-4 bg-red-100 text-red-800 rounded">{errors.general}</div>}

          <div className="space-y-2">
            <Label htmlFor="mnt_caliber" className="required">
              Calibre *
            </Label>
            <Select
              value={formData.mnt_caliber}
              onValueChange={(value) => handleInputChange("mnt_caliber", value)}
              disabled={!isEditable}
            >
              <SelectTrigger id="mnt_caliber" className={errors.mnt_caliber ? "border-red-500" : ""}>
                <SelectValue placeholder="Sélectionner un calibre" />
              </SelectTrigger>
              <SelectContent>
                {CALIBERS.map((caliber) => (
                  <SelectItem key={caliber} value={caliber}>
                    {caliber}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.mnt_caliber && <p className="text-sm text-red-500">{errors.mnt_caliber}</p>}
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-6">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sauvegarde en cours...
                </>
              ) : (
                <>{isEditing ? "Mettre à jour" : "Créer"}</>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate("/inventory/ammunition/list")}>
              Annuler
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
