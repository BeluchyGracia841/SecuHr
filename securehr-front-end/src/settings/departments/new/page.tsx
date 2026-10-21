"use client"
import type React from "react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createDepartment } from "@/service/department-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function NewDepartmentPage() {
    const { t } = useTranslation(["settings", "common"])
    const [formData, setFormData] = useState({
        deptName: "",
        deptDescrip: "",
        deptStatus: "Actif" as "Actif" | "Fermé",
        deptLead: "",
    })
    const [errors, setErrors] = useState<Record<string, boolean>>({})
    const [saving, setSaving] = useState(false)
    const [apiError, setApiError] = useState<string | null>(null)
    const navigate = useNavigate()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Validate required fields
        const newErrors: Record<string, boolean> = {}
        if (!formData.deptName.trim()) newErrors.deptName = true
        if (!formData.deptDescrip.trim()) newErrors.deptDescrip = true

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            return
        }

        setSaving(true)
        setApiError(null)
        try {
            await createDepartment(formData)
            navigate("/settings/departments/list")
        } catch (err) {
            setApiError(getApiErrorMessage(err, t("Erreur lors de la création du département")))
        } finally {
            setSaving(false)
        }
    }

    const handleCancel = () => {
        navigate("/settings/departments/list")
    }

    return (
        <div className="min-h-screen bg-gray-50">

            <main className="container mx-auto px-6 py-8">
                <Card className="max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold text-[#111827]">{t("Créer un Nouveau Département")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {apiError && <p className="text-sm text-red-500 mb-4">{apiError}</p>}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="deptName">
                                    {t("Nom du Département")} <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="deptName"
                                    value={formData.deptName}
                                    onChange={(e) => {
                                        setFormData({ ...formData, deptName: e.target.value })
                                        setErrors({ ...errors, deptName: false })
                                    }}
                                    className={errors.deptName ? "border-red-500" : ""}
                                    placeholder={t("Ex: Sécurité Résidentielle")}
                                />
                                {errors.deptName && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="deptDescrip">
                                    {t("Description")} <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="deptDescrip"
                                    value={formData.deptDescrip}
                                    onChange={(e) => {
                                        setFormData({ ...formData, deptDescrip: e.target.value })
                                        setErrors({ ...errors, deptDescrip: false })
                                    }}
                                    className={errors.deptDescrip ? "border-red-500" : ""}
                                    placeholder={t("Décrivez la mission principale du département")}
                                    rows={4}
                                    maxLength={120}
                                />
                                {errors.deptDescrip && <p className="text-sm text-red-500">{t("Ce champ est obligatoire")}</p>}
                                <p className="text-sm text-muted-foreground">{t("{{n}}/120 caractères", { n: formData.deptDescrip.length })}</p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="deptLead">{t("Chef de Département")}</Label>
                                <Input
                                    id="deptLead"
                                    value={formData.deptLead}
                                    onChange={(e) => setFormData({ ...formData, deptLead: e.target.value })}
                                    placeholder={t("Nom de l'employé responsable (optionnel)")}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="deptStatus">
                                    {t("Statut")} <span className="text-red-500">*</span>
                                </Label>
                                <Select
                                    value={formData.deptStatus}
                                    onValueChange={(value) => setFormData({ ...formData, deptStatus: value as "Actif" | "Fermé" })}
                                >
                                    <SelectTrigger id="deptStatus">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Actif">{t("Actif")}</SelectItem>
                                        <SelectItem value="Fermé">{t("Fermé")}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex justify-end gap-4 pt-4">
                                <Button type="button" variant="outline" onClick={handleCancel}>
                                    <X className="w-4 h-4 mr-2" />
                                    {t("Ignore")}
                                </Button>
                                <Button type="submit" disabled={saving} className="bg-[#ff6600] hover:bg-[#ff6600]/90">
                                    <Save className="w-4 h-4 mr-2" />
                                    {saving ? t("Sauvegarde...") : t("Sauvegarde")}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </main>
        </div>
    )
}
