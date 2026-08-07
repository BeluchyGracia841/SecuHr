"use client"
import type React from "react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function NewDepartmentPage() {
    const [formData, setFormData] = useState({
        dept_name: "",
        dept_descrip: "",
        dept_status: "Actif",
        dept_lead: "",
    })
    const [errors, setErrors] = useState<Record<string, boolean>>({})
    const navigate = useNavigate()

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        // Validate required fields
        const newErrors: Record<string, boolean> = {}
        if (!formData.dept_name.trim()) newErrors.dept_name = true
        if (!formData.dept_descrip.trim()) newErrors.dept_descrip = true

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            return
        }

        // Save department to database
        console.log("Saving department:", formData)

        // Redirect to department list
        navigate("/settings/departments/list")
    }

    const handleCancel = () => {
        navigate("/settings/departments/list")
    }

    return (
        <div className="min-h-screen bg-gray-50">

            <main className="container mx-auto px-6 py-8">
                <Card className="max-w-2xl mx-auto">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold text-[#001f3f]">Créer un Nouveau Département</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="dept_name">
                                    Nom du Département <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="dept_name"
                                    value={formData.dept_name}
                                    onChange={(e) => {
                                        setFormData({ ...formData, dept_name: e.target.value })
                                        setErrors({ ...errors, dept_name: false })
                                    }}
                                    className={errors.dept_name ? "border-red-500" : ""}
                                    placeholder="Ex: Sécurité Résidentielle"
                                />
                                {errors.dept_name && <p className="text-sm text-red-500">Ce champ est obligatoire</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="dept_descrip">
                                    Description <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="dept_descrip"
                                    value={formData.dept_descrip}
                                    onChange={(e) => {
                                        setFormData({ ...formData, dept_descrip: e.target.value })
                                        setErrors({ ...errors, dept_descrip: false })
                                    }}
                                    className={errors.dept_descrip ? "border-red-500" : ""}
                                    placeholder="Décrivez la mission principale du département"
                                    rows={4}
                                    maxLength={120}
                                />
                                {errors.dept_descrip && <p className="text-sm text-red-500">Ce champ est obligatoire</p>}
                                <p className="text-sm text-muted-foreground">{formData.dept_descrip.length}/120 caractères</p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="dept_lead">Chef de Département</Label>
                                <Input
                                    id="dept_lead"
                                    value={formData.dept_lead}
                                    onChange={(e) => setFormData({ ...formData, dept_lead: e.target.value })}
                                    placeholder="Nom de l'employé responsable (optionnel)"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="dept_status">
                                    Statut <span className="text-red-500">*</span>
                                </Label>
                                <Select
                                    value={formData.dept_status}
                                    onValueChange={(value) => setFormData({ ...formData, dept_status: value })}
                                >
                                    <SelectTrigger id="dept_status">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Actif">Actif</SelectItem>
                                        <SelectItem value="Fermé">Fermé</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex justify-end gap-4 pt-4">
                                <Button type="button" variant="outline" onClick={handleCancel}>
                                    <X className="w-4 h-4 mr-2" />
                                    Ignore
                                </Button>
                                <Button type="submit" className="bg-[#ff6600] hover:bg-[#ff6600]/90">
                                    <Save className="w-4 h-4 mr-2" />
                                    Sauvegarde
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </main>
        </div>
    )
}
