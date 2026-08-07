"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface DoctorForm {
  name: string
  specialty: string
  phoneCode: string
  phone: string
  email: string
  address: string
  country: string
  patients: string
}

const PHONE_CODES = ["+509"]
const COUNTRIES = ["Haiti",]

export default function NewDoctorPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState<DoctorForm>({
    name: "",
    specialty: "",
    phoneCode: "+1",
    phone: "",
    email: "",
    address: "",
    country: "Canada",
    patients: "",
  })

  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [saved, setSaved] = useState(false)

  const validate = () => {
    const newErrors: Record<string, boolean> = {}

    if (!form.name.trim()) newErrors.name = true
    if (!form.specialty.trim()) newErrors.specialty = true
    if (!form.phone.trim()) newErrors.phone = true
    if (!form.email.trim() || !form.email.includes("@")) newErrors.email = true
    if (!form.address.trim()) newErrors.address = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: false }))
  }

  const handleSave = () => {
    if (!validate()) return

    const stored = localStorage.getItem("employee_doctor_info")
    const current: any[] = stored ? JSON.parse(stored) : []

    const next = [
      ...current,
      {
        id: Date.now().toString(),
        name: form.name,
        specialty: form.specialty,
        phone: `${form.phoneCode} ${form.phone}`,
        email: form.email,
        address: `${form.address} (${form.country})`,
        patients: form.patients
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean),
      },
    ]

    localStorage.setItem("employee_doctor_info", JSON.stringify(next))
    setSaved(true)
  }

  useEffect(() => {
    if (saved) {
      const timeout = window.setTimeout(() => setSaved(false), 3000)
      return () => window.clearTimeout(timeout)
    }
  }, [saved])

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-[#001f3f] mb-6">Nouveau Médecin de Famille</h1>

          {Object.values(errors).some(Boolean) && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">Champ vide ou saisie invalide</p>
                <p className="text-sm text-red-700">Veuillez corriger les champs en surbrillance.</p>
              </div>
            </div>
          )}

          {saved && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="font-medium text-green-800">Médecin enregistré avec succès !</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-[#001f3f] mb-2">Médecin *</label>
              <Input
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Nom du médecin"
                className={`${errors.name ? "border-red-500 border-2" : "border-[#001f3f]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#001f3f] mb-2">Spécialité *</label>
              <Input
                value={form.specialty}
                onChange={(e) => handleChange("specialty", e.target.value)}
                placeholder="Spécialité"
                className={`${errors.specialty ? "border-red-500 border-2" : "border-[#001f3f]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#001f3f] mb-2">Téléphone *</label>
              <div className="flex gap-2">
                <Select value={form.phoneCode} onValueChange={(val) => handleChange("phoneCode", val)}>
                  <SelectTrigger className="w-1/3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PHONE_CODES.map((code) => (
                      <SelectItem key={code} value={code}>
                        {code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  placeholder="Numéro"
                  className={`flex-1 ${errors.phone ? "border-red-500 border-2" : "border-[#001f3f]"}`}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#001f3f] mb-2">Email *</label>
              <Input
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="Email"
                className={`${errors.email ? "border-red-500 border-2" : "border-[#001f3f]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#001f3f] mb-2">Adresse *</label>
              <Input
                value={form.address}
                onChange={(e) => handleChange("address", e.target.value)}
                placeholder="Adresse"
                className={`${errors.address ? "border-red-500 border-2" : "border-[#001f3f]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#001f3f] mb-2">Pays</label>
              <Select
                value={form.country}
                onValueChange={(val) => handleChange("country", val)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map((country) => (
                    <SelectItem key={country} value={country}>
                      {country}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-[#001f3f] mb-2">Patients (séparés par des virgules)</label>
              <Input
                value={form.patients}
                onChange={(e) => handleChange("patients", e.target.value)}
                placeholder="Jean Dupont, Marie Martin"
                className="border-[#001f3f]"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button onClick={handleSave} className="bg-[#ff6600] hover:bg-[#ff5500] text-white">
              Sauvegarde
            </Button>
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              className="text-[#001f3f] border-[#001f3f] bg-transparent"
            >
              Sortie
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
