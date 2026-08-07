"use client"

import type React from "react"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"

export default function NewFunctionPage() {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        funct_name: "",
        funct_descrip: "",
    })
    const [errors, setErrors] = useState<Record<string, boolean>>({})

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

        if (!formData.funct_name.trim()) {
            newErrors.funct_name = true
        }
        if (!formData.funct_descrip.trim()) {
            newErrors.funct_descrip = true
        }
        if (formData.funct_descrip.length > 200) {
            newErrors.funct_descrip = true
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSave = () => {
        if (!validateForm()) {
            return
        }

        // TODO: Save to database
        console.log("Saving function:", formData)


        navigate("/settings/functions/list")
    }

    const handleCancel = () => {
        navigate("/settings/functions/list")
    }

    const isFormValid =
        formData.funct_name.trim() && formData.funct_descrip.trim() && formData.funct_descrip.length <= 200

    return (
        <div className="min-h-screen bg-gray-50">
            <main className="container mx-auto px-6 py-8">
                <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm border p-8">
                    <h2 className="text-2xl font-semibold text-[#001f3f] mb-6">Créer une Nouvelle Fonction</h2>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="funct_name" className="text-[#001f3f] font-medium">
                                Nom de la Fonction <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="funct_name"
                                name="funct_name"
                                value={formData.funct_name}
                                onChange={handleChange}
                                placeholder="Ex: Agent de Sécurité"
                                maxLength={80}
                                className={errors.funct_name ? "border-red-500" : ""}
                            />
                            {errors.funct_name && <p className="text-sm text-red-500">Ce champ est obligatoire</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="funct_descrip" className="text-[#001f3f] font-medium">
                                Description <span className="text-red-500">*</span>
                            </Label>
                            <Textarea
                                id="funct_descrip"
                                name="funct_descrip"
                                value={formData.funct_descrip}
                                onChange={handleChange}
                                placeholder="Description des principales responsabilités du rôle (max 200 caractères)"
                                maxLength={200}
                                rows={4}
                                className={errors.funct_descrip ? "border-red-500" : ""}
                            />
                            <div className="flex justify-between items-center">
                                {errors.funct_descrip && (
                                    <p className="text-sm text-red-500">Ce champ est obligatoire (max 200 caractères)</p>
                                )}
                                <p className="text-sm text-muted-foreground ml-auto">{formData.funct_descrip.length}/200 caractères</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-end space-x-4 mt-8">
                        <Button onClick={handleCancel} variant="outline" className="border-[#001f3f] text-[#001f3f] bg-transparent">
                            Ignore
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={!isFormValid}
                            className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Sauvegarde
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    )
}
