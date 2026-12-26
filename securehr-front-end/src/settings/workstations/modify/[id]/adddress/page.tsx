"use client"

import { useState, useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { getWorkStationById } from "@/service/workstation-service"
import { getAddressById, updateAddress, createAddress } from "@/service/address-service"
import { getApiErrorMessage } from "@/lib/api-error"

interface AddressFormData {
  number: string
  street1: string
  street2: string
  city: string
  state: string
  country: string
}

const emptyForm: AddressFormData = {
  number: "",
  street1: "",
  street2: "",
  city: "",
  state: "",
  country: "",
}

// Note (limitation backend) : UpdateStationDto (PUT /api/Station/{code}) n'expose pas de
// champ SaddressCode. Il est donc possible de MODIFIER l'adresse déjà liée à un poste
// (via PUT /api/Address/{id}), mais pas d'en LIER une nouvelle depuis cette page tant que
// le poste n'a pas déjà une SaddressCode : il faudrait que le backend ajoute SaddressCode à
// UpdateStationDto, ou un endpoint dédié (ex: PATCH /Station/{code}/address).
export default function ModifyAddressPage() {
  const { t } = useTranslation(["settings", "common"])
  const { id: stationId } = useParams<{ id?: string }>()

  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [infoMessage, setInfoMessage] = useState<string | null>(null)
  const [addressCode, setAddressCode] = useState<number | null>(null)
  const [stationName, setStationName] = useState("")
  const [formData, setFormData] = useState<AddressFormData>(emptyForm)

  useEffect(() => {
    if (!stationId) return
    let cancelled = false
    const load = async () => {
      setLoading(true)
      setApiError(null)
      try {
        const station = await getWorkStationById(stationId)
        if (cancelled) return
        setStationName(station.sname)

        if (station.saddressCode) {
          const address = await getAddressById(station.saddressCode)
          if (cancelled) return
          setAddressCode(address.addressCode)
          setFormData({
            number: address.number ?? "",
            street1: address.street1,
            street2: address.street2 ?? "",
            city: address.city,
            state: address.state,
            country: address.country,
          })
        } else {
          setInfoMessage(
            t(
              "Ce poste n'a pas encore d'adresse liée. Le backend actuel (PUT /Station/{code}) ne permet pas d'assigner une SaddressCode à un poste existant, donc une adresse créée ici ne pourra pas être automatiquement liée à ce poste tant que ce point n'est pas corrigé côté API.",
            ),
          )
        }
      } catch (err) {
        if (!cancelled) {
          setApiError(getApiErrorMessage(err, t("Erreur lors du chargement de l'adresse")))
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

  const handleInputChange = (field: keyof AddressFormData, value: string) => {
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
      if (addressCode) {
        // L'adresse existe déjà et est liée au poste : mise à jour réelle.
        await updateAddress(addressCode, {
          number: formData.number || undefined,
          street1: formData.street1,
          street2: formData.street2 || undefined,
          city: formData.city,
          state: formData.state,
          country: formData.country,
        })
      } else {
        // Aucune adresse liée : on la crée, mais voir la note de limitation backend
        // ci-dessus - elle ne sera pas automatiquement rattachée au poste.
        const created = await createAddress({
          number: formData.number || undefined,
          street1: formData.street1,
          street2: formData.street2 || undefined,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          category: "Station",
        })
        setAddressCode(created.addressCode)
        setInfoMessage(
          t(
            "Adresse #{{code}} créée, mais non liée au poste (limitation backend : voir commentaire en haut du fichier).",
            { code: created.addressCode },
          ),
        )
      }
      setIsEditing(false)
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de l'enregistrement de l'adresse")))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#111827]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow max-w-2xl">
          <div className="p-6">
            <div className="flex flex-wrap gap-3 justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-[#111827]">{t("Modification d'Adresse")}</h2>
              <Button
                onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
                disabled={saving}
                className={isEditing ? "bg-[#ff6600] hover:bg-[#e55a00] text-white" : "bg-gray-300 text-gray-700"}
              >
                {saving ? t("Sauvegarde...") : isEditing ? t("Sauvegarde") : t("Modifie")}
              </Button>
            </div>

            {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}
            {infoMessage && <p className="text-sm text-amber-600 mb-4">{infoMessage}</p>}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1">{t("Domicilié (Inactif)")}</label>
                <Input value={stationName} disabled className="bg-gray-100" />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1">{t("Numéro (optionnel)")}</label>
                <Input
                  value={formData.number}
                  onChange={(e) => handleInputChange("number", e.target.value)}
                  disabled={!isEditing}
                  maxLength={20}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1">{t("Rue - Ligne 1 *")}</label>
                <Input
                  value={formData.street1}
                  onChange={(e) => handleInputChange("street1", e.target.value)}
                  disabled={!isEditing}
                  maxLength={80}
                  className={errors.street1 ? "border-red-500" : ""}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1">{t("Rue - Ligne 2 (optionnel)")}</label>
                <Input
                  value={formData.street2}
                  onChange={(e) => handleInputChange("street2", e.target.value)}
                  disabled={!isEditing}
                  maxLength={80}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Ville *")}</label>
                  <Input
                    value={formData.city}
                    onChange={(e) => handleInputChange("city", e.target.value)}
                    disabled={!isEditing}
                    maxLength={40}
                    className={errors.city ? "border-red-500" : ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1">{t("Région *")}</label>
                  <Input
                    value={formData.state}
                    onChange={(e) => handleInputChange("state", e.target.value)}
                    disabled={!isEditing}
                    maxLength={16}
                    className={errors.state ? "border-red-500" : ""}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1">{t("Pays *")}</label>
                <Select
                  value={formData.country}
                  onValueChange={(value) => isEditing && handleInputChange("country", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger disabled={!isEditing} className={errors.country ? "border-red-500" : ""}>
                    <SelectValue placeholder={t("Sélectionner un pays")} />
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
            <Link to={`/settings/workstations/modify/${stationId ?? ""}`}>
              <Button variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
                {t("Sortie")}
              </Button>
            </Link>
            {isEditing && (
              <Button onClick={handleSave} disabled={saving} className="bg-[#ff6600] hover:bg-[#e55a00] text-white">
                {saving ? t("Sauvegarde...") : t("Sauvegarde")}
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
