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
import { getBranches, updateBranch, type Branch } from "@/service/branch-service"
import { getApiErrorMessage } from "@/lib/api-error"

// Maps the "Siège Social" row of the branch table (see the spec, "Structure des
// données de table branch"). The spec stores the address as a single field and
// both phones as "(code zone) + numéro", hence the area-code/number split here.
interface CompanyData {
  companyName: string
  ceoName: string
  address: string
  phoneAreaCode: string
  phoneNumber: string
  faxAreaCode: string
  faxNumber: string
  email: string
  website: string
  logo: string
}

const splitPhone = (phone?: string): { areaCode: string; number: string } => {
  const match = (phone ?? "").match(/^(\+\d+)\s*(.*)$/)
  return match
    ? { areaCode: match[1], number: match[2] }
    : { areaCode: "", number: phone ?? "" }
}

const joinPhone = (areaCode: string, number: string): string =>
  [areaCode, number].filter(Boolean).join(" ").trim()

const areaCodes = [
  { code: "+509", country: "Haïti" },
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
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [branch, setBranch] = useState<Branch | null>(null)
  const [companyData, setCompanyData] = useState<CompanyData>({
    companyName: "",
    ceoName: "",
    address: "",
    phoneAreaCode: "",
    phoneNumber: "",
    faxAreaCode: "",
    faxNumber: "",
    email: "",
    website: "",
    logo: "",
  })

  useEffect(() => {
    getBranches({ pageSize: 100 })
      .then((branches) => {
        const headquarters = branches.find((b) => b.branchType?.toLowerCase() === "siège social")
        if (!headquarters) {
          setError("Aucune branche de type « Siège Social » n'a été trouvée.")
          return
        }
        const phone = splitPhone(headquarters.branchPhone1)
        const fax = splitPhone(headquarters.branchPhone2)
        setBranch(headquarters)
        setCompanyData({
          companyName: headquarters.branchName,
          ceoName: headquarters.branchManager,
          address: headquarters.branchAddress,
          phoneAreaCode: phone.areaCode,
          phoneNumber: phone.number,
          faxAreaCode: fax.areaCode,
          faxNumber: fax.number,
          email: headquarters.branchEmail ?? "",
          website: headquarters.branchSite ?? "",
          logo: headquarters.branchLogo ?? "",
        })
      })
      .catch((err) =>
        setError(
          getApiErrorMessage(err, "Erreur lors du chargement des informations du siège social"),
        ),
      )
      .finally(() => setLoading(false))
  }, [])

  const capitalizeWords = (text: string) => {
    return text.replace(/\b\w/g, (char) => char.toUpperCase())
  }

  const handleInputChange = (field: keyof CompanyData, value: string) => {
    let processedValue = value

    // Auto-capitalize for specific fields
    if (field === "companyName" || field === "ceoName" || field === "address") {
      processedValue = capitalizeWords(value)
    }

    setCompanyData((prev) => ({
      ...prev,
      [field]: processedValue,
    }))
  }

  const validateForm = () => {
    // The spec makes branch_name, branch_address, phone1 and branch_manager mandatory.
    const requiredLabels: Partial<Record<keyof CompanyData, string>> = {
      companyName: "Nom de la Compagnie",
      ceoName: "Nom du PDG",
      address: "Adresse",
      phoneNumber: "Numéro de téléphone",
    }

    for (const [field, label] of Object.entries(requiredLabels)) {
      if (!companyData[field as keyof CompanyData]) {
        setError(`Le champ ${label} est obligatoire.`)
        return false
      }
    }

    // branch_email is optional in the spec, so only validate it when filled in.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (companyData.email && !emailRegex.test(companyData.email)) {
      setError("Format d'email invalide.")
      return false
    }

    const phoneRegex = /^\d{7,15}$/
    if (!phoneRegex.test(companyData.phoneNumber.replace(/\s/g, ""))) {
      setError("Format de numéro de téléphone invalide.")
      return false
    }

    return true
  }

  const handleSave = async () => {
    setError("")

    if (!branch || !validateForm()) {
      return
    }

    setIsSaving(true)
    try {
      const updated = await updateBranch(branch.branchId, {
        branchName: companyData.companyName.trim(),
        branchAddress: companyData.address.trim(),
        branchPhone1: joinPhone(companyData.phoneAreaCode, companyData.phoneNumber),
        branchPhone2:
          joinPhone(companyData.faxAreaCode, companyData.faxNumber) || undefined,
        branchEmail: companyData.email.trim() || undefined,
        branchSite: companyData.website.trim() || undefined,
        branchManager: companyData.ceoName.trim(),
        branchLogo: companyData.logo || undefined,
      })
      setBranch(updated)
      setIsEditing(false)
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Erreur lors de l'enregistrement du siège social"),
      )
    } finally {
      setIsSaving(false)
    }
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
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? "Enregistrement..." : "Enregistrez"}
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(true)}
                  disabled={loading || !branch}
                >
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
