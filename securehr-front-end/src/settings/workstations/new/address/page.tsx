"use client"

import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createAddress } from "@/service/address-service"
import { getApiErrorMessage } from "@/lib/api-error"

const ADDRESS_CODE_KEY = "workstationAddressCode"

export default function AddAddressPage() {
  const { t } = useTranslation(["settings", "common"])
  const navigate = useNavigate()
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    number: "",
    street1: "",
    street2: "",
    city: "",
    state: "",
    country: "Canada",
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
    if (!formData.country.trim()) newErrors.country = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setSaving(true)
    setApiError(null)
    try {
      const address = await createAddress({
        number: formData.number || undefined,
        street1: formData.street1,
        street2: formData.street2 || undefined,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        category: "Station",
      })
      sessionStorage.setItem(ADDRESS_CODE_KEY, String(address.addressCode))
      navigate("/settings/workstations/new")
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de la création de l'adresse")))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow max-w-2xl">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-[#111827] mb-6">{t("Ajout d'Adresse")}</h2>
            {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1">
                  {t("Numéro (optionnel, 20 caractères max)")}
                </label>
                <Input
                  placeholder={t("Ex: 123")}
                  maxLength={20}
                  value={formData.number}
                  onChange={(e) => handleInputChange("number", e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1">
                  {t("Rue - Ligne 1 * (80 caractères max)")}
                </label>
                <Input
                  placeholder={t("Adresse principale")}
                  maxLength={80}
                  value={formData.street1}
                  onChange={(e) => handleInputChange("street1", e.target.value)}
                  className={errors.street1 ? "border-red-500" : ""}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1">
                  {t("Rue - Ligne 2 (optionnel, 80 caractères max)")}
                </label>
                <Input
                  placeholder={t("Adresse secondaire")}
                  maxLength={80}
                  value={formData.street2}
                  onChange={(e) => handleInputChange("street2", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Ville * (40 caractères max)")}</label>
                  <Input
                    placeholder="Port-au-Prince"
                    maxLength={40}
                    value={formData.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    className={errors.city ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Région * (16 caractères max)")}</label>
                  <Input
                    placeholder="Ouest"
                    maxLength={16}
                    value={formData.state}
                    onChange={(e) => handleInputChange("state", e.target.value)}
                    className={errors.state ? "border-red-500" : ""}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1">{t("Pays * (50 caractères max)")}</label>
                <Select value={formData.country} onValueChange={(value) => handleInputChange("country", value)}>
                  <SelectTrigger className={errors.country ? "border-red-500" : ""}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Haiti">Haiti</SelectItem>
                    <SelectItem value="Canada">Canada</SelectItem>
                    <SelectItem value="USA">USA</SelectItem>
                    <SelectItem value="Mexico">Mexico</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-between">
            <Link to="/settings/workstations/new">
              <Button variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
                {t("Sortie")}
              </Button>
            </Link>
            <Button onClick={handleSave} disabled={saving} className="bg-[#ff6600] hover:bg-[#e55a00] text-white">
              {saving ? t("Sauvegarde...") : t("Sauvegarde")}
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
