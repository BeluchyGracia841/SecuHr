"use client"

import { useState, useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import {
  getWorkStationById,
  updateWorkStation,
  getWorkStationEmployees,
  type StationEmployee,
  type WorkStation,
} from "@/service/workstation-service"
import { getApiErrorMessage } from "@/lib/api-error"

interface EditableFields {
  sname: string
  scontactName: string
  scontactTitle: string
  scontactPhone: string
  scontactEmail: string
  sopenDate: string
  status: "Actif" | "Inactif"
}

const emptyForm: EditableFields = {
  sname: "",
  scontactName: "",
  scontactTitle: "",
  scontactPhone: "",
  scontactEmail: "",
  sopenDate: "",
  status: "Actif",
}

export default function ModifyWorkStationPage() {
  const { t } = useTranslation(["settings", "common"])
  const { id: stationId } = useParams<{ id?: string }>()

  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [station, setStation] = useState<WorkStation | null>(null)
  const [formData, setFormData] = useState<EditableFields>(emptyForm)
  const [assigned, setAssigned] = useState<StationEmployee[] | null>(null)

  useEffect(() => {
    if (!stationId) return
    let cancelled = false
    const load = async () => {
      setLoading(true)
      setApiError(null)
      try {
        const data = await getWorkStationById(stationId)
        if (cancelled) return
        setStation(data)
        setFormData({
          sname: data.sname,
          scontactName: data.scontactName,
          scontactTitle: data.scontactTitle,
          scontactPhone: data.scontactPhone,
          scontactEmail: data.scontactEmail ?? "",
          sopenDate: data.sopenDate ? data.sopenDate.split("T")[0] : "",
          status: data.status,
        })
        // Pas d'endpoint pour lister les employés d'un poste, seulement leur nombre.
        try {
          const employees = await getWorkStationEmployees(stationId)
          if (!cancelled) setAssigned(employees)
        } catch {
          if (!cancelled) setAssigned(null)
        }
      } catch (err) {
        if (!cancelled) {
          setApiError(getApiErrorMessage(err, t("Poste de travail non trouvé")))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [stationId])

  const handleInputChange = (field: keyof EditableFields, value: string) => {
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

    if (!formData.sname.trim()) newErrors.sname = true
    if (!formData.scontactName.trim()) newErrors.scontactName = true
    if (!formData.scontactTitle) newErrors.scontactTitle = true
    if (!formData.scontactPhone.trim()) newErrors.scontactPhone = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!stationId) return
    if (!validateForm()) return

    setSaving(true)
    setApiError(null)
    try {
      const updated = await updateWorkStation(stationId, {
        sname: formData.sname,
        scontactName: formData.scontactName,
        scontactTitle: formData.scontactTitle,
        scontactPhone: formData.scontactPhone,
        scontactEmail: formData.scontactEmail || undefined,
        sopenDate: formData.sopenDate || undefined,
        status: formData.status,
      })
      setStation(updated)
      setIsEditing(false)
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de la mise à jour du poste de travail")))
    } finally {
      setSaving(false)
    }
  }

  const functions = ["Gestionnaire", "Superviseur", "Coordinatrice", "Responsable", "Directeur"]

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#111827]" />
      </div>
    )
  }

  if (!station) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <p className="text-red-500">{apiError ?? t("Poste de travail non trouvé")}</p>
        <Link to="/settings/workstations/list">
          <Button variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
            {t("Retour à la liste")}
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 py-8  flex items-center justify-center">
        <div className="bg-white rounded-lg shadow max-w-4xl w-full">
          <div className="p-6">
            <div className="flex flex-wrap gap-3 justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-[#111827]">{t("Détails du Poste de Travail")}</h2>
              <Button
                onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
                disabled={saving}
                className={isEditing ? "bg-[#ff6600] hover:bg-[#e55a00] text-white" : "bg-gray-300 text-gray-700"}
              >
                {saving ? t("Sauvegarde...") : isEditing ? t("Sauvegarde") : t("Modifie Poste")}
              </Button>
            </div>

            {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Code du Poste")}</label>
                  <Input placeholder={t("Code")} value={station.scode} disabled className="bg-gray-100 cursor-not-allowed" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Nom du Poste")}</label>
                  <Input
                    placeholder={t("Nom du poste")}
                    value={formData.sname}
                    onChange={(e) => handleInputChange("sname", e.target.value)}
                    disabled={!isEditing}
                    className={errors.sname ? "border-red-500" : ""}
                  />
                </div>
              </div>

              <hr className="my-4" />

              <h3 className="text-sm font-semibold text-[#111827]">{t("Contact Principal")}</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Nom du Contact")}</label>
                  <Input
                    placeholder={t("Nom complet")}
                    value={formData.scontactName}
                    onChange={(e) => handleInputChange("scontactName", e.target.value)}
                    disabled={!isEditing}
                    className={errors.scontactName ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Titre/Fonction")}</label>
                  <Select
                    value={formData.scontactTitle}
                    onValueChange={(value) => isEditing && handleInputChange("scontactTitle", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger disabled={!isEditing} className={errors.scontactTitle ? "border-red-500" : ""}>
                      <SelectValue />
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
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Téléphone")}</label>
                  <Input
                    placeholder={t("Téléphone")}
                    value={formData.scontactPhone}
                    onChange={(e) => handleInputChange("scontactPhone", e.target.value)}
                    disabled={!isEditing}
                    className={errors.scontactPhone ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Email")}</label>
                  <Input
                    placeholder={t("Email")}
                    value={formData.scontactEmail}
                    onChange={(e) => handleInputChange("scontactEmail", e.target.value)}
                    disabled={!isEditing}
                    className={errors.scontactEmail ? "border-red-500" : ""}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Date d'Ouverture")}</label>
                  <Input
                    type="date"
                    value={formData.sopenDate}
                    onChange={(e) => handleInputChange("sopenDate", e.target.value)}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Statut")}</label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => isEditing && handleInputChange("status", value as "Actif" | "Inactif")}
                    disabled={!isEditing}
                  >
                    <SelectTrigger disabled={!isEditing}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Actif">{t("Actif")}</SelectItem>
                      <SelectItem value="Inactif">{t("Inactif")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <hr className="my-4" />

              <div className="flex flex-wrap gap-3 justify-between items-center mb-4">
                <h3 className="text-sm font-semibold text-[#111827]">{t("Adresse du Poste")}</h3>
                <Link to={`/settings/workstations/modify/${stationId ?? ""}/adddress`}>
                  <Button variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
                    {t("Modifie Adresse")}
                  </Button>
                </Link>
              </div>
              <p className="text-sm text-gray-600">
                {station.saddress ?? station.address?.completeAddress ?? t("Aucune adresse attachée.")}
              </p>

              <hr className="my-4" />

              <h3 className="text-sm font-semibold text-[#111827]">{t("Agents et Employés Assignés")}</h3>
              <p className="text-sm text-gray-600">
                {assigned !== null
                  ? t("{{count}} employé(s) affecté(s) à ce poste.", { count: assigned.length })
                  : t("Nombre d'employés affectés indisponible.")}
              </p>
              {assigned && assigned.length > 0 && (
                <ul className="mt-2 divide-y text-sm text-[#111827]">
                  {assigned.map((a) => (
                    <li key={a.assCode} className="flex justify-between py-2">
                      <Link to={`/hr/employees/${a.empCode}`} className="hover:underline">{a.employeeName}</Link>
                      <span className="text-gray-500">{a.empCode}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-between">
            <Link to="/settings/workstations/list">
              <Button variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
                {t("Sortie")}
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
