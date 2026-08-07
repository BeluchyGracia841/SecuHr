import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { Button } from "@/components/ui/button"

export default function NewLoanPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    maxAmount: "",
    interestRate: "",
    maxDuration: "",
  })
  const [errors, setErrors] = useState<Record<string, boolean>>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: false }))
  }

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {}
    if (!formData.name.trim()) newErrors.name = true
    if (!formData.description.trim()) newErrors.description = true
    if (!formData.maxAmount || Number(formData.maxAmount) <= 0) newErrors.maxAmount = true
    if (!formData.interestRate || Number(formData.interestRate) < 0) newErrors.interestRate = true
    if (!formData.maxDuration || Number(formData.maxDuration) <= 0) newErrors.maxDuration = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (!validateForm()) return

    // TODO: Save to backend
    console.log("Saving loan:", formData)

    // Redirect to list page
    navigate("/settings/loans/list")
  }

  const handleCancel = () => {
    navigate("/settings/loans/list")
  }

  const isFormValid =
    formData.name.trim() &&
    formData.description.trim() &&
    formData.maxAmount &&
    Number(formData.maxAmount) > 0 &&
    formData.interestRate &&
    Number(formData.interestRate) >= 0 &&
    formData.maxDuration &&
    Number(formData.maxDuration) > 0

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#001f3f]">
              Créer un Nouveau Prêt ou Avance sur Salaire
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-[#001f3f] font-semibold">
                  Nom du Prêt/Avance *
                </Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ex: Prêt Personnel"
                  className={errors.name ? "border-red-500" : ""}
                />
                {errors.name && <p className="text-sm text-red-500">Ce champ est obligatoire</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-[#001f3f] font-semibold">
                  Description *
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Décrivez le type de prêt ou avance..."
                  rows={4}
                  className={errors.description ? "border-red-500" : ""}
                />
                {errors.description && <p className="text-sm text-red-500">Ce champ est obligatoire</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="maxAmount" className="text-[#001f3f] font-semibold">
                    Montant Maximum ($) *
                  </Label>
                  <Input
                    id="maxAmount"
                    name="maxAmount"
                    type="number"
                    min="0"
                    step="100"
                    value={formData.maxAmount}
                    onChange={handleChange}
                    placeholder="5000"
                    className={errors.maxAmount ? "border-red-500" : ""}
                  />
                  {errors.maxAmount && <p className="text-sm text-red-500">Montant invalide</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="interestRate" className="text-[#001f3f] font-semibold">
                    Taux d'Intérêt (%) *
                  </Label>
                  <Input
                    id="interestRate"
                    name="interestRate"
                    type="number"
                    min="0"
                    step="0.1"
                    value={formData.interestRate}
                    onChange={handleChange}
                    placeholder="5.5"
                    className={errors.interestRate ? "border-red-500" : ""}
                  />
                  {errors.interestRate && <p className="text-sm text-red-500">Taux invalide</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxDuration" className="text-[#001f3f] font-semibold">
                    Durée Maximum (mois) *
                  </Label>
                  <Input
                    id="maxDuration"
                    name="maxDuration"
                    type="number"
                    min="1"
                    value={formData.maxDuration}
                    onChange={handleChange}
                    placeholder="24"
                    className={errors.maxDuration ? "border-red-500" : ""}
                  />
                  {errors.maxDuration && <p className="text-sm text-red-500">Durée invalide</p>}
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  className="text-[#001f3f] border-[#001f3f] bg-transparent"
                >
                  Ignorer
                </Button>
                <Button
                  type="button"
                  onClick={handleSave}
                  disabled={!isFormValid}
                  className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white disabled:opacity-50"
                >
                  Sauvegarder
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
