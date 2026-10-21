"use client"

import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createWorkStation } from "@/service/workstation-service"
import { getApiErrorMessage } from "@/lib/api-error"

// Le brouillon est conservé en sessionStorage le temps que l'utilisateur navigue
// vers la sous-page "Adresse" et en revienne, sans perdre sa saisie.
const DRAFT_KEY = "workstationDraft"
const ADDRESS_CODE_KEY = "workstationAddressCode"

interface DraftFormData {
  scode: string
  sname: string
  scontactName: string
  scontactTitle: string
  scontactPhone: string
  scontactEmail: string
  sopenDate: string
  status: "Actif" | "Inactif"
}

const defaultFormData: DraftFormData = {
  scode: "",
  sname: "",
  scontactName: "",
  scontactTitle: "",
  scontactPhone: "",
  scontactEmail: "",
  sopenDate: new Date().toISOString().split("T")[0],
  status: "Actif",
}

export default function NewWorkStationPage() {
  const { t } = useTranslation(["settings", "common"])
  const navigate = useNavigate()
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const [formData, setFormData] = useState<DraftFormData>(() => {
    const draft = sessionStorage.getItem(DRAFT_KEY)
    if (draft) {
      try {
        return { ...defaultFormData, ...JSON.parse(draft) }
      } catch {
        // brouillon corrompu, on repart d'un formulaire vide
      }
    }
    return defaultFormData
  })

  const [saddressCode] = useState<number | undefined>(() => {
    const stored = sessionStorage.getItem(ADDRESS_CODE_KEY)
    return stored ? Number(stored) : undefined
  })

  // Persiste le brouillon à chaque changement pour survivre à la navigation
  // vers/depuis la page d'adresse.
  useEffect(() => {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(formData))
  }, [formData])

  const handleInputChange = (field: keyof DraftFormData, value: string) => {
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

    if (!formData.scode.trim()) newErrors.scode = true
    if (formData.scode.trim().length > 6) newErrors.scode = true
    if (!formData.sname.trim()) newErrors.sname = true
    if (!formData.scontactName.trim()) newErrors.scontactName = true
    if (!formData.scontactTitle) newErrors.scontactTitle = true
    if (!formData.scontactPhone.trim()) newErrors.scontactPhone = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const addressButtonActive = Boolean(
    formData.scode.trim() &&
      formData.sname.trim() &&
      formData.scontactName.trim() &&
      formData.scontactTitle &&
      formData.scontactPhone.trim(),
  )

  const handleGoToAddress = () => {
    if (!validateForm()) return
    navigate("/settings/workstations/new/address")
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setSaving(true)
    setApiError(null)
    try {
      await createWorkStation({
        scode: formData.scode.trim(),
        sname: formData.sname,
        scontactName: formData.scontactName,
        scontactTitle: formData.scontactTitle,
        scontactPhone: formData.scontactPhone,
        scontactEmail: formData.scontactEmail || undefined,
        sopenDate: formData.sopenDate,
        status: formData.status,
        saddressCode,
      })
      sessionStorage.removeItem(DRAFT_KEY)
      sessionStorage.removeItem(ADDRESS_CODE_KEY)
      navigate("/settings/workstations/list")
    } catch (err) {
      setApiError(
        getApiErrorMessage(err, t("Erreur lors de la création du poste de travail")),
      )
    } finally {
      setSaving(false)
    }
  }

  const functions = ["Gestionnaire", "Superviseur", "Coordinatrice", "Responsable", "Directeur"]

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 py-8 flex items-center justify-center min-h-screen">
        <div className="bg-white rounded-lg shadow max-w-2xl w-full">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-[#111827] mb-6">{t("Informations du Poste de Travail")}</h2>
            {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">
                    {t("Code du Poste * (6 caractères max)")}
                  </label>
                  <Input
                    placeholder={t("Ex: HQ0001")}
                    maxLength={6}
                    value={formData.scode}
                    onChange={(e) => handleInputChange("scode", e.target.value)}
                    className={errors.scode ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Nom du Poste *")}</label>
                  <Input
                    placeholder={t("Ex: Siège Social - Principal")}
                    maxLength={40}
                    value={formData.sname}
                    onChange={(e) => handleInputChange("sname", e.target.value)}
                    className={errors.sname ? "border-red-500" : ""}
                  />
                </div>
              </div>

              <hr className="my-4" />

              <h3 className="text-sm font-semibold text-[#111827]">{t("Contact Principal")}</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Nom du Contact *")}</label>
                  <Input
                    placeholder={t("Nom complet")}
                    maxLength={60}
                    value={formData.scontactName}
                    onChange={(e) => handleInputChange("scontactName", e.target.value)}
                    className={errors.scontactName ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Titre/Fonction *")}</label>
                  <Select
                    value={formData.scontactTitle}
                    onValueChange={(value) => handleInputChange("scontactTitle", value)}
                  >
                    <SelectTrigger className={errors.scontactTitle ? "border-red-500" : ""}>
                      <SelectValue placeholder={t("Sélectionner une fonction")} />
                    </SelectTrigger>
                    <SelectContent>
                      {functions.map((func) => (
                        <SelectItem key={func} value={func}>
                          {t(func)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">
                    {t("Téléphone * (16 caractères max)")}
                  </label>
                  <Input
                    placeholder="509 4676-1234"
                    maxLength={16}
                    value={formData.scontactPhone}
                    onChange={(e) => handleInputChange("scontactPhone", e.target.value)}
                    className={errors.scontactPhone ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Email (100 caractères max)")}</label>
                  <Input
                    type="email"
                    placeholder="contact@company.com"
                    maxLength={100}
                    value={formData.scontactEmail}
                    onChange={(e) => handleInputChange("scontactEmail", e.target.value)}
                  />
                </div>
              </div>

              <hr className="my-4" />

              <h3 className="text-sm font-semibold text-[#111827]">{t("Adresse")}</h3>
              <p className="text-sm text-gray-600">
                {saddressCode
                  ? t("Adresse #{{code}} attachée à ce poste.", { code: saddressCode })
                  : t("Aucune adresse attachée pour l'instant (optionnel).")}
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date d'Ouverture *")}</label>
                  <Input
                    type="date"
                    value={formData.sopenDate}
                    onChange={(e) => handleInputChange("sopenDate", e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Statut")}</label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => handleInputChange("status", value as "Actif" | "Inactif")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Actif">{t("Actif")}</SelectItem>
                      <SelectItem value="Inactif">{t("Inactif")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-between items-center">
            <Link to="/settings/workstations/list">
              <Button variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
                {t("Ignore")}
              </Button>
            </Link>
            <div className="flex gap-2">
              <Button
                type="button"
                onClick={handleGoToAddress}
                disabled={!addressButtonActive}
                className={`${addressButtonActive ? "bg-[#ff6600] hover:bg-[#e55a00]" : "bg-gray-400"} text-white`}
              >
                {t("Adresse")}
              </Button>
              <Button onClick={handleSave} disabled={saving} className="bg-[#ff6600] hover:bg-[#e55a00] text-white">
                {saving ? t("Sauvegarde...") : t("Sauvegarde")}
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
