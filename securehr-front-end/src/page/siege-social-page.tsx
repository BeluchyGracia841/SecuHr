"use client"

import { useState, useEffect } from "react"
import { Upload } from "lucide-react"
import { Alert, AlertDescription } from "../components/ui/alert"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Label } from "../components/ui/label"
import { Input } from "../components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { Textarea } from "../components/ui/textarea"

interface CompanyData {
  companyName: string
  ceoName: string
  address: string
  city: string
  postalCode: string
  country: string
  phoneAreaCode: string
  phoneNumber: string
  faxAreaCode: string
  faxNumber: string
  email: string
  website: string
  logo: string
}

const areaCodes = [
  { code: "+1", country: "Canada/USA" },
  { code: "+33", country: "France" },
  { code: "+44", country: "UK" },
  { code: "+49", country: "Germany" },
  { code: "+39", country: "Italy" },
  { code: "+34", country: "Spain" },
  { code: "+32", country: "Belgium" },
  { code: "+41", country: "Switzerland" },
]

export default function SiegeSocialPage() {

  const [isEditing, setIsEditing] = useState(false)
  const [error, setError] = useState("")
  const [companyData, setCompanyData] = useState<CompanyData>({
    companyName: "",
    ceoName: "",
    address: "",
    city: "",
    postalCode: "",
    country: "",
    phoneAreaCode: "",
    phoneNumber: "",
    faxAreaCode: "",
    faxNumber: "",
    email: "",
    website: "",
    logo: "",
  })

  useEffect(() => {
    // Check authentication
    const user = localStorage.getItem("user")
    if (!user) {

      return
    }

    // Load existing company data if available
    const savedData = localStorage.getItem("companyData")
    if (savedData) {
      setCompanyData(JSON.parse(savedData))
    }
  }, [])

  const capitalizeWords = (text: string) => {
    return text.replace(/\b\w/g, (char) => char.toUpperCase())
  }

  const handleInputChange = (field: keyof CompanyData, value: string) => {
    let processedValue = value

    // Auto-capitalize for specific fields
    if (field === "companyName" || field === "ceoName" || field === "address" || field === "city") {
      processedValue = capitalizeWords(value)
    }

    setCompanyData((prev) => ({
      ...prev,
      [field]: processedValue,
    }))
  }

  const validateForm = () => {
    const requiredFields = ["companyName", "ceoName", "address", "city", "phoneNumber", "email"]

    for (const field of requiredFields) {
      if (!companyData[field as keyof CompanyData]) {
        setError(
          `Le champ ${field === "companyName"
            ? "Nom de la Compagnie"
            : field === "ceoName"
              ? "Nom du PDG"
              : field === "address"
                ? "Adresse"
                : field === "city"
                  ? "Ville"
                  : field === "phoneNumber"
                    ? "Numéro de téléphone"
                    : "Email"
          } est obligatoire.`,
        )
        return false
      }
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(companyData.email)) {
      setError("Format d'email invalide.")
      return false
    }

    // Phone number validation (basic)
    const phoneRegex = /^\d{7,15}$/
    if (!phoneRegex.test(companyData.phoneNumber.replace(/\s/g, ""))) {
      setError("Format de numéro de téléphone invalide.")
      return false
    }

    return true
  }

  const handleSave = () => {
    setError("")

    if (!validateForm()) {
      return
    }

    // Save to localStorage (in real app, this would be an API call)
    localStorage.setItem("companyData", JSON.stringify(companyData))
    setIsEditing(false)
    alert("Données sauvegardées avec succès!")
  }

  const handleLogoUpload = () => {
    // In a real application, this would open a file picker or logo search interface
    const logoUrl = prompt("Entrez l'URL du logo de la compagnie:")
    if (logoUrl) {
      handleInputChange("logo", logoUrl)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-6 py-8">
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <CardTitle>Informations Générales de la Compagnie</CardTitle>
            <div className="flex gap-2">
              {isEditing ? (
                <Button onClick={handleSave}>Enregistrez</Button>
              ) : (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  Modifiez
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                {companyData.logo ? (
                  <img
                    src={companyData.logo || "/placeholder.svg"}
                    alt="Logo"
                    className="w-full h-full object-contain rounded-lg"
                  />
                ) : (
                  <Upload className="h-8 w-8 text-gray-400" />
                )}
              </div>
              <Button
                variant="outline"
                onClick={handleLogoUpload}
                disabled={!isEditing}
                className="flex items-center gap-2 bg-transparent"
              >
                <Upload className="h-4 w-4" />
                Ajoutez Logo
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="companyName">Nom de la Compagnie *</Label>
                <Input
                  id="companyName"
                  value={companyData.companyName}
                  onChange={(e) => handleInputChange("companyName", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Entrez le nom de la compagnie"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ceoName">Nom du PDG *</Label>
                <Input
                  id="ceoName"
                  value={companyData.ceoName}
                  onChange={(e) => handleInputChange("ceoName", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Entrez le nom du PDG"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Adresse *</Label>
                <Textarea
                  id="address"
                  value={companyData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Entrez l'adresse complète"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">Ville *</Label>
                <Input
                  id="city"
                  value={companyData.city}
                  onChange={(e) => handleInputChange("city", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Entrez la ville"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="postalCode">Code Postal</Label>
                <Input
                  id="postalCode"
                  value={companyData.postalCode}
                  onChange={(e) => handleInputChange("postalCode", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Entrez le code postal"
                />
              </div>

              <div className="space-y-2">
                <Label>Numéro de Téléphone *</Label>
                <div className="flex gap-2">
                  <Select
                    value={companyData.phoneAreaCode}
                    onValueChange={(value) => handleInputChange("phoneAreaCode", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Code" />
                    </SelectTrigger>
                    <SelectContent>
                      {areaCodes.map((area) => (
                        <SelectItem key={area.code} value={area.code}>
                          {area.code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    value={companyData.phoneNumber}
                    onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
                    disabled={!isEditing}
                    placeholder="Numéro de téléphone"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Numéro de Fax</Label>
                <div className="flex gap-2">
                  <Select
                    value={companyData.faxAreaCode}
                    onValueChange={(value) => handleInputChange("faxAreaCode", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Code" />
                    </SelectTrigger>
                    <SelectContent>
                      {areaCodes.map((area) => (
                        <SelectItem key={area.code} value={area.code}>
                          {area.code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    value={companyData.faxNumber}
                    onChange={(e) => handleInputChange("faxNumber", e.target.value)}
                    disabled={!isEditing}
                    placeholder="Numéro de fax"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={companyData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Entrez l'adresse email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">Site Web</Label>
                <Input
                  id="website"
                  value={companyData.website}
                  onChange={(e) => handleInputChange("website", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Entrez l'URL du site web"
                />
              </div>
            </div>

            <div className="text-sm text-gray-500 mt-4">* Champs obligatoires</div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
