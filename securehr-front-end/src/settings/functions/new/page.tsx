"use client"

import type React from "react"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { createFunction } from "@/service/function-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function NewFunctionPage() {
    const { t } = useTranslation(["settings", "common"])
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        funcName: "",
        funcDescrip: "",
    })
    const [errors, setErrors] = useState<Record<string, boolean>>({})
    const [saving, setSaving] = useState(false)
    const [apiError, setApiError] = useState<string | null>(null)

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
        // Clear error when user starts typing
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

    const handleSave = async () => {
        if (!validateForm()) {
            return
        }

        setSaving(true)
        setApiError(null)
        try {
            await createFunction(formData)
            navigate("/settings/functions/list")
        } catch (err) {
            setApiError(getApiErrorMessage(err, t("Erreur lors de la création de la fonction")))
        } finally {
            setSaving(false)
        }
    }

    const handleCancel = () => {
        navigate("/settings/functions/list")
    }

    const isFormValid =
        formData.funcName.trim() && formData.funcDescrip.trim() && formData.funcDescrip.length <= 120

    return (
        <div className="min-h-screen bg-gray-50">
            <main className="container mx-auto px-6 py-8">
                <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm border p-8">
                    <h2 className="text-2xl font-semibold text-[#111827] mb-6">{t("Créer une Nouvelle Fonction")}</h2>

                    {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="funcName" className="text-[#111827] font-medium">
                                {t("Nom de la Fonction")} <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="funcName"
                                name="funcName"
                                value={formData.funcName}
                                onChange={handleChange}
                                placeholder={t("Ex: Agent de Sécurité")}
                                maxLength={80}
                                className={errors.funcName ? "border-red-500" : ""}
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
                                placeholder={t("Description des principales responsabilités du rôle (max 120 caractères)")}
                                maxLength={120}
                                rows={4}
                                className={errors.funcDescrip ? "border-red-500" : ""}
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
                        <Button onClick={handleCancel} variant="outline" className="border-[#111827] text-[#111827] bg-transparent">
                            {t("Ignore")}
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={!isFormValid || saving}
                            className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? t("Sauvegarde...") : t("Sauvegarde")}
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    )
}
