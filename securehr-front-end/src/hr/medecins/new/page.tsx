"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createDoctor } from "@/service/medecin-service"

interface DoctorForm {
  empCode: string
  docName: string
  docPhone: string
}

export default function NewDoctorPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState<DoctorForm>({
    empCode: "",
    docName: "",
    docPhone: "",
  })

  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const validate = () => {
    const newErrors: Record<string, boolean> = {}
    if (!form.empCode.trim()) newErrors.empCode = true
    if (!form.docName.trim()) newErrors.docName = true
    if (!form.docPhone.trim()) newErrors.docPhone = true
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: false }))
  }

  const handleSave = async () => {
    if (!validate()) return

    setSaving(true)
    setApiError(null)
    try {
      await createDoctor(form)
      navigate("/hr/medecins/list")
    } catch (err: any) {
      setApiError(err.response?.data?.message ?? "Erreur lors de la création du médecin")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-[#001f3f] mb-6">Nouveau Médecin de Famille</h1>

          {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}

          {Object.values(errors).some(Boolean) && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">Champ vide ou saisie invalide</p>
                <p className="text-sm text-red-700">Veuillez corriger les champs en surbrillance.</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-[#001f3f] mb-2">Code Employé *</label>
              <Input
                value={form.empCode}
                onChange={(e) => handleChange("empCode", e.target.value)}
                placeholder="Ex: EMP001"
                className={`${errors.empCode ? "border-red-500 border-2" : "border-[#001f3f]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#001f3f] mb-2">Médecin *</label>
              <Input
                value={form.docName}
                onChange={(e) => handleChange("docName", e.target.value)}
                placeholder="Nom du médecin"
                className={`${errors.docName ? "border-red-500 border-2" : "border-[#001f3f]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#001f3f] mb-2">Téléphone *</label>
              <Input
                value={form.docPhone}
                onChange={(e) => handleChange("docPhone", e.target.value)}
                placeholder="Numéro"
                className={`${errors.docPhone ? "border-red-500 border-2" : "border-[#001f3f]"}`}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button onClick={handleSave} disabled={saving} className="bg-[#ff6600] hover:bg-[#ff5500] text-white">
              {saving ? "Sauvegarde..." : "Sauvegarde"}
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
