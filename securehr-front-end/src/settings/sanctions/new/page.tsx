"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function NewSanctionPage() {
    const navigate = useNavigate()
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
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
    if (!formData.code.trim()) newErrors.code = true
    if (!formData.name.trim()) newErrors.name = true
    if (!formData.description.trim()) newErrors.description = true
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (validateForm()) {
      console.log("Saving sanction:", formData)
      // Save to database
      navigate("/settings/sanctions/list")
    }
  }

  const handleCancel = () => {
    navigate("/settings/sanctions/list")
  }

  const isSaveDisabled = !formData.code.trim() || !formData.name.trim() || !formData.description.trim()

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#001f3f]">Créer une Nouvelle Sanction</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="code" className="text-[#001f3f] font-semibold">
                Code <span className="text-red-500">*</span>
              </Label>
              <Input
                id="code"
                value={formData.code}
                onChange={(e) => handleChange("code", e.target.value.toUpperCase())}
                maxLength={4}
                placeholder="Ex: AVER"
                className={errors.code ? "border-red-500" : ""}
              />
              <p className="text-xs text-muted-foreground">Maximum 4 caractères</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name" className="text-[#001f3f] font-semibold">
                Nom <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                maxLength={40}
                placeholder="Nom de la sanction"
                className={errors.name ? "border-red-500" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-[#001f3f] font-semibold">
                Description <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                maxLength={120}
                rows={4}
                placeholder="Note explicative donnant des détails sur la nature de la sanction"
                className={errors.description ? "border-red-500" : ""}
              />
              <p className="text-xs text-muted-foreground">{formData.description.length}/120 caractères</p>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button
                variant="outline"
                onClick={handleCancel}
                className="border-[#001f3f] text-[#001f3f] hover:bg-[#001f3f] hover:text-white bg-transparent"
              >
                Ignore
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaveDisabled}
                className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white disabled:opacity-50"
              >
                Sauvegarde
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
