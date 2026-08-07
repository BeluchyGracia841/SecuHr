import React, { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function ModifyLoanPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
    maxAmount: "",
    interestRate: "",
    maxDuration: "",
  })
  const [errors, setErrors] = useState<Record<string, boolean>>({})

  useEffect(() => {
    // Mock data — replace this with your API call
    const mockLoan = {
      code: "LOAN001",
      name: "Prêt Personnel",
      description: "Prêt personnel pour les employés permanents",
      maxAmount: "5000",
      interestRate: "5.5",
      maxDuration: "24",
    }
    setFormData(mockLoan)
  }, [id])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: false }))
  }

  const validateForm = () => {
    const newErrors: Record<string, boolean> = {}
    if (!formData.description.trim()) newErrors.description = true
    if (!formData.maxAmount || Number(formData.maxAmount) <= 0) newErrors.maxAmount = true
    if (!formData.interestRate || Number(formData.interestRate) < 0) newErrors.interestRate = true
    if (!formData.maxDuration || Number(formData.maxDuration) <= 0) newErrors.maxDuration = true

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleEdit = () => setIsEditing(true)

  const handleSave = () => {
    if (!validateForm()) return
    console.log("Saving loan:", formData)
    setIsEditing(false)
  }

  const handleClose = () => navigate("/settings/loans/list")

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="container mx-auto px-6 py-8">
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#001f3f]">
              Modifier le Prêt ou Avance sur Salaire
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-6">
              {/* Code */}
              <div className="space-y-2">
                <Label htmlFor="code" className="text-[#001f3f] font-semibold">
                  Code
                </Label>
                <Input id="code" name="code" value={formData.code} disabled className="bg-gray-100" />
              </div>

              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-[#001f3f] font-semibold">
                  Nom du Prêt/Avance
                </Label>
                <Input id="name" name="name" value={formData.name} disabled className="bg-gray-100" />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-[#001f3f] font-semibold">
                  Description *
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  disabled={!isEditing}
                  rows={4}
                  className={`${!isEditing ? "bg-gray-100" : ""} ${
                    errors.description ? "border-red-500" : ""
                  }`}
                />
                {errors.description && <p className="text-sm text-red-500">Ce champ est obligatoire</p>}
              </div>

              {/* Fields */}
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
                    disabled={!isEditing}
                    className={`${!isEditing ? "bg-gray-100" : ""} ${
                      errors.maxAmount ? "border-red-500" : ""
                    }`}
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
                    disabled={!isEditing}
                    className={`${!isEditing ? "bg-gray-100" : ""} ${
                      errors.interestRate ? "border-red-500" : ""
                    }`}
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
                    disabled={!isEditing}
                    className={`${!isEditing ? "bg-gray-100" : ""} ${
                      errors.maxDuration ? "border-red-500" : ""
                    }`}
                  />
                  {errors.maxDuration && <p className="text-sm text-red-500">Durée invalide</p>}
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-end space-x-4 pt-6">
                {!isEditing ? (
                  <>
                    <Button
                      type="button"
                      onClick={handleEdit}
                      className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
                    >
                      Modifier
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleClose}
                      className="text-[#001f3f] border-[#001f3f] bg-transparent"
                    >
                      Fermer
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleClose}
                      className="text-[#001f3f] border-[#001f3f] bg-transparent"
                    >
                      Fermer
                    </Button>
                    <Button
                      type="button"
                      onClick={handleSave}
                      className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
                    >
                      Sauvegarder
                    </Button>
                  </>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
