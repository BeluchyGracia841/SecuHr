"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X, Save } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function NewSchedulePage() {
    const navigate = useNavigate()
    const { t } = useTranslation(["settings", "common"])
    const [formData, setFormData] = useState({
        name: "",
        abbreviation: "",
        description: "",
        startDay: "0",
        startTime: "",
        endDay: "0",
        endTime: "",
        overtimeStatus: "Applicable",
        overtimeMethod: "Journalier",
        overtimeStartHour: "",
    })

    const [errors, setErrors] = useState<Record<string, boolean>>({})

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: false }))
        }
    }

    const validateForm = () => {
        const newErrors: Record<string, boolean> = {}

        if (!formData.name.trim()) newErrors.name = true
        if (!formData.abbreviation.trim() || formData.abbreviation.length > 4) newErrors.abbreviation = true
        if (!formData.startTime) newErrors.startTime = true
        if (!formData.endTime) newErrors.endTime = true
        if (!formData.overtimeStartHour) newErrors.overtimeStartHour = true

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSave = () => {
        if (validateForm()) {
            console.log("Saving schedule:", formData)
            navigate("/settings/schedules/list")
        }
    }

    const handleCancel = () => {
        navigate("/settings/schedules/list")
    }

    const isFormValid =
        formData.name.trim() &&
        formData.abbreviation.trim() &&
        formData.abbreviation.length <= 4 &&
        formData.startTime &&
        formData.endTime &&
        formData.overtimeStartHour

    return (
        <div className="min-h-screen bg-gray-50">
            <main className="container mx-auto px-6 py-8">
                <Card className="max-w-3xl mx-auto">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold text-[#111827]">{t("Créer un Nouvel Horaire")}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-[#111827] font-semibold">
                                    {t("Nom de l'horaire")} <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => handleChange("name", e.target.value)}
                                    placeholder={t("Ex: Horaire de Jour Standard")}
                                    className={errors.name ? "border-red-500" : ""}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="abbreviation" className="text-[#111827] font-semibold">
                                    {t("Code (max 4 caractères)")} <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="abbreviation"
                                    value={formData.abbreviation}
                                    onChange={(e) => handleChange("abbreviation", e.target.value.toUpperCase())}
                                    placeholder={t("Ex: JR01")}
                                    maxLength={4}
                                    className={errors.abbreviation ? "border-red-500" : ""}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description" className="text-[#111827] font-semibold">
                                {t("Description")}
                            </Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => handleChange("description", e.target.value)}
                                placeholder={t("Description de l'horaire et population cible...")}
                                rows={3}
                                maxLength={120}
                            />
                            <p className="text-xs text-muted-foreground">{t("{{n}}/120 caractères", { n: formData.description.length })}</p>
                        </div>

                        <div className="border-t pt-6">
                            <h3 className="text-lg font-semibold text-[#111827] mb-4">{t("Horaire de Travail")}</h3>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="startDay" className="text-[#111827] font-semibold">
                                        {t("Jour Initial")} <span className="text-red-500">*</span>
                                    </Label>
                                    <Select value={formData.startDay} onValueChange={(value) => handleChange("startDay", value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="0">{t("Jour 0")}</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="startTime" className="text-[#111827] font-semibold">
                                        {t("Heure de Début")} <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="startTime"
                                        type="time"
                                        value={formData.startTime}
                                        onChange={(e) => handleChange("startTime", e.target.value)}
                                        className={errors.startTime ? "border-red-500" : ""}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="endDay" className="text-[#111827] font-semibold">
                                        {t("Jour Final")} <span className="text-red-500">*</span>
                                    </Label>
                                    <Select value={formData.endDay} onValueChange={(value) => handleChange("endDay", value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="0">{t("Jour 0")}</SelectItem>
                                            <SelectItem value="1">{t("Jour 1")}</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="endTime" className="text-[#111827] font-semibold">
                                        {t("Heure de Fin")} <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="endTime"
                                        type="time"
                                        value={formData.endTime}
                                        onChange={(e) => handleChange("endTime", e.target.value)}
                                        className={errors.endTime ? "border-red-500" : ""}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="border-t pt-6">
                            <h3 className="text-lg font-semibold text-[#111827] mb-4">{t("Heures Supplémentaires")}</h3>
                            <div className="grid grid-cols-3 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="overtimeStatus" className="text-[#111827] font-semibold">
                                        {t("Statut")} <span className="text-red-500">*</span>
                                    </Label>
                                    <Select
                                        value={formData.overtimeStatus}
                                        onValueChange={(value) => handleChange("overtimeStatus", value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Applicable">{t("Applicable")}</SelectItem>
                                            <SelectItem value="Non-applicable">{t("Non-applicable")}</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="overtimeMethod" className="text-[#111827] font-semibold">
                                        {t("Méthode")} <span className="text-red-500">*</span>
                                    </Label>
                                    <Select
                                        value={formData.overtimeMethod}
                                        onValueChange={(value) => handleChange("overtimeMethod", value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Journalier">{t("Journalier")}</SelectItem>
                                            <SelectItem value="Hebdomadaire">{t("Hebdomadaire")}</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="overtimeStartHour" className="text-[#111827] font-semibold">
                                        {t("Début après (heures)")} <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="overtimeStartHour"
                                        type="number"
                                        min="1"
                                        value={formData.overtimeStartHour}
                                        onChange={(e) => handleChange("overtimeStartHour", e.target.value)}
                                        placeholder={t("Ex: 8")}
                                        className={errors.overtimeStartHour ? "border-red-500" : ""}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-4 pt-6 border-t">
                            <Button onClick={handleCancel} variant="outline" className="text-[#111827] bg-transparent">
                                <X className="w-4 h-4 mr-2" />
                                {t("Ignore")}
                            </Button>
                            <Button
                                onClick={handleSave}
                                disabled={!isFormValid}
                                className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white disabled:opacity-50"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                {t("Sauvegarde")}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    )
}
