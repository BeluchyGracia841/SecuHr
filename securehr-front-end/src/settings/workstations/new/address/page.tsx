"use client"

import { useState } from "react"
import { Link } from "react-router-dom"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function AddAddressPage() {
  const router = useRouter()
  const [errors, setErrors] = useState<Record<string, boolean>>({})

  const [formData, setFormData] = useState({
    residentName: "Nouveau Poste de Travail",
    street1: "",
    street2: "",
    city: "",
    state: "",
    country: "Canada",
    postalCode: "",
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: false,
      }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {}
    if (!formData.street1.trim()) newErrors.street1 = true
    if (!formData.city.trim()) newErrors.city = true
    if (!formData.state.trim()) newErrors.state = true
    if (!formData.postalCode.trim()) newErrors.postalCode = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (validateForm()) {
      console.log("Address saved:", formData)
      router.push("/settings/work-stations/list")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow max-w-2xl">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-[#001f3f] mb-6">Ajout d'Adresse</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#001f3f] mb-1">Domicilié (Inactif)</label>
                <Input value={formData.residentName} disabled className="bg-gray-100" />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#001f3f] mb-1">
                  Rue - Ligne 1 * (80 caractères max)
                </label>
                <Input
                  placeholder="Adresse principale"
                  maxLength={80}
                  value={formData.street1}
                  onChange={(e) => handleInputChange("street1", e.target.value)}
                  className={errors.street1 ? "border-red-500" : ""}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#001f3f] mb-1">
                  Rue - Ligne 2 (optionnel, 80 caractères max)
                </label>
                <Input
                  placeholder="Adresse secondaire"
                  maxLength={80}
                  value={formData.street2}
                  onChange={(e) => handleInputChange("street2", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Ville * (40 caractères max)</label>
                  <Input
                    placeholder="Montreal"
                    maxLength={40}
                    value={formData.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    className={errors.city ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Région * (16 caractères max)</label>
                  <Input
                    placeholder="QC"
                    maxLength={16}
                    value={formData.state}
                    onChange={(e) => handleInputChange("state", e.target.value)}
                    className={errors.state ? "border-red-500" : ""}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Code Postal *</label>
                  <Input
                    placeholder="H1A 0A1"
                    value={formData.postalCode}
                    onChange={(e) => handleInputChange("postalCode", e.target.value)}
                    className={errors.postalCode ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Pays *</label>
                  <Select value={formData.country} onValueChange={(value) => handleInputChange("country", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Canada">Canada</SelectItem>
                      <SelectItem value="USA">USA</SelectItem>
                      <SelectItem value="Mexico">Mexico</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-between">
            <Link to="/settings/work-stations/new">
              <Button variant="outline" className="text-[#001f3f] border-[#001f3f] bg-transparent">
                Sortie
              </Button>
            </Link>
            <Button onClick={handleSave} className="bg-[#ff6600] hover:bg-[#e55a00] text-white">
              Sauvegarde
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
