"use client"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createReference } from "@/service/reference-service"
import { getApiErrorData } from "@/lib/api-error"

interface ReferenceForm {
  referent: string
  role: string
  employer: string
  phoneCode: string
  phone: string
  email: string
  address: string
  country: string
}

const PHONE_CODES = ["+1", "+33", "+44", "+49", "+61"]
const COUNTRIES = ["Canada", "France", "États-Unis", "Belgique", "Suisse"]

export default function NewReferencePage() {
  const navigate = useNavigate()

  const [form, setForm] = useState<ReferenceForm>({
    referent: "",
    role: "",
    employer: "",
    phoneCode: "+1",
    phone: "",
    email: "",
    address: "",
    country: "Canada",
  })

  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [saved, setSaved] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const validate = () => {
    const newErrors: Record<string, boolean> = {}

    if (!form.referent.trim()) newErrors.referent = true
    if (!form.role.trim()) newErrors.role = true
    if (!form.employer.trim()) newErrors.employer = true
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

  const handleSave = async () => {
    if (!validate()) return
    setIsSaving(true)
    setSaveError(null)
    try {
      await createReference({
        referent: form.referent,
        role: form.role,
        employer: form.employer,
        phone: `${form.phoneCode} ${form.phone}`,
        email: form.email,
        address: `${form.address} (${form.country})`,
      })
      setSaved(true)
    } catch (err) {
      console.error("Erreur lors de la création de la référence:", err)
      const responseData = getApiErrorData(err)
      let message = responseData?.message
      if (!message && responseData?.errors) {
        message = Object.values(responseData.errors as Record<string, string[]>).flat().join(" ")
      }
      setSaveError(message || "Erreur lors de la création de la référence.")
    } finally {
      setIsSaving(false)
    }
  }

  useEffect(() => {
    if (saved) {
      const timeout = window.setTimeout(() => navigate("/hr/references/list"), 1500)
      return () => window.clearTimeout(timeout)
    }
  }, [saved, navigate])

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-[#111827] mb-6">Nouveau Référent Externe</h1>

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
              <p className="font-medium text-green-800">Référent enregistré avec succès !</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Référent *</label>
              <Input
                value={form.referent}
                onChange={(e) => handleChange("referent", e.target.value)}
                placeholder="Nom du référent"
                className={`${errors.referent ? "border-red-500 border-2" : "border-[#111827]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Fonction *</label>
              <Input
                value={form.role}
                onChange={(e) => handleChange("role", e.target.value)}
                placeholder="Fonction"
                className={`${errors.role ? "border-red-500 border-2" : "border-[#111827]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Employeur *</label>
              <Input
                value={form.employer}
                onChange={(e) => handleChange("employer", e.target.value)}
                placeholder="Employeur"
                className={`${errors.employer ? "border-red-500 border-2" : "border-[#111827]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Téléphone *</label>
              <div className="flex gap-2">
                <Select
                  value={form.phoneCode}
                  onValueChange={(val) => handleChange("phoneCode", val)}
                >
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
                  className={`flex-1 ${errors.phone ? "border-red-500 border-2" : "border-[#111827]"}`}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Email *</label>
              <Input
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="Email"
                className={`${errors.email ? "border-red-500 border-2" : "border-[#111827]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Adresse *</label>
              <Input
                value={form.address}
                onChange={(e) => handleChange("address", e.target.value)}
                placeholder="Adresse"
                className={`${errors.address ? "border-red-500 border-2" : "border-[#111827]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Pays</label>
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

          </div>

          {saveError && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 font-medium">{saveError}</p>
            </div>
          )}

          <div className="flex gap-3">
            <Button onClick={handleSave} disabled={isSaving} className="bg-[#ff6600] hover:bg-[#ff5500] text-white">
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Sauvegarde
            </Button>
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              className="text-[#111827] border-[#111827] bg-transparent"
            >
              Sortie
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
