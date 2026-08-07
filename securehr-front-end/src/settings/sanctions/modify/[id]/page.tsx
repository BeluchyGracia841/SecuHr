"use client"
import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function ModifySanctionPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>() 
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    description: "",
  })

  useEffect(() => {
    // Mock fetch - replace with API call
    const mockSanction = {
      code: "AVER",
      name: "Avertissement",
      description: "Avertissement écrit pour comportement inapproprié",
    }

    console.log("Editing sanction ID:", id)
    setFormData(mockSanction)
  }, [id])

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleModify = () => {
    setIsEditing(true)
  }

  const handleSave = () => {
    console.log("Saving sanction:", formData)
    // API call to save data here
    setIsEditing(false)
  }

  const handleClose = () => {
    navigate("/settings/sanctions/list")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-[#001f3f]">
              Modifier la Sanction
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="code" className="text-[#001f3f] font-semibold">
                Code <span className="text-red-500">*</span>
              </Label>
              <Input id="code" value={formData.code} disabled className="bg-gray-100" />
              <p className="text-xs text-muted-foreground">
                Le code ne peut pas être modifié
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name" className="text-[#001f3f] font-semibold">
                Nom <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                maxLength={40}
                disabled={!isEditing}
                className={!isEditing ? "bg-gray-100" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-[#001f3f] font-semibold">
                Description <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                maxLength={120}
                rows={4}
                disabled={!isEditing}
                className={!isEditing ? "bg-gray-100" : ""}
              />
              {isEditing && (
                <p className="text-xs text-muted-foreground">
                  {formData.description.length}/120 caractères
                </p>
              )}
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button
                variant="outline"
                onClick={handleClose}
                className="border-[#001f3f] text-[#001f3f] hover:bg-[#001f3f] hover:text-white bg-transparent"
              >
                Fermer
              </Button>
              {!isEditing ? (
                <Button
                  onClick={handleModify}
                  className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
                >
                  Modifier
                </Button>
              ) : (
                <Button
                  onClick={handleSave}
                  className="bg-[#ff6600] hover:bg-[#ff6600]/90 text-white"
                >
                  Sauvegarder
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
