"use client"

import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { AlertCircle, Edit3, Save, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getReferenceById, updateReference } from "@/service/reference-service"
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

export default function ModifyReferencePage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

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
  const [editable, setEditable] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [notFound, setNotFound] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    getReferenceById(id)
      .then((found) => {
        const [code, ...rest] = (found.phone ?? "").split(" ")
        const phone = rest.join(" ")

        let country = "Canada"
        let address = found.address || ""
        const match = /\(([^)]+)\)$/.exec(address)
        if (match) {
          country = match[1]
          address = address.replace(/\s*\([^)]*\)$/, "")
        }

        setForm({
          referent: found.referent ?? "",
          role: found.role ?? "",
          employer: found.employer ?? "",
          phoneCode: code || "+1",
          phone,
          email: found.email ?? "",
          address,
          country,
        })
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoaded(true))
  }, [id])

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

  const save = async () => {
    if (!validate() || !id) return
    setIsSaving(true)
    setSaveError(null)
    try {
      await updateReference(id, {
        referent: form.referent,
        role: form.role,
        employer: form.employer,
        phone: `${form.phoneCode} ${form.phone}`,
        email: form.email,
        address: `${form.address} (${form.country})`,
      })
      setSaved(true)
      setEditable(false)
    } catch (err) {
      console.error("Erreur lors de la mise à jour de la référence:", err)
      const responseData = getApiErrorData(err)
      let message = responseData?.message
      if (!message && responseData?.errors) {
        message = Object.values(responseData.errors as Record<string, string[]>).flat().join(" ")
      }
      setSaveError(message || "Erreur lors de la mise à jour de la référence.")
    } finally {
      setIsSaving(false)
    }
  }

  useEffect(() => {
    if (saved) {
      const timeout = window.setTimeout(() => setSaved(false), 3000)
      return () => window.clearTimeout(timeout)
    }
  }, [saved])

  if (!loaded) {
    return <div className="min-h-screen p-8">Chargement...</div>
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-[#111827] mb-6">Révision de Référent Externe</h1>
            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="font-medium text-yellow-800">Référent introuvable</p>
              <p className="text-sm text-yellow-700">Impossible de trouver ce référent sur le serveur.</p>
            </div>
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
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-[#111827] mb-6">Révision de Référent Externe</h1>

          {Object.values(errors).some(Boolean) && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">Champ vide ou saisie invalide</p>
                <p className="text-sm text-red-700">Veuillez corriger les champs en surbrillance.</p>
              </div>
            </div>
          )}

          {saveError && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="font-medium text-red-800">{saveError}</p>
            </div>
          )}

          {saved && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="font-medium text-green-800">Modifications enregistrées avec succès !</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Référent</label>
              <Input
                value={form.referent}
                onChange={(e) => handleChange("referent", e.target.value)}
                placeholder="Nom du référent"
                disabled={!editable}
                className={`${errors.referent ? "border-red-500 border-2" : "border-[#111827]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Fonction</label>
              <Input
                value={form.role}
                onChange={(e) => handleChange("role", e.target.value)}
                placeholder="Fonction"
                disabled={!editable}
                className={`${errors.role ? "border-red-500 border-2" : "border-[#111827]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Employeur</label>
              <Input
                value={form.employer}
                onChange={(e) => handleChange("employer", e.target.value)}
                placeholder="Employeur"
                disabled={!editable}
                className={`${errors.employer ? "border-red-500 border-2" : "border-[#111827]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Téléphone</label>
              <div className="flex gap-2">
                <Select
                  value={form.phoneCode}
                  onValueChange={(val) => handleChange("phoneCode", val)}
                  disabled={!editable}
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
                  disabled={!editable}
                  className={`flex-1 ${errors.phone ? "border-red-500 border-2" : "border-[#111827]"}`}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Email</label>
              <Input
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="Email"
                disabled={!editable}
                className={`${errors.email ? "border-red-500 border-2" : "border-[#111827]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Adresse</label>
              <Input
                value={form.address}
                onChange={(e) => handleChange("address", e.target.value)}
                placeholder="Adresse"
                disabled={!editable}
                className={`${errors.address ? "border-red-500 border-2" : "border-[#111827]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">Pays</label>
              <Select
                value={form.country}
                onValueChange={(val) => handleChange("country", val)}
                disabled={!editable}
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

          <div className="flex gap-3">
            {!editable ? (
              <Button
                onClick={() => setEditable(true)}
                variant="outline"
                className="text-[#111827] border-[#111827] bg-transparent"
              >
                <Edit3 className="w-4 h-4 mr-2" />
                Modifie
              </Button>
            ) : (
              <Button
                onClick={save}
                disabled={isSaving}
                className="bg-[#ff6600] hover:bg-[#ff5500] text-white"
              >
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Sauvegarde
              </Button>
            )}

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
