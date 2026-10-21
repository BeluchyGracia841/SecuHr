"use client"

import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { AlertCircle, Edit3, Save } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getDoctorById, updateDoctor } from "@/service/medecin-service"
import { getApiErrorMessage } from "@/lib/api-error"

interface DoctorForm {
  empCode: string
  docName: string
  docPhone: string
}

export default function ModifyDoctorPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const docCode = Number(id)
  const { t } = useTranslation(["hrPeople", "common"])

  const [form, setForm] = useState<DoctorForm>({ empCode: "", docName: "", docPhone: "" })
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [saved, setSaved] = useState(false)
  const [editable, setEditable] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  useEffect(() => {
    getDoctorById(docCode)
      .then((doc) =>
        setForm({
          empCode: doc.empCode,
          docName: doc.docName,
          docPhone: doc.docPhone,
        }),
      )
      .catch(() => setApiError(t("Médecin introuvable")))
      .finally(() => setLoading(false))
  }, [docCode])

  const validate = () => {
    const newErrors: Record<string, boolean> = {}
    if (!form.docName.trim()) newErrors.docName = true
    if (!form.docPhone.trim()) newErrors.docPhone = true
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: false }))
  }

  const save = async () => {
    if (!validate()) return

    setSaving(true)
    setApiError(null)
    try {
      await updateDoctor(docCode, { docName: form.docName, docPhone: form.docPhone })
      setSaved(true)
      setEditable(false)
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de la sauvegarde")))
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    if (saved) {
      const timeout = window.setTimeout(() => setSaved(false), 3000)
      return () => window.clearTimeout(timeout)
    }
  }, [saved])

  if (loading) {
    return <div className="min-h-screen p-8">{t("Chargement...")}</div>
  }

  if (apiError && !form.docName) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-[#111827] mb-6">{t("Révision de Médecin de Famille")}</h1>
            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="font-medium text-yellow-800">{t("Médecin introuvable")}</p>
              <p className="text-sm text-yellow-700">{apiError}</p>
            </div>
            <Button onClick={() => navigate(-1)} variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
              {t("Sortie")}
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
          <h1 className="text-2xl font-bold text-[#111827] mb-6">{t("Révision de Médecin de Famille")}</h1>

          {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}

          {Object.values(errors).some(Boolean) && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">{t("Champ vide ou saisie invalide")}</p>
                <p className="text-sm text-red-700">{t("Veuillez corriger les champs en surbrillance.")}</p>
              </div>
            </div>
          )}

          {saved && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="font-medium text-green-800">{t("Modifications enregistrées avec succès !")}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">{t("Code Employé")}</label>
              <Input value={form.empCode} disabled className="bg-gray-100 border-[#111827]" />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">{t("Médecin")}</label>
              <Input
                value={form.docName}
                onChange={(e) => handleChange("docName", e.target.value)}
                disabled={!editable}
                className={`${errors.docName ? "border-red-500 border-2" : "border-[#111827]"}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-2">{t("Téléphone")}</label>
              <Input
                value={form.docPhone}
                onChange={(e) => handleChange("docPhone", e.target.value)}
                disabled={!editable}
                className={`${errors.docPhone ? "border-red-500 border-2" : "border-[#111827]"}`}
              />
            </div>
          </div>

          <div className="flex gap-3">
            {!editable ? (
              <Button onClick={() => setEditable(true)} variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
                <Edit3 className="w-4 h-4 mr-2" />
                {t("Modifie")}
              </Button>
            ) : (
              <Button onClick={save} disabled={saving} className="bg-[#ff6600] hover:bg-[#ff5500] text-white">
                <Save className="w-4 h-4 mr-2" />
                {saving ? t("Sauvegarde...") : t("Sauvegarde")}
              </Button>
            )}

            <Button onClick={() => navigate(-1)} variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
              {t("Sortie")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
