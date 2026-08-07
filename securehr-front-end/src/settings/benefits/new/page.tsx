"use client"

import { useState } from "react"
import { Button } from "../../../components/ui/button"
import { Input } from "../../../components/ui/input"
import { Label } from "../../../components/ui/label"
import { Textarea } from "../../../components/ui/textarea"
import { useNavigate} from "react-router-dom"

export default function NewBenefitPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    benefit_name: "",
    benefit_descrip: "",
    benefit_eligibility: "",
  })
  const [errors, setErrors] = useState<Record<string, boolean>>({})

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

  const handleSave = () => {
    if (!validateForm()) {
      return
    }

    // TODO: Save to database
    console.log("Saving benefit:", formData)
    navigate("/settings/benefits/list")
  }

  const handleCancel = () => {
    navigate("/settings/benefits/list")
  }

  const isFormValid =
    formData.benefit_name.trim() && formData.benefit_descrip.trim() && formData.benefit_eligibility.trim()

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm border p-6">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="benefit_name">
                Nom du Bénéfice <span className="text-red-500">*</span>
              </Label>
              <Input
                id="benefit_name"
                value={formData.benefit_name}
                onChange={(e) => handleChange("benefit_name", e.target.value)}
                placeholder="Ex: Assurance santé"
                maxLength={80}
                className={errors.benefit_name ? "border-red-500" : ""}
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
                placeholder="Expliquez le but du bénéfice..."
                maxLength={120}
                rows={3}
                className={errors.benefit_descrip ? "border-red-500" : ""}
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
                placeholder="Établissez les conditions pour qu'un employé soit éligible..."
                maxLength={80}
                rows={2}
                className={errors.benefit_eligibility ? "border-red-500" : ""}
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                {errors.benefit_eligibility && <span className="text-red-500">Ce champ est obligatoire</span>}
                <span className="ml-auto">{formData.benefit_eligibility.length}/80</span>
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-4">
              <Button onClick={handleCancel} variant="outline">
                Ignore
              </Button>
              <Button onClick={handleSave} disabled={!isFormValid} className="bg-[#001f3f] hover:bg-[#001f3f]/90">
                Sauvegarde
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
