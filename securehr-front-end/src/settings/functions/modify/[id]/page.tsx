"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { getFunctionById, updateFunction } from "@/service/function-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function ModifyFunctionPage() {
  const { t } = useTranslation(["settings", "common"])

  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const funcCode = Number(id)

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    funcCode: 0,
    funcName: "",
    funcDescrip: "",
  })
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  useEffect(() => {
    getFunctionById(funcCode)
      .then((func) =>
        setFormData({
          funcCode: func.funcCode,
          funcName: func.funcName,
          funcDescrip: func.funcDescrip,
        }),
      )
      .catch((err) => setApiError(getApiErrorMessage(err, t("Erreur lors du chargement de la fonction"))))
      .finally(() => setLoading(false))
  }, [funcCode])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: false }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {}

    if (!formData.funcName.trim()) {
      newErrors.funcName = true
    }
    if (!formData.funcDescrip.trim()) {
      newErrors.funcDescrip = true
    }
    if (formData.funcDescrip.length > 120) {
      newErrors.funcDescrip = true
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleModify = () => {
    setIsEditing(true)
  }

  const handleSave = async () => {
    if (!validateForm()) {
      return
    }

    setSaving(true)
    setApiError(null)
    try {
      await updateFunction(funcCode, {
        funcName: formData.funcName,
        funcDescrip: formData.funcDescrip,
      })
      setIsEditing(false)
      navigate("/settings/functions/list")
    } catch (err) {
      setApiError(getApiErrorMessage(err, t("Erreur lors de la mise à jour de la fonction")))
    } finally {
      setSaving(false)
    }
  }

  const handleClose = () => {
     navigate("/settings/functions/list")
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm border p-8">
          <h2 className="text-2xl font-semibold text-[#111827] mb-6">{t("Modifier la Fonction")}</h2>

          {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}

          {loading ? (
            <p className="text-sm text-muted-foreground">{t("Chargement...")}</p>
          ) : (
          <>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="funcCode" className="text-[#111827] font-medium">
                {t("Code")}
              </Label>
              <Input id="funcCode" name="funcCode" value={formData.funcCode} disabled className="bg-gray-100" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="funcName" className="text-[#111827] font-medium">
                {t("Nom de la Fonction")} <span className="text-red-500">*</span>
              </Label>
              <Input
                id="funcName"
                name="funcName"
                value={formData.funcName}
                onChange={handleChange}
                disabled={!isEditing}
                maxLength={80}
                className={`${!isEditing ? "bg-gray-100" : ""} ${errors.funcName ? "border-red-500" : ""}`}
              />
              {errors.funcName && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="funcDescrip" className="text-[#111827] font-medium">
                {t("Description")} <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="funcDescrip"
                name="funcDescrip"
                value={formData.funcDescrip}
                onChange={handleChange}
                disabled={!isEditing}
                maxLength={120}
                rows={4}
                className={`${!isEditing ? "bg-gray-100" : ""} ${errors.funcDescrip ? "border-red-500" : ""}`}
              />
              <div className="flex flex-wrap gap-3 justify-between items-center">
                {errors.funcDescrip && (
                  <p className="text-sm text-red-500">{t("Ce champ est obligatoire (max 120 caractères)")}</p>
                )}
                <p className="text-sm text-muted-foreground ml-auto">{t("{{n}}/120 caractères", { n: formData.funcDescrip.length })}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-4 mt-8">
            <Button onClick={handleClose} variant="outline" className="border-[#111827] text-[#111827] bg-transparent">
              {t("Ferme")}
            </Button>
            {!isEditing ? (
              <Button onClick={handleModify} className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white">
                {t("Modifie")}
              </Button>
            ) : (
              <Button onClick={handleSave} disabled={saving} className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white">
                {saving ? t("Sauvegarde...") : t("Sauvegarde")}
              </Button>
            )}
          </div>
          </>
          )}
        </div>
      </main>
    </div>
  )
}
