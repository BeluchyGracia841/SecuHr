"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"

export default function ModifyFunctionPage() {

  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    funct_code: 0,
    funct_name: "",
    funct_descrip: "",
  })
  const [errors, setErrors] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if(id){
    const mockFunction = {
      funct_code: parseInt(id) || 1,
      funct_name: "Agent de Sécurité",
      funct_descrip: "Assurer la sécurité des locaux et des personnes, effectuer des rondes de surveillance",
    }
    setFormData(mockFunction)
}
  }, [id])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: false }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {}

    if (!formData.funct_name.trim()) {
      newErrors.funct_name = true
    }
    if (!formData.funct_descrip.trim()) {
      newErrors.funct_descrip = true
    }
    if (formData.funct_descrip.length > 200) {
      newErrors.funct_descrip = true
    }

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

    console.log("Saving function:", formData)
    setIsEditing(false)
  }

  const handleClose = () => {
     navigate("/settings/functions/list")
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm border p-8">
          <h2 className="text-2xl font-semibold text-[#001f3f] mb-6">Modifier la Fonction</h2>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="funct_code" className="text-[#001f3f] font-medium">
                Code
              </Label>
              <Input id="funct_code" name="funct_code" value={formData.funct_code} disabled className="bg-gray-100" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="funct_name" className="text-[#001f3f] font-medium">
                Nom de la Fonction <span className="text-red-500">*</span>
              </Label>
              <Input
                id="funct_name"
                name="funct_name"
                value={formData.funct_name}
                onChange={handleChange}
                disabled={!isEditing}
                maxLength={80}
                className={`${!isEditing ? "bg-gray-100" : ""} ${errors.funct_name ? "border-red-500" : ""}`}
              />
              {errors.funct_name && <p className="text-sm text-red-500">Ce champ est obligatoire</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="funct_descrip" className="text-[#001f3f] font-medium">
                Description <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="funct_descrip"
                name="funct_descrip"
                value={formData.funct_descrip}
                onChange={handleChange}
                disabled={!isEditing}
                maxLength={200}
                rows={4}
                className={`${!isEditing ? "bg-gray-100" : ""} ${errors.funct_descrip ? "border-red-500" : ""}`}
              />
              <div className="flex justify-between items-center">
                {errors.funct_descrip && (
                  <p className="text-sm text-red-500">Ce champ est obligatoire (max 200 caractères)</p>
                )}
                <p className="text-sm text-muted-foreground ml-auto">{formData.funct_descrip.length}/200 caractères</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-4 mt-8">
            <Button onClick={handleClose} variant="outline" className="border-[#001f3f] text-[#001f3f] bg-transparent">
              Ferme
            </Button>
            {!isEditing ? (
              <Button onClick={handleModify} className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white">
                Modifie
              </Button>
            ) : (
              <Button onClick={handleSave} className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white">
                Sauvegarde
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
