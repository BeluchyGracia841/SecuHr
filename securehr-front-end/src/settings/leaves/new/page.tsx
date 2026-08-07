"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save, X } from "lucide-react"

export default function NewLeavePage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    duration: "",
    paymentTerm: "",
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
    if (!formData.name.trim()) newErrors.name = true
    if (!formData.description.trim()) newErrors.description = true
    if (!formData.duration || Number.parseInt(formData.duration) <= 0) newErrors.duration = true
    if (!formData.paymentTerm) newErrors.paymentTerm = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (validateForm()) {
      console.log("Saving leave:", formData)
      // TODO: Save to database
      navigate("/settings/leaves/list")
    }
  }

  const handleCancel = () => {
    navigate("/settings/leaves/list")
  }

  const isFormValid =
    formData.name.trim() &&
    formData.description.trim() &&
    formData.duration &&
    Number.parseInt(formData.duration) > 0 &&
    formData.paymentTerm

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#001f3f]">Créer un Nouveau Type de Congé</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">
                Nom du Congé <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Ex: Congé annuel"
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && <p className="text-sm text-red-500">Ce champ est obligatoire</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">
                Description <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Détails sur la nature du congé..."
                rows={4}
                maxLength={120}
                className={errors.description ? "border-red-500" : ""}
              />
              <p className="text-sm text-muted-foreground">{formData.description.length}/120 caractères</p>
              {errors.description && <p className="text-sm text-red-500">Ce champ est obligatoire</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">
                Durée Maximale (jours/an) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="duration"
                type="number"
                min="1"
                value={formData.duration}
                onChange={(e) => handleChange("duration", e.target.value)}
                placeholder="Ex: 15"
                className={errors.duration ? "border-red-500" : ""}
              />
              {errors.duration && <p className="text-sm text-red-500">Veuillez entrer une durée valide</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentTerm">
                Couverture Salariale <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.paymentTerm} onValueChange={(value) => handleChange("paymentTerm", value)}>
                <SelectTrigger className={errors.paymentTerm ? "border-red-500" : ""}>
                  <SelectValue placeholder="Sélectionnez..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Payé">Payé</SelectItem>
                  <SelectItem value="Non-payé">Non-payé</SelectItem>
                </SelectContent>
              </Select>
              {errors.paymentTerm && <p className="text-sm text-red-500">Ce champ est obligatoire</p>}
            </div>

            <div className="flex justify-end space-x-4 pt-6">
              <Button variant="outline" onClick={handleCancel}>
                <X className="w-4 h-4 mr-2" />
                Ignore
              </Button>
              <Button
                onClick={handleSave}
                disabled={!isFormValid}
                className="bg-[#ff6600] hover:bg-[#ff6600]/90 disabled:opacity-50"
              >
                <Save className="w-4 h-4 mr-2" />
                Sauvegarde
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
