"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertCircle, Plus, Trash2, Loader2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { createApplicant, getApplicants } from "@/service/applicant-service"
import { getThirdReferences, type ThirdReference } from "@/service/reference-service"
import axiosInstance from "@/api/axiosInstance"
import { getApiErrorData, getApiErrorMessage } from "@/lib/api-error"
import { allowed } from "@/lib/allowed"

interface Reference {
    id: string
    trefCode: number
    name: string
}

async function generateApCode(): Promise<string> {
    try {
        const existing = await getApplicants()
        const numbers = existing
            .map((a) => a.code)
            .filter((c) => /^ASP\d{3}$/.test(c))
            .map((c) => Number(c.slice(3)))
        const next = numbers.length > 0 ? Math.max(...numbers) + 1 : 1
        return `ASP${String(next).padStart(3, "0")}`
    } catch {
        return `ASP${String(Date.now()).slice(-3)}`
    }
}

export default function NewApplicantPage() {
    const navigate = useNavigate()
    const { t } = useTranslation(["hrPeople", "common"])
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        height: "",
        weight: "",
        training: "À former",
        comment: "",
    })

    const [applicantCode, setApplicantCode] = useState<string | null>(null)
    const [references, setReferences] = useState<Reference[]>([])
    const [thirdReferences, setThirdReferences] = useState<ThirdReference[]>([])
    const [selectedReference, setSelectedReference] = useState("")
    const [saved, setSaved] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [errors, setErrors] = useState<Record<string, boolean>>({})
    const [saveError, setSaveError] = useState<string | null>(null)

    useEffect(() => {
        if (allowed("hrRead")) getThirdReferences().then(setThirdReferences).catch(() => setThirdReferences([]))
    }, [])

    const validateForm = () => {
        const newErrors: Record<string, boolean> = {}
        if (!formData.firstName) newErrors.firstName = true
        if (!formData.lastName) newErrors.lastName = true
        if (!formData.height) newErrors.height = true
        if (!formData.weight) newErrors.weight = true
        // Note: comment is optional per specifications
        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
        setErrors((prev) => ({ ...prev, [name]: false }))
    }

    const handleSave = async () => {
        if (!validateForm()) return
        setIsSaving(true)
        setSaveError(null)
        try {
            const code = await generateApCode()
            await createApplicant({
                code,
                firstName: formData.firstName,
                lastName: formData.lastName,
                height: formData.height,
                weight: formData.weight,
                training: formData.training as "Qualifié" | "À former",
                status: "Éligible",
                comment: formData.comment,
            })
            setApplicantCode(code)
            setSaved(true)
        } catch (err) {
            console.error("Erreur lors de la création de l'aspirant:", err)
            const responseData = getApiErrorData(err)
            let message = responseData?.message
            if (!message && responseData?.errors) {
                message = Object.values(responseData.errors as Record<string, string[]>).flat().join(" ")
            }
            setSaveError(message || t("Erreur lors de la création de l'aspirant."))
        } finally {
            setIsSaving(false)
        }
    }

    const handleAddReference = async () => {
        if (!applicantCode || !selectedReference) return
        const trefCode = Number(selectedReference)
        const ref = thirdReferences.find((r) => r.trefCode === trefCode)
        if (!ref) return
        try {
            await axiosInstance.post(`/Applicant/${applicantCode}/reference/${trefCode}`)
            setReferences([...references, { id: Date.now().toString(), trefCode, name: ref.fullName }])
            setSelectedReference("")
        } catch (err) {
            console.error("Erreur lors de l'ajout de la référence:", err)
            alert(getApiErrorMessage(err, t("Erreur lors de l'ajout de la référence.")))
        }
    }

    const handleDeleteReference = async (id: string, trefCode: number) => {
        if (!applicantCode) return
        try {
            await axiosInstance.delete(`/Applicant/${applicantCode}/reference/${trefCode}`)
            setReferences(references.filter((ref) => ref.id !== id))
        } catch (err) {
            console.error("Erreur lors de la suppression de la référence:", err)
            alert(getApiErrorMessage(err, t("Erreur lors de la suppression de la référence.")))
        }
    }

    const handleExit = () => {
        navigate("/hr/applicants/list")
    }

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-4xl mx-auto p-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h1 className="text-2xl font-bold text-[#111827] mb-6">{t("Nouvel Aspirant")}</h1>

                    {Object.values(errors).some((e) => e) && (
                        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="font-medium text-red-800">{t("Champ vide ou saisie invalide")}</p>
                                <p className="text-sm text-red-700">{t("Veuillez remplir tous les champs obligatoires")}</p>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-[#111827] mb-2">
                                {t("Prénom")} <span className="text-red-500">*</span>
                            </label>
                            <Input
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleInputChange}
                                placeholder={t("Entrez le prénom")}
                                className={`border-[#111827] ${errors.firstName ? "border-red-500 border-2" : ""}`}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-[#111827] mb-2">
                                {t("Nom")} <span className="text-red-500">*</span>
                            </label>
                            <Input
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleInputChange}
                                placeholder={t("Entrez le nom")}
                                className={`border-[#111827] ${errors.lastName ? "border-red-500 border-2" : ""}`}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-[#111827] mb-2">
                                {t("Taille (cm)")} <span className="text-red-500">*</span>
                            </label>
                            <Input
                                name="height"
                                type="number"
                                value={formData.height}
                                onChange={handleInputChange}
                                placeholder={t("Entrez la taille")}
                                className={`border-[#111827] ${errors.height ? "border-red-500 border-2" : ""}`}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-[#111827] mb-2">
                                {t("Poids (kg)")} <span className="text-red-500">*</span>
                            </label>
                            <Input
                                name="weight"
                                type="number"
                                value={formData.weight}
                                onChange={handleInputChange}
                                placeholder={t("Entrez le poids")}
                                className={`border-[#111827] ${errors.weight ? "border-red-500 border-2" : ""}`}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-[#111827] mb-2">{t("Formation")}</label>
                            <Select
                                value={formData.training}
                                onValueChange={(value) => setFormData((prev) => ({ ...prev, training: value as "Qualifié" | "À former" }))}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Qualifié">{t("Qualifié")}</SelectItem>
                                    <SelectItem value="À former">{t("À former")}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-[#111827] mb-2">{t("Commentaire")}</label>
                            <Input
                                name="comment"
                                value={formData.comment}
                                onChange={handleInputChange}
                                placeholder={t("Ajouter un commentaire (optionnel)")}
                                className="border-[#111827]"
                            />
                        </div>
                    </div>

                    <div className="flex gap-3 mb-6">
                        <Button onClick={handleSave} disabled={saved || isSaving} className="bg-[#ff6600] hover:bg-[#ff5500] text-white">
                            {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            {t("Sauvegarde")}
                        </Button>
                        <Button onClick={handleExit} variant="outline" className="text-[#111827] border-[#111827] bg-transparent">
                            {t("Ignore")}
                        </Button>
                    </div>

                    {saveError && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                            <p className="text-red-800 font-medium">{saveError}</p>
                        </div>
                    )}

                    {saved && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                            <p className="text-amber-800 font-medium">{t("Aspirant {{code}} enregistré avec succès!", { code: applicantCode })}</p>
                        </div>
                    )}

                    <div className="border-t-2 border-gray-200 pt-6">
                        <h2 className="text-lg font-semibold text-[#111827] mb-4">{t("Références")}</h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-[#111827] mb-2">{t("Référence")}</label>
                                <Select value={selectedReference} onValueChange={setSelectedReference} disabled={!saved}>
                                    <SelectTrigger>
                                        <SelectValue placeholder={t("Sélectionnez une référence")} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {thirdReferences.map((ref) => (
                                            <SelectItem key={ref.trefCode} value={String(ref.trefCode)}>
                                                {ref.fullName} — {ref.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {thirdReferences.length === 0 && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        {t("Aucune référence disponible. Créez-en une dans le module \"Tierce Référence\".")}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-end">
                                <Button
                                    onClick={handleAddReference}
                                    disabled={!saved || !selectedReference}
                                    variant="outline"
                                    size="sm"
                                    className="w-full bg-transparent"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    {t("Ajouter")}
                                </Button>
                            </div>
                        </div>

                        {references.length > 0 && (
                            <div className="rounded-lg border border-gray-200 overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-gray-100">
                                        <TableRow>
                                            <TableHead>{t("Nom")}</TableHead>
                                            <TableHead className="text-right">{t("Actions")}</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {references.map((ref) => (
                                            <TableRow key={ref.id}>
                                                <TableCell>{ref.name}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        onClick={() => handleDeleteReference(ref.id, ref.trefCode)}
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-red-600 hover:bg-red-50"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </div>

                    <Button
                        onClick={handleExit}
                        variant="outline"
                        className="mt-6 text-[#111827] border-[#111827] bg-transparent"
                    >
                        {t("Sortie")}
                    </Button>
                </div>
            </div>
        </div>
    )
}
