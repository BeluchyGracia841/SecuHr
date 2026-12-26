"use client"
import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X, Save, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    getScheduleTypeByName,
    updateScheduleType,
    toInputTime,
} from "@/service/schedule-service"
import { getApiErrorMessage } from "@/lib/api-error"

export default function ModifySchedulePage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const schedName = id ? decodeURIComponent(id) : ""
    const { t } = useTranslation(["settings", "common"])
    const [isEditing, setIsEditing] = useState(false)
    const [loading, setLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [apiError, setApiError] = useState<string | null>(null)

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

    useEffect(() => {
        if (!schedName) return
        getScheduleTypeByName(schedName)
            .then((schedule) =>
                setFormData({
                    name: schedule.schedName,
                    abbreviation: schedule.schedAbrev,
                    description: schedule.schedDescrip ?? "",
                    startDay: String(schedule.startDayInitial),
                    startTime: toInputTime(schedule.schedStartTime),
                    endDay: String(schedule.endDayInitial),
                    endTime: toInputTime(schedule.schedEndTime),
                    overtimeStatus: schedule.overtimeStatus,
                    overtimeMethod: schedule.overtimeMethod,
                    overtimeStartHour: String(schedule.overtimeStartHour),
                }),
            )
            .catch((err) =>
                setApiError(
                    getApiErrorMessage(err, "Erreur lors du chargement de l'horaire"),
                ),
            )
            .finally(() => setLoading(false))
    }, [schedName])

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
    }

    const handleEdit = () => {
        setIsEditing(true)
    }

    const handleSave = async () => {
        setIsSaving(true)
        setApiError(null)
        try {
            await updateScheduleType(schedName, {
                schedName: formData.name.trim(),
                schedAbrev: formData.abbreviation.trim(),
                schedDescrip: formData.description.trim() || undefined,
                startDayInitial: Number(formData.startDay),
                schedStartTime: formData.startTime,
                endDayInitial: Number(formData.endDay),
                schedEndTime: formData.endTime,
                overtimeStatus: formData.overtimeStatus as "Applicable" | "Non-applicable",
                overtimeMethod: formData.overtimeMethod as "Journalier" | "Hebdomadaire",
                overtimeStartHour: Number(formData.overtimeStartHour),
            })
            setIsEditing(false)
            navigate("/settings/schedules/list")
        } catch (err) {
            setApiError(
                getApiErrorMessage(err, "Erreur lors de la mise à jour de l'horaire"),
            )
        } finally {
            setIsSaving(false)
        }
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
                        {apiError && (
                            <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                {apiError}
                            </p>
                        )}
                        {loading && (
                            <p className="text-sm text-muted-foreground">{t("Chargement...")}</p>
                        )}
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
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                                <Button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white disabled:opacity-50"
                                >
                                    <Save className="w-4 h-4 mr-2" />
                                    {isSaving ? t("Enregistrement...") : t("Sauvegarde")}
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    )
}
