"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Button } from "../../../../components/ui/button"
import { Input } from "../../../../components/ui/input"
import { Label } from "../../../../components/ui/label"
import { Textarea } from "../../../../components/ui/textarea"

export default function ModifyBenefitPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const benefitId = id as string

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    benefit_code: "",
    benefit_name: "",
    benefit_descrip: "",
    benefit_eligibility: "",
  })
  const [errors, setErrors] = useState<Record<string, boolean>>({})

  useEffect(() => {
    // TODO: Fetch benefit data from database
    // Mock data for now
    setFormData({
      benefit_code: benefitId,
      benefit_name: "Assurance santé",
      benefit_descrip: "Couverture médicale complète pour l'employé et sa famille",
      benefit_eligibility: "Employés permanents avec 3 mois d'ancienneté",
    })
  }, [benefitId])

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: false }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {}
    if (!formData.benefit_name.trim()) newErrors.benefit_name = true
    if (!formData.benefit_descrip.trim()) newErrors.benefit_descrip = true
    if (!formData.benefit_eligibility.trim()) newErrors.benefit_eligibility = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleModify = () => {
    setIsEditing(true)
  }

  const handleSave = () => {
    if (!validateForm()) {
      return
    }

    // TODO: Save to database
    console.log("Saving benefit:", formData)
    setIsEditing(false)
  }

  const handleClose = () => {
    navigate("/settings/benefits/list")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* <SharedHeader title="Modifier Bénéfice et Avantage" userRole="admin" /> */}

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm border p-6">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="benefit_code">Code</Label>
              <Input id="benefit_code" value={formData.benefit_code} disabled className="bg-gray-50" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="benefit_name">
                Nom du Bénéfice <span className="text-red-500">*</span>
              </Label>
              <Input
                id="benefit_name"
                value={formData.benefit_name}
                onChange={(e) => handleChange("benefit_name", e.target.value)}
                disabled={!isEditing}
                maxLength={80}
                className={`${!isEditing ? "bg-gray-50" : ""} ${errors.benefit_name ? "border-red-500" : ""}`}
              />
              {errors.benefit_name && <p className="text-sm text-red-500">Ce champ est obligatoire</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="benefit_descrip">
                Description <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="benefit_descrip"
                value={formData.benefit_descrip}
                onChange={(e) => handleChange("benefit_descrip", e.target.value)}
                disabled={!isEditing}
                maxLength={120}
                rows={3}
                className={`${!isEditing ? "bg-gray-50" : ""} ${errors.benefit_descrip ? "border-red-500" : ""}`}
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                {errors.benefit_descrip && <span className="text-red-500">Ce champ est obligatoire</span>}
                <span className="ml-auto">{formData.benefit_descrip.length}/120</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="benefit_eligibility">
                Éligibilité <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="benefit_eligibility"
                value={formData.benefit_eligibility}
                onChange={(e) => handleChange("benefit_eligibility", e.target.value)}
                disabled={!isEditing}
                maxLength={80}
                rows={2}
                className={`${!isEditing ? "bg-gray-50" : ""} ${errors.benefit_eligibility ? "border-red-500" : ""}`}
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                {errors.benefit_eligibility && <span className="text-red-500">Ce champ est obligatoire</span>}
                <span className="ml-auto">{formData.benefit_eligibility.length}/80</span>
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-4">
              <Button onClick={handleClose} variant="outline">
                Ferme
              </Button>
              {!isEditing ? (
                <Button onClick={handleModify} className="bg-[#001f3f] hover:bg-[#001f3f]/90">
                  Modifie
                </Button>
              ) : (
                <Button onClick={handleSave} className="bg-[#001f3f] hover:bg-[#001f3f]/90">
                  Sauvegarde
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
