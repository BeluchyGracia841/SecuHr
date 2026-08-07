"use client"

import { useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function NewWorkStationPage() {
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [addressButtonActive, setAddressButtonActive] = useState(false)

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    contactName: "",
    contactTitle: "",
    contactPhone: "",
    contactEmail: "",
    city: "",
    state: "",
    country: "Canada",
    openDate: new Date().toISOString().split("T")[0],
    status: "Actif",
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

    if (!formData.code.trim()) newErrors.code = true
    if (!formData.name.trim()) newErrors.name = true
    if (!formData.contactName.trim()) newErrors.contactName = true
    if (!formData.contactTitle) newErrors.contactTitle = true
    if (!formData.contactPhone.trim()) newErrors.contactPhone = true
    if (!formData.contactEmail.trim()) newErrors.contactEmail = true
    if (!formData.city.trim()) newErrors.city = true
    if (!formData.state.trim()) newErrors.state = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (validateForm()) {
      setAddressButtonActive(true)
      console.log("Saving work station:", formData)
    }
  }

  const functions = ["Gestionnaire", "Superviseur", "Coordinatrice", "Responsable", "Directeur"]

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 py-8 flex items-center justify-center min-h-screen">
        <div className="bg-white rounded-lg shadow max-w-2xl w-full">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-[#001f3f] mb-6">Informations du Poste de Travail</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">
                    Code du Poste * (6 caractères max)
                  </label>
                  <Input
                    placeholder="Ex: HQ0001"
                    maxLength={6}
                    value={formData.code}
                    onChange={(e) => handleInputChange("code", e.target.value)}
                    className={errors.code ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Nom du Poste *</label>
                  <Input
                    placeholder="Ex: Siège Social - Principal"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    className={errors.name ? "border-red-500" : ""}
                  />
                </div>
              </div>

              <hr className="my-4" />

              <h3 className="text-sm font-semibold text-[#001f3f]">Contact Principal</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Nom du Contact *</label>
                  <Input
                    placeholder="Nom complet"
                    value={formData.contactName}
                    onChange={(e) => handleInputChange("contactName", e.target.value)}
                    className={errors.contactName ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Titre/Fonction *</label>
                  <Select
                    value={formData.contactTitle}
                    onValueChange={(value) => handleInputChange("contactTitle", value)}
                  >
                    <SelectTrigger className={errors.contactTitle ? "border-red-500" : ""}>
                      <SelectValue placeholder="Sélectionner une fonction" />
                    </SelectTrigger>
                    <SelectContent>
                      {functions.map((func) => (
                        <SelectItem key={func} value={func}>
                          {func}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">
                    Téléphone * (code zone + numéro)
                  </label>
                  <Input
                    placeholder="514-555-1234"
                    maxLength={16}
                    value={formData.contactPhone}
                    onChange={(e) => handleInputChange("contactPhone", e.target.value)}
                    className={errors.contactPhone ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Email * (20 caractères max)</label>
                  <Input
                    type="email"
                    placeholder="contact@company.com"
                    maxLength={20}
                    value={formData.contactEmail}
                    onChange={(e) => handleInputChange("contactEmail", e.target.value)}
                    className={errors.contactEmail ? "border-red-500" : ""}
                  />
                </div>
              </div>

              <hr className="my-4" />

              <h3 className="text-sm font-semibold text-[#001f3f]">Localisation</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Ville *</label>
                  <Input
                    placeholder="Montreal"
                    maxLength={40}
                    value={formData.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    className={errors.city ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Région/Etat *</label>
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
                <div>
                  <label className="block text-sm font-medium text-[#001f3f] mb-1">Date d'Ouverture</label>
                  <Input
                    type="date"
                    value={formData.openDate}
                    onChange={(e) => handleInputChange("openDate", e.target.value)}
                    disabled
                    className="bg-gray-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#001f3f] mb-1">Statut</label>
                <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Actif">Actif</SelectItem>
                    <SelectItem value="Fermé">Fermé</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-between items-center">
            <Link to="/settings/workstations/list">
              <Button variant="outline" className="text-[#001f3f] border-[#001f3f] bg-transparent">
                Ignore
              </Button>
            </Link>
            <div className="flex gap-2">
              <Link to="/settings/workstations/new/address">
                <Button
                  disabled={!addressButtonActive}
                  className={`${addressButtonActive ? "bg-[#ff6600] hover:bg-[#e55a00]" : "bg-gray-400"} text-white`}
                >
                  Adresse
                </Button>
              </Link>
              <Button onClick={handleSave} className="bg-[#ff6600] hover:bg-[#e55a00] text-white">
                Sauvegarde
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
