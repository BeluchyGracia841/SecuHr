"use client"
import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X, Save, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ModifySchedulePage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const { t } = useTranslation(["settings", "common"])
    const [isEditing, setIsEditing] = useState(false)

    const [formData, setFormData] = useState({
        name: "Horaire de Jour Standard",
        abbreviation: "JR01",
        description: "Horaire de jour pour agents de sécurité réguliers",
        startDay: "0",
        startTime: "08:00",
        endDay: "0",
        endTime: "16:00",
        overtimeStatus: "Applicable",
        overtimeMethod: "Journalier",
        overtimeStartHour: "8",
    })

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
    }

    const handleEdit = () => {
        setIsEditing(true)
    }

    const handleSave = () => {
    console.log("Saving schedule modifications for ID:", id, formData)
    setIsEditing(false)
  }

    const handleClose = () => {
        navigate("/settings/schedules/list")
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <main className="container mx-auto px-6 py-8">
                <Card className="max-w-3xl mx-auto">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold text-[#111827]">{t("Modifier l'Horaire")}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-[#111827] font-semibold">
                                    {t("Nom de l'horaire")}
                                </Label>
                                <Input id="name" value={formData.name} disabled className="bg-gray-100" />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="abbreviation" className="text-[#111827] font-semibold">
                                    {t("Code")}
                                </Label>
                                <Input id="abbreviation" value={formData.abbreviation} disabled className="bg-gray-100" />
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
                                disabled={!isEditing}
                                rows={3}
                                maxLength={120}
                                className={!isEditing ? "bg-gray-100" : ""}
                            />
                            {isEditing && (
                                <p className="text-xs text-muted-foreground">{t("{{n}}/120 caractères", { n: formData.description.length })}</p>
                            )}
                        </div>

                        <div className="border-t pt-6">
                            <h3 className="text-lg font-semibold text-[#111827] mb-4">{t("Horaire de Travail")}</h3>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="startDay" className="text-[#111827] font-semibold">
                                        {t("Jour Initial")}
                                    </Label>
                                    <Input id="startDay" value={t("Jour {{day}}", { day: formData.startDay })} disabled className="bg-gray-100" />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="startTime" className="text-[#111827] font-semibold">
                                        {t("Heure de Début")}
                                    </Label>
                                    <Input id="startTime" value={formData.startTime} disabled className="bg-gray-100" />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="endDay" className="text-[#111827] font-semibold">
                                        {t("Jour Final")}
                                    </Label>
                                    <Input id="endDay" value={t("Jour {{day}}", { day: formData.endDay })} disabled className="bg-gray-100" />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="endTime" className="text-[#111827] font-semibold">
                                        {t("Heure de Fin")}
                                    </Label>
                                    <Input id="endTime" value={formData.endTime} disabled className="bg-gray-100" />
                                </div>
                            </div>
                        </div>

                        <div className="border-t pt-6">
                            <h3 className="text-lg font-semibold text-[#111827] mb-4">{t("Heures Supplémentaires")}</h3>
                            <div className="grid grid-cols-3 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="overtimeStatus" className="text-[#111827] font-semibold">
                                        {t("Statut")}
                                    </Label>
                                    <Select
                                        value={formData.overtimeStatus}
                                        onValueChange={(value) => handleChange("overtimeStatus", value)}
                                        disabled={!isEditing}
                                    >
                                        <SelectTrigger className={!isEditing ? "bg-gray-100" : ""}>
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
                                        {t("Méthode")}
                                    </Label>
                                    <Select
                                        value={formData.overtimeMethod}
                                        onValueChange={(value) => handleChange("overtimeMethod", value)}
                                        disabled={!isEditing}
                                    >
                                        <SelectTrigger className={!isEditing ? "bg-gray-100" : ""}>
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
                                        {t("Début après (heures)")}
                                    </Label>
                                    <Input
                                        id="overtimeStartHour"
                                        type="number"
                                        min="1"
                                        value={formData.overtimeStartHour}
                                        onChange={(e) => handleChange("overtimeStartHour", e.target.value)}
                                        disabled={!isEditing}
                                        className={!isEditing ? "bg-gray-100" : ""}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-4 pt-6 border-t">
                            <Button onClick={handleClose} variant="outline" className="text-[#111827] bg-transparent">
                                <X className="w-4 h-4 mr-2" />
                                {t("Ferme")}
                            </Button>
                            {!isEditing ? (
                                <Button onClick={handleEdit} className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white">
                                    <Edit className="w-4 h-4 mr-2" />
                                    {t("Modifie")}
                                </Button>
                            ) : (
                                <Button onClick={handleSave} className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white">
                                    <Save className="w-4 h-4 mr-2" />
                                    {t("Sauvegarde")}
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    )
}
